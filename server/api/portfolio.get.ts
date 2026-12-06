import { defineEventHandler, setResponseHeader } from 'h3'
import { readPortfolioRecord } from '../utils/portfolioStore'

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store, max-age=0')
  return await readPortfolioRecord()
})
