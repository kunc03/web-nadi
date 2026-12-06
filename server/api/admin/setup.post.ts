import { createError, defineEventHandler, readBody } from 'h3'
import { issueAdminSessionCookie, setupLocalDevPassword } from '../../utils/adminAuth'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ password?: string }>(event)
  const password = typeof body?.password === 'string' ? body.password : ''
  if (!password) {
    throw createError({ statusCode: 400, statusMessage: 'Password is required.' })
  }
  await setupLocalDevPassword(password)
  await issueAdminSessionCookie(event)
  return { ok: true }
})
