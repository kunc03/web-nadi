import { createError, defineEventHandler, readBody } from 'h3'
import { requireAdminSession } from '../../utils/adminAuth'
import {
  isValidEmailAddress,
  resolveEffectiveEmailConfig,
  sendWithResolvedConfig,
  type EmailProvider,
} from '../../utils/emailSender'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const body = (await readBody(event).catch(() => null)) as {
    provider?: unknown
    senderName?: unknown
    senderEmail?: unknown
    recipientEmail?: unknown
    smtpHost?: unknown
    smtpPort?: unknown
    smtpSecure?: unknown
    smtpUser?: unknown
    secret?: unknown
  } | null

  const { config: savedOrEnv, storedConfig } = await resolveEffectiveEmailConfig()

  let effectiveConfig = savedOrEnv

  if (
    body &&
    typeof body === 'object' &&
    ((typeof body.senderEmail === 'string' && body.senderEmail.trim()) ||
      (body.provider === 'resend' &&
        ((typeof body.secret === 'string' && body.secret.trim()) ||
          storedConfig?.secret ||
          savedOrEnv?.secret)))
  ) {
    const provider: EmailProvider =
      body.provider === 'smtp' || body.provider === 'resend' || body.provider === 'gmail'
        ? body.provider
        : 'gmail'
    const rawSender = typeof body.senderEmail === 'string' ? body.senderEmail.trim() : ''
    const senderEmail =
      provider === 'resend' && !rawSender ? 'onboarding@resend.dev' : rawSender
    if (!isValidEmailAddress(senderEmail)) {
      throw createError({ statusCode: 400, statusMessage: 'Format Sender Email tidak valid.' })
    }
    const rawSecret = typeof body.secret === 'string' ? body.secret.trim() : ''
    const secret =
      (provider === 'gmail' ? rawSecret.replace(/\s+/g, '') : rawSecret) ||
      storedConfig?.secret ||
      savedOrEnv?.secret ||
      ''

    if ((provider === 'gmail' || provider === 'resend') && !secret) {
      throw createError({
        statusCode: 400,
        statusMessage:
          provider === 'gmail'
            ? 'Masukkan 16-karakter Gmail App Password terlebih dahulu.'
            : 'Masukkan Resend API Key terlebih dahulu.',
      })
    }

    const smtpHost =
      provider === 'gmail'
        ? 'smtp.gmail.com'
        : typeof body.smtpHost === 'string'
          ? body.smtpHost.trim()
          : ''
    if (provider === 'smtp' && !smtpHost) {
      throw createError({ statusCode: 400, statusMessage: 'SMTP Host wajib diisi.' })
    }

    const rawPort = Number(body.smtpPort)
    const smtpPort =
      provider === 'gmail'
        ? 465
        : Number.isFinite(rawPort) && rawPort >= 1 && rawPort <= 65535
          ? Math.round(rawPort)
          : 587

    effectiveConfig = {
      provider,
      senderName:
        typeof body.senderName === 'string' && body.senderName.trim()
          ? body.senderName.trim()
          : 'Portfolio Contact',
      senderEmail,
      recipientEmail: typeof body.recipientEmail === 'string' ? body.recipientEmail.trim() : '',
      smtpHost,
      smtpPort,
      smtpSecure:
        provider === 'gmail'
          ? true
          : typeof body.smtpSecure === 'boolean'
            ? body.smtpSecure
            : smtpPort === 465,
      smtpUser: typeof body.smtpUser === 'string' && body.smtpUser.trim() ? body.smtpUser.trim() : senderEmail,
      secret,
      updatedAt: new Date().toISOString(),
    }
  }

  if (!effectiveConfig) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Konfigurasi Email Sender belum lengkap. Isi Sender Email dan Password / API Key terlebih dahulu.',
    })
  }

  return await sendWithResolvedConfig(effectiveConfig, {
    name: 'Admin CMS Test',
    email: effectiveConfig.senderEmail,
    company: 'Portfolio Admin',
    message:
      'Halo! Ini adalah email pengujian otomatis dari Portfolio Admin CMS. Jika email ini masuk ke inbox Gmail Anda, berarti pengiriman form kontak sudah aktif dan siap digunakan.',
    locale: 'id',
    isTest: true,
  })
})
