import { createError, defineEventHandler, getRequestIP, readBody } from 'h3'
import {
  isValidEmailAddress,
  resolveEffectiveEmailConfig,
  sendWithResolvedConfig,
} from '../utils/emailSender'

const RATE_WINDOW_MS = 10 * 60 * 1000
const RATE_MAX_REQUESTS = 5
const rateBuckets = new Map<string, number[]>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  if (rateBuckets.size > 1000) {
    for (const [k, stamps] of rateBuckets.entries()) {
      const fresh = stamps.filter((t) => now - t < RATE_WINDOW_MS)
      if (fresh.length === 0) rateBuckets.delete(k)
      else rateBuckets.set(k, fresh)
    }
  }
  const existing = (rateBuckets.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS)
  if (existing.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, existing)
    return false
  }
  existing.push(now)
  rateBuckets.set(ip, existing)
  return true
}

export default defineEventHandler(async (event) => {
  const body = (await readBody(event)) as {
    name?: unknown
    email?: unknown
    company?: unknown
    message?: unknown
    locale?: unknown
    website?: unknown
  } | null

  if (!body || typeof body !== 'object') {
    throw createError({ statusCode: 400, statusMessage: 'Invalid contact payload.' })
  }

  // Silent honeypot for automated bots
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return { ok: true, delivered: false }
  }

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim() : ''
  const company = typeof body.company === 'string' ? body.company.trim() : ''
  const message = typeof body.message === 'string' ? body.message.trim() : ''
  const locale = body.locale === 'id' ? 'id' : 'en'

  if (name.length < 2 || name.length > 120) {
    throw createError({
      statusCode: 400,
      statusMessage: locale === 'id' ? 'Nama harus diisi (2–120 karakter).' : 'Please enter your name (2–120 characters).',
    })
  }

  if (!isValidEmailAddress(email) || email.length > 160) {
    throw createError({
      statusCode: 400,
      statusMessage: locale === 'id' ? 'Alamat email pengirim tidak valid.' : 'Please enter a valid reply email address.',
    })
  }

  if (message.length < 5 || message.length > 4000) {
    throw createError({
      statusCode: 400,
      statusMessage:
        locale === 'id'
          ? 'Pesan minimal 5 karakter dan maksimal 4000 karakter.'
          : 'Message must be between 5 and 4000 characters.',
    })
  }

  const clientIp = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  if (!checkRateLimit(clientIp)) {
    throw createError({
      statusCode: 429,
      statusMessage:
        locale === 'id'
          ? 'Terlalu banyak pengiriman pesan. Silakan coba lagi beberapa menit lagi.'
          : 'Too many messages sent recently. Please try again in a few minutes.',
    })
  }

  const { config } = await resolveEffectiveEmailConfig()
  if (!config) {
    throw createError({
      statusCode: 503,
      statusMessage:
        locale === 'id'
          ? 'Sender email server belum dikonfigurasi. Gunakan tombol aplikasi email sebagai alternatif.'
          : 'Server email sender is not configured yet. You can open your mail app instead.',
      data: { fallbackMailto: true },
    })
  }

  const result = await sendWithResolvedConfig(config, {
    name,
    email,
    company: company.slice(0, 160),
    message,
    locale,
  })

  return {
    ok: true,
    delivered: true,
    messageId: result.messageId,
  }
})
