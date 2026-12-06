import { defineEventHandler } from 'h3'
import { requireAdminSession } from '../../utils/adminAuth'
import { resetPortfolioRecord } from '../../utils/portfolioStore'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  return await resetPortfolioRecord()
})
