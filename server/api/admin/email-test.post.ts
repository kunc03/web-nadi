import { createError, defineEventHandler, readBody } from 'h3'
import { requireAdminSession } from '../../utils/adminAuth'
import {
  DEFAULT_RESEND_SENDER,
  isValidEmailAddress,
  resolveEffectiveEmailConfig,
  sendWithResolvedConfig,
} from '../../utils/emailSender'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const body = (await readBody(event).catch(() => null)) as {
    senderName?: unknown
    senderEmail?: unknown
    recipientEmail?: unknown
    secret?: unknown
  } | null

  const { config: savedOrEnv, storedConfig, envConfig } = await resolveEffectiveEmailConfig()

  let effectiveConfig = savedOrEnv

  const hasCustomInput =
    body &&
    typeof body === 'object' &&
    (typeof body.senderName === 'string' ||
      typeof body.senderEmail === 'string' ||
      typeof body.recipientEmail === 'string' ||
      typeof body.secret === 'string')

  if (hasCustomInput && body) {
    const rawSender = typeof body.senderEmail === 'string' ? body.senderEmail.trim() : ''
    const senderEmail = rawSender || savedOrEnv?.senderEmail || DEFAULT_RESEND_SENDER
    if (!isValidEmailAddress(senderEmail)) {
      throw createError({ statusCode: 400, statusMessage: 'Format Sender Email tidak valid.' })
    }

    const recipientEmail = typeof body.recipientEmail === 'string' ? body.recipientEmail.trim() : ''
    if (recipientEmail && !isValidEmailAddress(recipientEmail)) {
      throw createError({ statusCode: 400, statusMessage: 'Format Email Penerima tidak valid.' })
    }

    const rawSecret = typeof body.secret === 'string' ? body.secret.trim() : ''
    const secret = rawSecret || storedConfig?.secret || envConfig?.secret || ''
    if (!secret) {
      throw createError({
        statusCode: 400,
        statusMessage: 'RESEND_API_KEY belum disetel di .env maupun input admin.',
      })
    }

    effectiveConfig = {
      provider: 'resend',
      senderName:
        typeof body.senderName === 'string' && body.senderName.trim()
          ? body.senderName.trim()
          : savedOrEnv?.senderName || 'Portfolio Contact',
      senderEmail,
      recipientEmail,
      secret,
      updatedAt: new Date().toISOString(),
    }
  }

  if (!effectiveConfig) {
    throw createError({
      statusCode: 400,
      statusMessage: 'RESEND_API_KEY belum disetel di .env maupun di halaman Admin.',
    })
  }

  const replyCandidate =
    effectiveConfig.recipientEmail ||
    (effectiveConfig.senderEmail !== DEFAULT_RESEND_SENDER ? effectiveConfig.senderEmail : 'admin@resend.dev')

  return await sendWithResolvedConfig(effectiveConfig, {
    name: 'Admin CMS Test',
    email: replyCandidate,
    company: 'Portfolio Admin',
    message:
      'Halo! Ini adalah email pengujian otomatis dari Portfolio Admin CMS via Resend. Jika email ini masuk ke inbox Gmail Anda, berarti pengiriman form kontak sudah aktif dan siap digunakan.',
    locale: 'id',
    isTest: true,
  })
})
