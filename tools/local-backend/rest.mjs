// La parte de PostgREST que usa la app. Cada pedido corre con el rol y el RLS de quien lo hace.
import { asUser } from './database.mjs'

const MAX_ROWS = 1000
const OPERATORS = { eq: '=', neq: '<>', gt: '>', gte: '>=', lt: '<', lte: '<=', ilike: 'ilike' }
const RESERVED = ['select', 'order', 'limit', 'offset', 'on_conflict', 'columns']
const ERROR_STATUS = { 42501: 403, 23505: 409, 23503: 409 }

const quote = (name) => {
  if (!/^[a-z_][a-z0-9_]*$/.test(name)) throw Object.assign(new Error(`Nombre inválido: ${name}`), { code: 'PGRST100' })
  return `"${name}"`
}

function parseList(text) {
  return text.slice(1, -1).split(',').filter(Boolean).map((item) => item.replace(/^"|"$/g, ''))
}

function buildFilter(column, expression, params) {
  const [, operator, value] = /^([a-z]+)\.(.*)$/s.exec(expression)
  if (operator === 'is') return `${quote(column)} is ${value === 'null' ? 'null' : 'not null'}`
  if (operator === 'in') {
    params.push(parseList(value))
    return `${quote(column)}::text = any($${params.length})`
  }
  if (operator === 'not' && value === 'is.null') return `${quote(column)} is not null`
  if (!OPERATORS[operator]) throw Object.assign(new Error(`Filtro sin implementar: ${operator}`), { code: 'PGRST100' })
  params.push(operator === 'ilike' ? value.replaceAll('*', '%') : value)
  return `${quote(column)} ${OPERATORS[operator]} $${params.length}`
}

function buildWhere(search, params) {
  const filters = [...search].filter(([key]) => !RESERVED.includes(key))
  if (filters.length === 0) return ''
  return ` where ${filters.map(([column, expression]) => buildFilter(column, expression, params)).join(' and ')}`
}

function buildOrder(search) {
  const order = search.get('order')
  if (!order) return ''
  const parts = order.split(',').map((part) => {
    const [column, ...modifiers] = part.split('.')
    return `${quote(column)}${modifiers.includes('desc') ? ' desc' : ''}${modifiers.includes('nullslast') ? ' nulls last' : ''}`
  })
  return ` order by ${parts.join(', ')}`
}

function buildColumns(search) {
  const select = search.get('select') ?? '*'
  return select === '*' ? '*' : select.split(',').map(quote).join(', ')
}

function buildInsert(table, search, body, merge, params) {
  const rows = Array.isArray(body) ? body : [body]
  const columns = [...new Set(rows.flatMap(Object.keys))].map(quote)
  params.push(rows)
  const target = search.get('on_conflict')?.split(',').map(quote).join(', ')
  const conflict = merge && target
    ? ` on conflict (${target}) do update set ${columns.map((c) => `${c} = excluded.${c}`).join(', ')}`
    : ''
  return `insert into ${table} (${columns}) select ${columns} from jsonb_populate_recordset(null::${table}, $1)${conflict}`
}

function buildStatement(method, table, search, body, prefer) {
  const params = []
  if (method === 'GET') {
    const limit = Math.min(Number(search.get('limit') ?? MAX_ROWS), MAX_ROWS)
    const sql = `select ${buildColumns(search)} from ${table}${buildWhere(search, params)}${buildOrder(search)}
      limit ${limit} offset ${Number(search.get('offset') ?? 0)}`
    return { sql: `select coalesce(jsonb_agg(to_jsonb(q)), '[]')::text as body from (${sql}) q`, params }
  }
  let sql
  if (method === 'POST') sql = buildInsert(table, search, body, prefer.includes('merge-duplicates'), params)
  if (method === 'DELETE') sql = `delete from ${table}`
  if (method === 'PATCH') {
    const columns = Object.keys(body)
    params.push(body)
    const sets = columns.map((c) => `${quote(c)} = (jsonb_populate_record(null::${table}, $1)).${quote(c)}`)
    sql = `update ${table} set ${sets.join(', ')}`
  }
  if (method !== 'POST') sql += buildWhere(search, params)
  return { sql: `with q as (${sql} returning *) select coalesce(jsonb_agg(to_jsonb(q)), '[]')::text as body from q`, params }
}

async function callFunction(tx, name, args) {
  const names = Object.keys(args)
  const params = names.map((key) => args[key])
  const { rows } = await tx.query(
    `select to_jsonb(public.${quote(name)}(${names.map((key, i) => `${quote(key)} => $${i + 1}`).join(', ')}))::text as body`,
    params,
  )
  return rows[0].body ?? 'null'
}

function toResponse(body, wantsObject, returnsRows, method) {
  if (!returnsRows) return { status: method === 'POST' ? 201 : 204, body: '' }
  if (!wantsObject) return { status: method === 'POST' ? 201 : 200, body }
  const rows = JSON.parse(body)
  if (rows.length === 1) return { status: 200, body: JSON.stringify(rows[0]) }
  const error = { code: 'PGRST116', message: 'Cannot coerce the result to a single JSON object', details: `The result contains ${rows.length} rows`, hint: null }
  return { status: 406, body: JSON.stringify(error) }
}

export async function handleRest(db, { method, url, headers, body, userId }) {
  const [target, functionName] = url.pathname.replace('/rest/v1/', '').split('/')
  const prefer = headers.prefer ?? ''
  try {
    if (target === 'rpc') {
      return { status: 200, body: await asUser(db, userId, (tx) => callFunction(tx, functionName, body ?? {})) }
    }
    const { sql, params } = buildStatement(method, `public.${quote(target)}`, url.searchParams, body, prefer)
    const result = await asUser(db, userId, async (tx) => (await tx.query(sql, params)).rows[0].body)
    const wantsObject = (headers.accept ?? '').includes('vnd.pgrst.object')
    return toResponse(result, wantsObject, method === 'GET' || prefer.includes('return=representation'), method)
  } catch (error) {
    const payload = { code: error.code ?? 'XX000', message: error.message, details: error.detail ?? null, hint: null }
    return { status: ERROR_STATUS[error.code] ?? 400, body: JSON.stringify(payload) }
  }
}
