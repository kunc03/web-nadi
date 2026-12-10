import nodemailer from 'nodemailer'
import { createError } from 'h3'
import {
  deleteStorageJson,
  readPortfolioRecord,
  readStorageJson,
  writeStorageJson,
  type StorageDocumentTarget,
} from './portfolioStore'

export type EmailProvider = 'gmail' | 'smtp' | 'resend'

export interface StoredEmailSenderConfig {
  provider: EmailProvider
  senderName: string
  senderEmail: string
  recipientEmail: string
  smtpHost: string
  smtpPort: number
  smtpSecure: boolean
  smtpUser: string
  secret: string
  updatedAt: string
}

export interface MaskedEmailSenderStatus {
  configured: boolean
  source: 'admin' | 'env' | 'none'
  provider: EmailProvider
  senderName: string
  senderEmail: string
  recipientEmail: string
  effectiveRecipientEmail: string
  smtpHost: string
  smtpPort: number
  smtpSecure: boolean
  smtpUser: string
  hasSecret: boolean
  maskedSecret: string
  envConfigured: boolean
  envProvider: EmailProvider | null
  updatedAt: string | null
}

export interface ContactEmailPayload {
  name: string
  email: string
  company?: string
  message: string
  locale?: 'en' | 'id'
  isTest?: boolean
}

export interface SendEmailResult {
  ok: true
  provider: EmailProvider
  messageId: string
  recipient: string
}

