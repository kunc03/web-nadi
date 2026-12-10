import { defineEventHandler, setResponseHeader } from 'h3'
import { getAuthStatus, isAdminAuthenticated } from '../../utils/adminAuth'
import { isAiCvExtractionConfigured } from '../../utils/cvProjectParser'
import { getStorageProviderInfo } from '../../utils/portfolioStore'

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store, max-age=0')
  const [auth, authenticated] = await Promise.all([
    getAuthStatus(),
    isAdminAuthenticated(event),
  ])
  const storage = getStorageProviderInfo()
  return {
    authenticated,
    configured: auth.configured,
    mode: auth.mode,
    canSetupLocal: auth.canSetupLocal,
    aiCvAvailable: isAiCvExtractionConfigured(),
    storage,
  }
})
