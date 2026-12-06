import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import {
  createError,
  deleteCookie,
  getCookie,
  setCookie,
  type H3Event,
} from 'h3'

const COOKIE_NAME = 'nadia_admin_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7
const DEV_AUTH_PATH = resolve(process.cwd(), '.data', 'admin-dev-auth.json')

interface DevAuthRecord {
  salt: string
  hash: string
  secret: string
}

const isVercelRuntime = () => Boolean(process.env.VERCEL || process.env.VERCEL_ENV)
const isLocalDev = () => process.env.NODE_ENV === 'development' && !isVercelRuntime()

const hashPassword = (password: string, salt: string): string => {
  return scryptSync(password, salt, 64).toString('hex')
}

async function readDevAuthRecord(): Promise<DevAuthRecord | null> {
  if (!isLocalDev()) return null
  try {
    const raw = await readFile(DEV_AUTH_PATH, 'utf8')
    const parsed = JSON.parse(raw) as Partial<DevAuthRecord>
    if (parsed.salt && parsed.hash && parsed.secret) {
      return { salt: parsed.salt, hash: parsed.hash, secret: parsed.secret }
    }
    return null
  } catch {
    return null
  }
}

export async function getAuthStatus(): Promise<{
  configured: boolean
  mode: 'env' | 'local-dev' | 'unconfigured'
  canSetupLocal: boolean
}> {
  const envPw = process.env.ADMIN_PASSWORD || process.env.NUXT_ADMIN_PASSWORD || ''
  if (envPw.trim().length > 0) {
    return { configured: true, mode: 'env', canSetupLocal: false }
  }
  const devRecord = await readDevAuthRecord()
  if (devRecord) {
    return { configured: true, mode: 'local-dev', canSetupLocal: false }
  }
  return {
    configured: false,
    mode: 'unconfigured',
    canSetupLocal: isLocalDev(),
  }
}

async function resolveSigningSecret(): Promise<string> {
  const explicitSecret = process.env.ADMIN_SESSION_SECRET || process.env.NUXT_ADMIN_SESSION_SECRET
  if (explicitSecret?.trim()) return explicitSecret.trim()

  const envPw = process.env.ADMIN_PASSWORD || process.env.NUXT_ADMIN_PASSWORD
  if (envPw?.trim()) {
    return createHmac('sha256', 'nadia-cms-session-key').update(envPw.trim()).digest('hex')
  }

  const devRecord = await readDevAuthRecord()
  if (devRecord?.secret) return devRecord.secret

  throw createError({
    statusCode: 503,
    statusMessage: 'ADMIN_PASSWORD is not configured on the server.',
  })
}

export async function setupLocalDevPassword(password: string): Promise<void> {
  if (!isLocalDev()) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Local password setup is disabled in production. Set ADMIN_PASSWORD env variable.',
    })
  }
  const existingEnv = process.env.ADMIN_PASSWORD || process.env.NUXT_ADMIN_PASSWORD
  if (existingEnv?.trim()) {
    throw createError({
      statusCode: 409,
      statusMessage: 'ADMIN_PASSWORD environment variable is already set.',
    })
  }
  const existingDev = await readDevAuthRecord()
  if (existingDev) {
    throw createError({
      statusCode: 409,
      statusMessage: 'Local admin password is already configured.',
    })
  }
  if (password.trim().length < 4) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Password must be at least 4 characters.',
    })
  }

  const salt = randomBytes(16).toString('hex')
  const hash = hashPassword(password, salt)
  const secret = randomBytes(32).toString('hex')

  await mkdir(resolve(process.cwd(), '.data'), { recursive: true })
  await writeFile(DEV_AUTH_PATH, JSON.stringify({ salt, hash, secret }, null, 2), 'utf8')
}

export async function verifyAdminPassword(candidate: string): Promise<boolean> {
  const envPw = process.env.ADMIN_PASSWORD || process.env.NUXT_ADMIN_PASSWORD || ''
  if (envPw.trim().length > 0) {
    const a = Buffer.from(candidate)
    const b = Buffer.from(envPw)
    if (a.length !== b.length) return false
    return timingSafeEqual(a, b)
  }

  const devRecord = await readDevAuthRecord()
  if (!devRecord) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Admin password is not configured yet.',
    })
  }
  const candidateHash = hashPassword(candidate, devRecord.salt)
  const a = Buffer.from(candidateHash, 'hex')
  const b = Buffer.from(devRecord.hash, 'hex')
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

function signPayload(payloadB64: string, secret: string): string {
  return createHmac('sha256', secret).update(payloadB64).digest('base64url')
}

export async function issueAdminSessionCookie(event: H3Event): Promise<void> {
  const secret = await resolveSigningSecret()
  const now = Date.now()
  const payload = { iat: now, exp: now + SESSION_TTL_MS }
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const sig = signPayload(payloadB64, secret)
  const token = `${payloadB64}.${sig}`

  setCookie(event, COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  })
}

export function clearAdminSessionCookie(event: H3Event): void {
  deleteCookie(event, COOKIE_NAME, { path: '/' })
}

export async function isAdminAuthenticated(event: H3Event): Promise<boolean> {
  const token = getCookie(event, COOKIE_NAME)
  if (!token || !token.includes('.')) return false

  try {
    const secret = await resolveSigningSecret()
    const [payloadB64, sig] = token.split('.')
    if (!payloadB64 || !sig) return false

    const expectedSig = signPayload(payloadB64, secret)
    const a = Buffer.from(sig)
    const b = Buffer.from(expectedSig)
    if (a.length !== b.length || !timingSafeEqual(a, b)) return false

    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      exp?: number
    }
    return typeof decoded.exp === 'number' && decoded.exp > Date.now()
  } catch {
    return false
  }
}

export async function requireAdminSession(event: H3Event): Promise<void> {
  const ok = await isAdminAuthenticated(event)
  if (!ok) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Admin authentication required.',
    })
  }
}
