import { createError, defineEventHandler, readBody } from 'h3'
import { issueAdminSessionCookie, verifyAdminPassword } from '../../utils/adminAuth'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ password?: string }>(event)
  const password = typeof body?.password === 'string' ? body.password : ''
  if (!password) {
    throw createError({ statusCode: 400, statusMessage: 'Password is required.' })
  }

  const valid = await verifyAdminPassword(password)
  if (!valid) {
    throw createError({ statusCode: 401, statusMessage: 'Password salah.' })
  }

  await issueAdminSessionCookie(event)
  return { ok: true }
})
