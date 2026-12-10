import {
  createError,
  defineEventHandler,
  getHeader,
  readBody,
  readMultipartFormData,
} from 'h3'
import { requireAdminSession } from '../../utils/adminAuth'
import { extractTextFromCvPdf } from '../../utils/cvPdfExtractor'
import {
  parseProjectsFromCvText,
  type CvParseScope,
  type CvParserMode,
} from '../../utils/cvProjectParser'

const MAX_CV_FILE_BYTES = 6 * 1024 * 1024
const MAX_TEXT_CHARS = 80_000

function normalizeScope(raw: unknown): CvParseScope {
  return raw === 'projects-and-experience' ? 'projects-and-experience' : 'projects'
}

function normalizeMode(raw: unknown): CvParserMode {
  return raw === 'ai' ? 'ai' : 'smart'
}

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const contentType = (getHeader(event, 'content-type') || '').toLowerCase()
  let rawText = ''
  let scope: CvParseScope = 'projects'
  let mode: CvParserMode = 'smart'
  let totalPages = 0
  let linksFound = 0
  let isLikelyScanned = false
  let sourceName = 'Teks CV'

  if (contentType.includes('multipart/form-data')) {
    const parts = await readMultipartFormData(event)
    if (!parts || parts.length === 0) {
      throw createError({ statusCode: 400, statusMessage: 'Form data kosong.' })
    }

    const scopePart = parts.find((p) => p.name === 'scope')
    const modePart = parts.find((p) => p.name === 'mode')
    const textPart = parts.find((p) => p.name === 'text')
    const filePart = parts.find((p) => p.name === 'file')

    if (scopePart?.data) scope = normalizeScope(scopePart.data.toString('utf8').trim())
    if (modePart?.data) mode = normalizeMode(modePart.data.toString('utf8').trim())

    if (filePart && filePart.data.length > 0) {
      if (filePart.data.length > MAX_CV_FILE_BYTES) {
        throw createError({
          statusCode: 413,
          statusMessage: 'Ukuran file CV maksimal 6 MB.',
        })
      }

      const filename = (filePart.filename || 'cv').toLowerCase()
      const mime = (filePart.type || '').toLowerCase()
      sourceName = filePart.filename || 'cv'

      const isPdf = mime.includes('pdf') || filename.endsWith('.pdf')
      const isPlainText =
        mime.startsWith('text/') ||
        filename.endsWith('.txt') ||
        filename.endsWith('.md')

      if (isPdf) {
        try {
          const pdfResult = await extractTextFromCvPdf(new Uint8Array(filePart.data))
          rawText = pdfResult.text
          totalPages = pdfResult.totalPages
          linksFound = pdfResult.linksFound
          isLikelyScanned = pdfResult.isLikelyScanned
        } catch (err) {
          throw createError({
            statusCode: 422,
            statusMessage:
              err instanceof Error
                ? `Gagal membaca PDF: ${err.message}`
                : 'File PDF tidak dapat dibaca atau terenkripsi.',
          })
        }
      } else if (isPlainText) {
        rawText = filePart.data.toString('utf8')
      } else {
        throw createError({
          statusCode: 400,
          statusMessage: 'Format file harus PDF (.pdf), TXT (.txt), atau Markdown (.md).',
        })
      }
    } else if (textPart?.data) {
      rawText = textPart.data.toString('utf8')
    }
  } else {
    const body = (await readBody(event)) as {
      text?: unknown
      scope?: unknown
      mode?: unknown
    } | null

    if (!body || typeof body !== 'object') {
      throw createError({ statusCode: 400, statusMessage: 'Payload tidak valid.' })
    }

    scope = normalizeScope(body.scope)
    mode = normalizeMode(body.mode)
    rawText = typeof body.text === 'string' ? body.text : ''
  }

  if (rawText.length > MAX_TEXT_CHARS) {
    rawText = rawText.slice(0, MAX_TEXT_CHARS)
  }

  if (isLikelyScanned) {
    return {
      sourceName,
      totalPages,
      linksFound,
      isLikelyScanned: true,
      candidates: [],
      cleanedText: rawText,
      detectedSections: [],
      usedFallbackSection: false,
      parserModeUsed: 'smart' as const,
      aiAvailable: false,
      warnings: [
        'PDF ini tampak seperti dokumen hasil scan/gambar sehingga teksnya hampir kosong. Silakan copy-paste teks CV secara langsung pada tab "Paste Teks CV".',
      ],
    }
  }

  const parsed = await parseProjectsFromCvText(rawText, { scope, mode })

  return {
    sourceName,
    totalPages,
    linksFound,
    isLikelyScanned: false,
    ...parsed,
  }
})
