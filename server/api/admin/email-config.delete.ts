import { defineEventHandler } from 'h3'
import { requireAdminSession } from '../../utils/adminAuth'
import { clearSavedEmailSenderConfig } from '../../utils/emailSender'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  return await clearSavedEmailSenderConfig()
})
