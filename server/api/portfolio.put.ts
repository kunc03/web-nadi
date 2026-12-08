import { createError, defineEventHandler, readBody } from 'h3'
import { requireAdminSession } from '../utils/adminAuth'
import { writePortfolioRecord } from '../utils/portfolioStore'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const body = await readBody(event)
  if (!body || typeof body !== 'object') {
    throw createError({ statusCode: 400, statusMessage: 'Invalid portfolio payload.' })
  }

  const serializedLen = JSON.stringify(body).length
  if (serializedLen > 2_500_000) {
    throw createError({
      statusCode: 413,
      statusMessage: 'Payload too large (keep uploaded images/PDF compact or use an external URL).',
    })
  }

  return await writePortfolioRecord(body)
})
