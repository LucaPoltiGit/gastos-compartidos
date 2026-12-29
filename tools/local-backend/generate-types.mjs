// Genera database.types.ts desde las migraciones, con el mismo formato que `supabase gen types`.
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { openDatabase } from './database.mjs'

const OUTPUT = path.resolve(import.meta.dirname, '../../src/infrastructure/supabase/database.types.ts')
const NUMBERS = ['int2', 'int4', 'int8', 'numeric', 'float8']

const toType = (pg) => {
  if (NUMBERS.includes(pg)) return 'number'
  if (pg === 'bool') return 'boolean'
  return pg === 'jsonb' ? 'Json' : 'string'
}

const db = await openDatabase()
const { rows: columns } = await db.query(`
  select c.relname, c.relkind::text as relkind, a.attname, t.typname, a.attnotnull, a.atthasdef
  from pg_attribute a
  join pg_class c on c.oid = a.attrelid
  join pg_type t on t.oid = a.atttypid
  where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'v') and a.attnum > 0 and not a.attisdropped
  order by c.relname, a.attname`)
const { rows: keys } = await db.query(`
  select k.conname, k.conrelid::regclass::text as source, k.confrelid::regclass::text as target,
    (select json_agg(a.attname order by u.n) from unnest(k.conkey) with ordinality u(num, n)
      join pg_attribute a on a.attrelid = k.conrelid and a.attnum = u.num) as columns,
    (select json_agg(a.attname order by u.n) from unnest(k.confkey) with ordinality u(num, n)
      join pg_attribute a on a.attrelid = k.confrelid and a.attnum = u.num) as referenced
  from pg_constraint k
  where k.contype = 'f' and k.connamespace = 'public'::regnamespace and k.confrelid::regclass::text not like 'auth.%'
  order by k.conname`)
const { rows: functions } = await db.query(`
  select p.proname, p.proargnames as names, p.pronargdefaults as defaults, r.typname as returns,
    (select json_agg(t.typname order by u.n) from unnest(p.proargtypes) with ordinality u(id, n)
      join pg_type t on t.oid = u.id) as types
  from pg_proc p join pg_type r on r.oid = p.prorettype
  where p.pronamespace = 'public'::regnamespace and r.typname <> 'trigger' and p.proname <> 'generate_installments'
  order by p.proname`)

const field = (c, optional, nullable) => `          ${c.attname}${optional ? '?' : ''}: ${toType(c.typname)}${nullable ? ' | null' : ''}`
const block = (name, lines) => `        ${name}: {\n${lines.join('\n')}\n        }`

function relationships(table) {
  const own = keys.filter((key) => key.source === table)
  if (own.length === 0) return '        Relationships: []'
  const items = own.map((key) => `          {
            foreignKeyName: "${key.conname}"
            columns: ${JSON.stringify(key.columns)}
            isOneToOne: false
            referencedRelation: "${key.target}"
            referencedColumns: ${JSON.stringify(key.referenced)}
          },`)
  return `        Relationships: [\n${items.join('\n')}\n        ]`
}

function relation(name, kind) {
  const own = columns.filter((c) => c.relname === name && c.relkind === kind)
  const parts = [block('Row', own.map((c) => field(c, false, !c.attnotnull)))]
  if (kind === 'r') {
    parts.push(block('Insert', own.map((c) => field(c, !c.attnotnull || c.atthasdef, !c.attnotnull))))
    parts.push(block('Update', own.map((c) => field(c, true, !c.attnotnull))))
  }
  parts.push(relationships(name))
  return `      ${name}: {\n${parts.join('\n')}\n      }`
}

function sqlFunction({ proname, names, types, defaults, returns }) {
  const total = types?.length ?? 0
  const args = (types ?? []).map((type, i) => `${names[i]}${i >= total - defaults ? '?' : ''}: ${toType(type)}`)
  const list = args.length > 0 ? `{\n          ${args.join('\n          ')}\n        }` : 'never'
  return `      ${proname}: {\n        Args: ${list}\n        Returns: ${returns === 'void' ? 'undefined' : toType(returns)}\n      }`
}

const namesOf = (kind) => [...new Set(columns.filter((c) => c.relkind === kind).map((c) => c.relname))]
writeFileSync(OUTPUT, `export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
${namesOf('r').map((name) => relation(name, 'r')).join('\n')}
    }
    Views: {
${namesOf('v').map((name) => relation(name, 'v')).join('\n')}
    }
    Functions: {
${functions.map(sqlFunction).join('\n')}
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
`)
console.log(`Tipos generados en ${OUTPUT}`)
