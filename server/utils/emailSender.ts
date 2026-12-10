import { createError } from 'h3'
import {
  deleteStorageJson,
  readPortfolioRecord,
  readStorageJson,
  writeStorageJson,
  type StorageDocumentTarget,
} from './portfolioStore'

export type EmailProvider = 'resend'

export interface StoredEmailSenderConfig {
  provider: EmailProvider
  senderName: string
  senderEmail: string
  recipientEmail: string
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
  hasSecret: boolean
  maskedSecret: string
  envConfigured: boolean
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

export const DEFAULT_RESEND_SENDER = 'onboarding@resend.dev'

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

function isConfigSendable(cfg: Omit<StoredEmailSenderConfig, 'updatedAt'> | null): boolean {
  if (!cfg) return false
  return isValidEmailAddress(cfg.senderEmail) && cfg.secret.trim().length > 0
}

function readEnvEmailConfig(): Omit<StoredEmailSenderConfig, 'updatedAt'> | null {
  const resendKey = process.env.RESEND_API_KEY?.trim() || ''
  if (!resendKey) return null

  return {
    provider: 'resend',
    senderName: 'Portfolio Contact',
    senderEmail: DEFAULT_RESEND_SENDER,
    recipientEmail: '',
    secret: resendKey,
  }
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
    const rawSender = typeof stored.senderEmail === 'string' ? stored.senderEmail.trim() : ''
    const candidate: StoredEmailSenderConfig = {
      provider: 'resend',
      senderName: typeof stored.senderName === 'string' && stored.senderName.trim()
        ? stored.senderName.trim()
        : 'Portfolio Contact',
      senderEmail: rawSender || DEFAULT_RESEND_SENDER,
      recipientEmail: typeof stored.recipientEmail === 'string' ? stored.recipientEmail.trim() : '',
      secret: typeof stored.secret === 'string' ? stored.secret.trim() : '',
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
  const senderEmail = active?.senderEmail || DEFAULT_RESEND_SENDER
  const recipientEmail = active?.recipientEmail || ''
  const effectiveRecipientEmail =
    (isValidEmailAddress(recipientEmail) ? recipientEmail : '') || profileEmail

  return {
    configured: Boolean(config),
    source,
    provider: 'resend',
    senderName: active?.senderName || 'Portfolio Contact',
    senderEmail,
    recipientEmail,
    effectiveRecipientEmail,
    hasSecret: Boolean(active?.secret),
    maskedSecret: active?.secret ? maskSecretValue(active.secret) : '',
    envConfigured: Boolean(envConfig && isConfigSendable(envConfig)),
    updatedAt: storedConfig?.updatedAt ?? null,
  }
}

export async function saveEmailSenderConfig(input: {
  senderName?: unknown
  senderEmail?: unknown
  recipientEmail?: unknown
  secret?: unknown
}): Promise<MaskedEmailSenderStatus> {
  const { storedConfig, envConfig } = await resolveEffectiveEmailConfig()

  const senderName =
    typeof input.senderName === 'string' && input.senderName.trim()
      ? stripHeaderNewlines(input.senderName).slice(0, 80)
      : 'Portfolio Contact'
  const rawSenderEmail = typeof input.senderEmail === 'string' ? input.senderEmail.trim() : ''
  const senderEmail = rawSenderEmail || DEFAULT_RESEND_SENDER
  const recipientEmail = typeof input.recipientEmail === 'string' ? input.recipientEmail.trim() : ''

  const incomingSecret = typeof input.secret === 'string' ? input.secret.trim() : ''
  const secret = incomingSecret || storedConfig?.secret || envConfig?.secret || ''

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

  if (!secret) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Masukkan Resend API Key (atau atur RESEND_API_KEY di .env).',
    })
  }

  const nextRecord: StoredEmailSenderConfig = {
    provider: 'resend',
    senderName,
    senderEmail,
    recipientEmail,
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
    ? `[Portfolio Email Test] Koneksi Resend Berhasil - ${safeName}`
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

  return { subject, text, html, safeEmail }
}

export async function sendWithResolvedConfig(
  cfg: Omit<StoredEmailSenderConfig, 'updatedAt'>,
  payload: ContactEmailPayload,
): Promise<SendEmailResult> {
  const defaultRecipient = await resolveDefaultRecipientEmail()
  const recipient =
    (isValidEmailAddress(cfg.recipientEmail) ? cfg.recipientEmail.trim() : '') || defaultRecipient

  if (!isValidEmailAddress(recipient)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Email penerima (Gmail inbox) belum diatur di Profil & Hero maupun Pengaturan Email.',
    })
  }

  const senderEmail = (cfg.senderEmail || DEFAULT_RESEND_SENDER).trim()
  const { subject, text, html, safeEmail } = buildEmailBodies(payload, recipient)
  const fromHeader = `"${stripHeaderNewlines(cfg.senderName || 'Portfolio Contact')}" <${senderEmail}>`

  try {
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
      throw new Error(`Resend HTTP ${res.status}: ${errBody.slice(0, 200)}`)
    }

    const data = (await res.json()) as { id?: string }
    return {
      ok: true,
      provider: 'resend',
      messageId: data.id || `resend-${Date.now()}`,
      recipient,
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    throw createError({
      statusCode: 502,
      statusMessage: `Gagal mengirim email lewat Resend: ${message.slice(0, 200)}`,
    })
  }
}

export async function sendContactEmail(payload: ContactEmailPayload): Promise<SendEmailResult> {
  const { config } = await resolveEffectiveEmailConfig()
  if (!config) {
    throw createError({
      statusCode: 503,
      statusMessage: 'RESEND_API_KEY belum disetel oleh admin.',
    })
  }
  return await sendWithResolvedConfig(config, payload)
}