const EMAIL_STORAGE_TARGET: StorageDocumentTarget = {
  redisKey: 'nadia_portfolio_email_sender_v1',
  supabaseId: 'email_sender',
  localFileName: 'email-sender-config.json',
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function isValidEmailAddress(value: string): boolean {
  return EMAIL_RE.test(value.trim())
}

function stripHeaderNewlines(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim()
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function maskSecretValue(secret: string): string {
  const clean = secret.trim()
  if (!clean) return ''
  if (clean.length <= 4) return '••••'
  return `${'•'.repeat(Math.min(12, clean.length - 4))}${clean.slice(-4)}`
}

function normalizeProvider(raw: unknown): EmailProvider {
  if (raw === 'smtp' || raw === 'resend' || raw === 'gmail') return raw
  return 'gmail'
}

function normalizeSecretForProvider(provider: EmailProvider, secret: string): string {
  const trimmed = secret.trim()
  if (provider === 'gmail') {
    return trimmed.replace(/\s+/g, '')
  }
  return trimmed
}

function isConfigSendable(cfg: Omit<StoredEmailSenderConfig, 'updatedAt'> | null): boolean {
  if (!cfg) return false
  if (!isValidEmailAddress(cfg.senderEmail)) return false
  if (cfg.provider === 'gmail') {
    return cfg.secret.trim().length > 0
  }
  if (cfg.provider === 'resend') {
    return cfg.secret.trim().length > 0
  }
  return cfg.smtpHost.trim().length > 0
}

const DEFAULT_RESEND_SENDER = 'onboarding@resend.dev'

function readEnvEmailConfig(): Omit<StoredEmailSenderConfig, 'updatedAt'> | null {
  const resendKey = process.env.RESEND_API_KEY?.trim() || ''
  const smtpHost = process.env.SMTP_HOST?.trim() || ''
  const smtpPortRaw = Number(process.env.SMTP_PORT || 0)
  const smtpSecureEnv = process.env.SMTP_SECURE?.trim().toLowerCase()
  const smtpUser =
    process.env.SMTP_USER?.trim() ||
    process.env.GMAIL_USER?.trim() ||
    process.env.MAIL_USER?.trim() ||
    ''
  const smtpPass =
    process.env.SMTP_PASS?.trim() ||
    process.env.GMAIL_APP_PASSWORD?.trim() ||
    process.env.MAIL_PASS?.trim() ||
    ''
  const mailFrom = process.env.MAIL_FROM?.trim() || smtpUser
  const mailFromName = process.env.MAIL_FROM_NAME?.trim() || 'Portfolio Contact'
  const mailTo = process.env.MAIL_TO?.trim() || ''

  if (smtpHost) {
    const port = Number.isFinite(smtpPortRaw) && smtpPortRaw > 0 ? smtpPortRaw : 587
    const secure = smtpSecureEnv ? smtpSecureEnv === 'true' : port === 465
    if (isValidEmailAddress(mailFrom)) {
      return {
        provider: 'smtp',
        senderName: mailFromName,
        senderEmail: mailFrom,
        recipientEmail: mailTo,
        smtpHost,
        smtpPort: port,
        smtpSecure: secure,
        smtpUser: smtpUser || mailFrom,
        secret: smtpPass,
      }
    }
  }

  if (smtpUser && smtpPass && isValidEmailAddress(smtpUser)) {
    return {
      provider: 'gmail',
      senderName: mailFromName,
      senderEmail: smtpUser,
      recipientEmail: mailTo || smtpUser,
      smtpHost: 'smtp.gmail.com',
      smtpPort: 465,
      smtpSecure: true,
      smtpUser,
      secret: normalizeSecretForProvider('gmail', smtpPass),
    }
  }

  if (resendKey) {
    return {
      provider: 'resend',
      senderName: mailFromName,
      senderEmail: isValidEmailAddress(mailFrom) ? mailFrom : DEFAULT_RESEND_SENDER,
      recipientEmail: mailTo,
      smtpHost: '',
      smtpPort: 465,
      smtpSecure: true,
      smtpUser: '',
      secret: resendKey,
    }
  }

  return null
}

async function resolveDefaultRecipientEmail(): Promise<string> {
  try {
    const record = await readPortfolioRecord()
    const profileEmail = record.content.profile.email?.trim() || ''
    if (isValidEmailAddress(profileEmail)) return profileEmail
  } catch {
    // Fallback below
  }
  return ''
}

export async function resolveEffectiveEmailConfig(): Promise<{
  config: StoredEmailSenderConfig | null
  source: 'admin' | 'env' | 'none'
  envConfig: Omit<StoredEmailSenderConfig, 'updatedAt'> | null
  storedConfig: StoredEmailSenderConfig | null
}> {
  const [{ data: stored }, envConfig] = await Promise.all([
    readStorageJson<Partial<StoredEmailSenderConfig>>(EMAIL_STORAGE_TARGET),
    Promise.resolve(readEnvEmailConfig()),
  ])

  let storedConfig: StoredEmailSenderConfig | null = null
  if (stored && typeof stored === 'object') {
    const provider = normalizeProvider(stored.provider)
    const candidate: StoredEmailSenderConfig = {
      provider,
      senderName: typeof stored.senderName === 'string' ? stored.senderName.trim() : 'Portfolio Contact',
      senderEmail: typeof stored.senderEmail === 'string' ? stored.senderEmail.trim() : '',
      recipientEmail: typeof stored.recipientEmail === 'string' ? stored.recipientEmail.trim() : '',
      smtpHost: typeof stored.smtpHost === 'string' ? stored.smtpHost.trim() : '',
      smtpPort: typeof stored.smtpPort === 'number' && stored.smtpPort > 0 ? stored.smtpPort : 465,
      smtpSecure: typeof stored.smtpSecure === 'boolean' ? stored.smtpSecure : true,
      smtpUser: typeof stored.smtpUser === 'string' ? stored.smtpUser.trim() : '',
      secret: typeof stored.secret === 'string' ? normalizeSecretForProvider(provider, stored.secret) : '',
      updatedAt: typeof stored.updatedAt === 'string' ? stored.updatedAt : new Date().toISOString(),
    }
    storedConfig = candidate
  }

  if (storedConfig && isConfigSendable(storedConfig)) {
    return { config: storedConfig, source: 'admin', envConfig, storedConfig }
  }

  if (envConfig && isConfigSendable(envConfig)) {
    return {
      config: { ...envConfig, updatedAt: '' },
      source: 'env',
      envConfig,
      storedConfig,
    }
  }

  return { config: null, source: 'none', envConfig, storedConfig }
}

export async function getMaskedEmailSenderStatus(): Promise<MaskedEmailSenderStatus> {
  const [{ config, source, envConfig, storedConfig }, profileEmail] = await Promise.all([
    resolveEffectiveEmailConfig(),
    resolveDefaultRecipientEmail(),
  ])

  const active = config ?? storedConfig ?? envConfig
  const provider = active?.provider ?? 'gmail'
  const senderEmail = active?.senderEmail ?? ''
  const recipientEmail = active?.recipientEmail ?? ''
  const effectiveRecipientEmail =
    (isValidEmailAddress(recipientEmail) ? recipientEmail : '') ||
    profileEmail ||
    (isValidEmailAddress(senderEmail) && senderEmail.toLowerCase() !== DEFAULT_RESEND_SENDER
      ? senderEmail
      : '')

  return {
    configured: Boolean(config),
    source,
    provider,
    senderName: active?.senderName || 'Portfolio Contact',
    senderEmail,
    recipientEmail,
    effectiveRecipientEmail,
    smtpHost: active?.smtpHost || (provider === 'gmail' ? 'smtp.gmail.com' : ''),
    smtpPort: active?.smtpPort || (provider === 'gmail' ? 465 : 587),
    smtpSecure: active?.smtpSecure ?? true,
    smtpUser: active?.smtpUser || '',
    hasSecret: Boolean(active?.secret),
    maskedSecret: active?.secret ? maskSecretValue(active.secret) : '',
    envConfigured: Boolean(envConfig && isConfigSendable(envConfig)),
    envProvider: envConfig?.provider ?? null,
    updatedAt: storedConfig?.updatedAt ?? null,
  }
}

export async function saveEmailSenderConfig(input: {
  provider?: unknown
  senderName?: unknown
  senderEmail?: unknown
  recipientEmail?: unknown
  smtpHost?: unknown
  smtpPort?: unknown
  smtpSecure?: unknown
  smtpUser?: unknown
  secret?: unknown
}): Promise<MaskedEmailSenderStatus> {
  const { storedConfig } = await resolveEffectiveEmailConfig()

  const provider = normalizeProvider(input.provider)
  const senderName =
    typeof input.senderName === 'string' && input.senderName.trim()
      ? stripHeaderNewlines(input.senderName).slice(0, 80)
      : 'Portfolio Contact'
  const rawSenderEmail = typeof input.senderEmail === 'string' ? input.senderEmail.trim() : ''
  const senderEmail =
    provider === 'resend' && !rawSenderEmail ? DEFAULT_RESEND_SENDER : rawSenderEmail
  const recipientEmail = typeof input.recipientEmail === 'string' ? input.recipientEmail.trim() : ''
  const smtpHost =
    provider === 'gmail'
      ? 'smtp.gmail.com'
      : typeof input.smtpHost === 'string'
        ? input.smtpHost.trim()
        : ''
  const rawPort = Number(input.smtpPort)
  const smtpPort =
    provider === 'gmail'
      ? 465
      : Number.isFinite(rawPort) && rawPort >= 1 && rawPort <= 65535
        ? Math.round(rawPort)
        : 587
  const smtpSecure =
    provider === 'gmail'
      ? true
      : typeof input.smtpSecure === 'boolean'
        ? input.smtpSecure
        : smtpPort === 465
  const smtpUser = typeof input.smtpUser === 'string' ? input.smtpUser.trim() : ''

  const incomingSecret = typeof input.secret === 'string' ? input.secret.trim() : ''
  const secret = incomingSecret
    ? normalizeSecretForProvider(provider, incomingSecret)
    : storedConfig?.secret || ''

  if (!isValidEmailAddress(senderEmail)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Format Sender Email tidak valid.',
    })
  }

  if (recipientEmail && !isValidEmailAddress(recipientEmail)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Format Email Penerima (Gmail Inbox) tidak valid.',
    })
  }

  if (provider === 'gmail' && !secret) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Masukkan 16-karakter Gmail App Password.',
    })
  }

  if (provider === 'resend' && !secret) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Masukkan Resend API Key.',
    })
  }

  if (provider === 'smtp' && !smtpHost) {
    throw createError({
      statusCode: 400,
      statusMessage: 'SMTP Host wajib diisi untuk Custom SMTP.',
    })
  }

  const nextRecord: StoredEmailSenderConfig = {
    provider,
    senderName,
    senderEmail,
    recipientEmail,
    smtpHost,
    smtpPort,
    smtpSecure,
    smtpUser: smtpUser || senderEmail,
    secret,
    updatedAt: new Date().toISOString(),
  }

  await writeStorageJson(EMAIL_STORAGE_TARGET, nextRecord)
  return await getMaskedEmailSenderStatus()
}

