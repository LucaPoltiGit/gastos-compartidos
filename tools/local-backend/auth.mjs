// Login con usuario y contraseña. Los tokens no van firmados: esto corre solo en localhost.
const ONE_HOUR = 3600
const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')

export function readUserId(headers) {
  const token = (headers.authorization ?? '').replace('Bearer ', '')
  const payload = token.split('.')[1]
  if (!payload) return null
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString()).sub ?? null
  } catch {
    // La clave pública viaja en el mismo encabezado cuando no hay sesión.
    return null
  }
}

function toUser({ id, email }) {
  const now = new Date().toISOString()
  return { id, email, aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: now }
}

function createSession(row) {
  const expiresAt = Math.floor(Date.now() / 1000) + ONE_HOUR
  const claims = { sub: row.id, email: row.email, role: 'authenticated', aud: 'authenticated', exp: expiresAt }
  return {
    access_token: `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(claims)}.${encode('local')}`,
    refresh_token: row.id, token_type: 'bearer', expires_in: ONE_HOUR, expires_at: expiresAt, user: toUser(row),
  }
}

async function findUser(db, grant, body) {
  const byPassword = grant === 'password'
  const sql = byPassword
    ? 'select * from auth.users where email = lower($1) and password = $2'
    : 'select * from auth.users where id = $1'
  const { rows } = await db.query(sql, byPassword ? [body.email, body.password] : [body.refresh_token])
  return rows[0]
}

export async function handleAuth(db, { url, body, userId }) {
  const action = url.pathname.replace('/auth/v1/', '')
  if (action === 'logout') return { status: 204, body: '' }
  if (action === 'user') {
    const { rows } = await db.query('select * from auth.users where id = $1', [userId])
    return rows[0] ? { status: 200, body: JSON.stringify(toUser(rows[0])) } : { status: 401, body: '{}' }
  }
  if (action !== 'token') return { status: 404, body: '{}' }
  const user = await findUser(db, url.searchParams.get('grant_type'), body)
  if (user) return { status: 200, body: JSON.stringify(createSession(user)) }
  const error = { code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' }
  return { status: 400, body: JSON.stringify(error) }
}
