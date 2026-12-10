import { createError, defineEventHandler, readBody } from 'h3'
import { requireAdminSession } from '../../utils/adminAuth'
import { saveEmailSenderConfig } from '../../utils/emailSender'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const body = (await readBody(event)) as Record<string, unknown> | null
  if (!body || typeof body !== 'object') {
    throw createError({ statusCode: 400, statusMessage: 'Invalid email config payload.' })
  }

  return await saveEmailSenderConfig(body)
})
