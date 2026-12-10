import { defineEventHandler, setResponseHeader } from 'h3'
import { requireAdminSession } from '../../utils/adminAuth'
import { getMaskedEmailSenderStatus } from '../../utils/emailSender'
import { getStorageProviderInfo } from '../../utils/portfolioStore'

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store, max-age=0')
  await requireAdminSession(event)

  const [status, storage] = await Promise.all([
    getMaskedEmailSenderStatus(),
    Promise.resolve(getStorageProviderInfo()),
  ])

  return {
    ...status,
    storage,
  }
})