export async function clearSavedEmailSenderConfig(): Promise<MaskedEmailSenderStatus> {
  await deleteStorageJson(EMAIL_STORAGE_TARGET)
  return await getMaskedEmailSenderStatus()
}

function buildEmailBodies(payload: ContactEmailPayload, recipient: string) {
  const safeName = stripHeaderNewlines(payload.name)
  const safeEmail = stripHeaderNewlines(payload.email)
  const safeCompany = stripHeaderNewlines(payload.company || '')
  const cleanMessage = payload.message.trim()
  const timestamp = new Date().toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
  })

  const subject = payload.isTest
    ? `[Portfolio Email Test] Koneksi Sender Berhasil — ${safeName}`
    : `[Portfolio Inquiry] ${safeName}${safeCompany ? ` (${safeCompany})` : ''}`

  const text = [
    payload.isTest ? 'TEST EMAIL DARI PORTFOLIO ADMIN CMS' : 'PESAN BARU DARI FORM KONTAK PORTFOLIO',
    '==========================================',
    `Nama      : ${safeName}`,
    `Email     : ${safeEmail}`,
    `Tim/Org   : ${safeCompany || '-'}`,
    `Tujuan    : ${recipient}`,
    `Waktu     : ${timestamp} WIB`,
    '',
    'Pesan:',
    cleanMessage,
    '',
    '---',
    'Balas langsung email ini (Reply) untuk membalas ke pengirim.',
  ].join('\n')

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#efeee9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111315;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #dcd9d0;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="padding:20px 24px;background:#111315;color:#f0efe9;">
          <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#93c5fd;">
            ${payload.isTest ? 'ADMIN EMAIL SENDER TEST' : 'PORTFOLIO DIRECT INQUIRY'}
          </div>
          <h1 style="margin:6px 0 0;font-size:20px;font-weight:600;color:#ffffff;">
            ${escapeHtml(safeName)}${safeCompany ? ` · ${escapeHtml(safeCompany)}` : ''}
          </h1>
        </td>
      </tr>
      <tr>
        <td style="padding:24px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin-bottom:18px;font-size:13px;">
            <tr>
              <td style="padding:6px 0;color:#5a5d62;width:120px;">Pengirim</td>
              <td style="padding:6px 0;font-weight:600;">${escapeHtml(safeName)}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;color:#5a5d62;">Reply-To Email</td>
              <td style="padding:6px 0;">
                <a href="mailto:${escapeHtml(safeEmail)}" style="color:#2563eb;text-decoration:none;font-weight:600;">${escapeHtml(safeEmail)}</a>
              </td>
            </tr>
            <tr>
              <td style="padding:6px 0;color:#5a5d62;">Perusahaan / Tim</td>
              <td style="padding:6px 0;">${escapeHtml(safeCompany || '-')}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;color:#5a5d62;">Waktu</td>
              <td style="padding:6px 0;color:#5a5d62;">${escapeHtml(timestamp)} WIB</td>
            </tr>
          </table>

          <div style="padding:16px;background:#f7f6f2;border:1px solid #e5e3dc;border-radius:12px;">
            <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;letter-spacing:0.1em;text-transform:uppercase;color:#5a5d62;margin-bottom:8px;">
              Isi Pesan
            </div>
            <div style="font-size:14px;line-height:1.6;white-space:pre-wrap;color:#111315;">${escapeHtml(cleanMessage)}</div>
          </div>

          <p style="margin:18px 0 0;font-size:12px;color:#7d8187;">
            Klik <strong>Reply</strong> di Gmail untuk langsung membalas ke <strong>${escapeHtml(safeEmail)}</strong>.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`

  return { subject, text, html, safeName, safeEmail }
}

function mapDeliveryError(err: unknown, provider: EmailProvider): Error {
  const message = err instanceof Error ? err.message : String(err)
  if (provider === 'gmail' && (/535|Invalid login|Username and Password not accepted/i.test(message))) {
    return createError({
      statusCode: 502,
      statusMessage:
        'Login Gmail SMTP ditolak (535). Pastikan 2-Step Verification aktif dan isi 16-karakter Google App Password (bukan password akun Google biasa).',
    })
  }
  return createError({
    statusCode: 502,
    statusMessage: `Gagal mengirim email (${provider}): ${message.slice(0, 200)}`,
  })
}

export async function sendWithResolvedConfig(
  cfg: Omit<StoredEmailSenderConfig, 'updatedAt'>,
  payload: ContactEmailPayload,
): Promise<SendEmailResult> {
  const defaultRecipient = await resolveDefaultRecipientEmail()
  const fallbackSender =
    cfg.senderEmail.trim().toLowerCase() !== DEFAULT_RESEND_SENDER ? cfg.senderEmail.trim() : ''
  const recipient =
    (isValidEmailAddress(cfg.recipientEmail) ? cfg.recipientEmail.trim() : '') ||
    defaultRecipient ||
    fallbackSender

  if (!isValidEmailAddress(recipient)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Email penerima (Gmail inbox) belum valid.',
    })
  }

  const { subject, text, html, safeName, safeEmail } = buildEmailBodies(payload, recipient)
  const fromHeader = `"${stripHeaderNewlines(cfg.senderName || 'Portfolio Contact')}" <${cfg.senderEmail.trim()}>`
  const replyToHeader = `"${safeName}" <${safeEmail}>`

  try {
    if (cfg.provider === 'resend') {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfg.secret}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromHeader,
          to: [recipient],
          reply_to: safeEmail,
          subject,
          text,
          html,
        }),
      })
      if (!res.ok) {
        const errBody = await res.text()
        throw new Error(`Resend HTTP ${res.status}: ${errBody.slice(0, 180)}`)
      }
      const data = (await res.json()) as { id?: string }
      return {
        ok: true,
        provider: 'resend',
        messageId: data.id || `resend-${Date.now()}`,
        recipient,
      }
    }

    const transportOptions =
      cfg.provider === 'gmail'
        ? {
            host: 'smtp.gmail.com',
            port: 465,
            secure: true,
            auth: {
              user: cfg.senderEmail.trim(),
              pass: normalizeSecretForProvider('gmail', cfg.secret),
            },
            connectionTimeout: 15_000,
            greetingTimeout: 15_000,
            socketTimeout: 20_000,
          }
        : {
            host: cfg.smtpHost.trim(),
            port: cfg.smtpPort || 587,
            secure: cfg.smtpSecure,
            ...(cfg.secret
              ? {
                  auth: {
                    user: (cfg.smtpUser || cfg.senderEmail).trim(),
                    pass: cfg.secret,
                  },
                }
              : {}),
            connectionTimeout: 15_000,
            greetingTimeout: 15_000,
            socketTimeout: 20_000,
          }

    const transporter = nodemailer.createTransport(transportOptions)
    const info = await transporter.sendMail({
      from: fromHeader,
      to: recipient,
      replyTo: replyToHeader,
      subject,
      text,
      html,
    })

    return {
      ok: true,
      provider: cfg.provider,
      messageId: info.messageId || `smtp-${Date.now()}`,
      recipient,
    }
  } catch (err) {
    throw mapDeliveryError(err, cfg.provider)
  }
}

export async function sendContactEmail(payload: ContactEmailPayload): Promise<SendEmailResult> {
  const { config } = await resolveEffectiveEmailConfig()
  if (!config) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Email sender belum dikonfigurasi oleh admin.',
    })
  }
  return await sendWithResolvedConfig(config, payload)
}
