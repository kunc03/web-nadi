import {
  extractLinkItems,
  extractTextItems,
  getDocumentProxy,
  type LinkItem,
  type StructuredTextItem,
} from 'unpdf'

export interface ExtractedPdfResult {
  totalPages: number
  text: string
  linksFound: number
  isLikelyScanned: boolean
}

interface TextRow {
  y: number
  minX: number
  maxX: number
  fontSize: number
  text: string
}

const cleanItemStr = (str: string): string => str.replace(/\u00a0/g, ' ')

interface TwoColumnSplit {
  splitX: number
  bannerTopY: number | null
}

function findTwoColumnSplitX(items: StructuredTextItem[]): TwoColumnSplit | null {
  const valid = items.filter((it) => it.str.trim().length > 0 && it.width > 0)
  if (valid.length < 14) return null

  const minX = Math.min(...valid.map((it) => it.x))
  const maxX = Math.max(...valid.map((it) => it.x + it.width))
  const span = maxX - minX
  if (span < 180) return null

  let bestSplit: TwoColumnSplit | null = null
  let bestScore = -1

  for (let step = 0; step <= 20; step++) {
    const candidateX = minX + span * (0.24 + step * 0.022)
    const crossing = valid.filter(
      (it) => it.x < candidateX - 3 && it.x + it.width > candidateX + 3,
    )
    if (crossing.length > Math.max(3, Math.floor(valid.length * 0.14))) continue

    // If a full-width header banner crosses candidateX at the top, compute its lowest Y
    const maxY = Math.max(...valid.map((it) => it.y))
    const bannerCrossing = crossing.filter((it) => it.y > maxY - 120)
    const bodyCrossing = crossing.filter((it) => it.y <= maxY - 120)
    if (bodyCrossing.length > Math.max(1, Math.floor(valid.length * 0.04))) continue

    const bannerTopY =
      bannerCrossing.length > 0 ? Math.min(...bannerCrossing.map((it) => it.y)) - 4 : null

    const bodyItems = bannerTopY !== null ? valid.filter((it) => it.y < bannerTopY) : valid
    const leftItems = bodyItems.filter((it) => it.x + it.width * 0.5 < candidateX)
    const rightItems = bodyItems.filter((it) => it.x + it.width * 0.5 >= candidateX)

    const leftChars = leftItems.reduce((sum, it) => sum + it.str.trim().length, 0)
    const rightChars = rightItems.reduce((sum, it) => sum + it.str.trim().length, 0)
    if (leftChars < 55 || rightChars < 100) continue

    const leftLines = new Set(leftItems.map((it) => Math.round(it.y / 6))).size
    const rightLines = new Set(rightItems.map((it) => Math.round(it.y / 6))).size
    // Guard against misclassifying right-aligned dates on single-column CVs
    if (leftLines < 5 || rightLines < 5) continue

    const balance = Math.min(leftLines, rightLines) - bodyCrossing.length * 5
    if (balance > bestScore) {
      bestScore = balance
      bestSplit = { splitX: candidateX, bannerTopY }
    }
  }

  return bestSplit
}

function buildRowsFromItems(
  rawItems: StructuredTextItem[],
  pageLinks: LinkItem[],
): string[] {
  const items = rawItems
    .map((it) => ({ ...it, str: cleanItemStr(it.str) }))
    .filter((it) => it.str.trim().length > 0)

  if (items.length === 0) return []

  // Sort top-to-bottom (PDF y increases upward), then left-to-right
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x)

  const grouped: StructuredTextItem[][] = []
  for (const item of sorted) {
    const lastGroup = grouped[grouped.length - 1]
    if (!lastGroup) {
      grouped.push([item])
      continue
    }
    const ref = lastGroup[0]!
    const tol = Math.max(2.6, Math.min(ref.fontSize || 10, item.fontSize || 10) * 0.42)
    if (Math.abs(item.y - ref.y) <= tol) {
      lastGroup.push(item)
    } else {
      grouped.push([item])
    }
  }

  const rows: TextRow[] = []
  for (const group of grouped) {
    group.sort((a, b) => a.x - b.x)
    let lineText = ''
    let prevEnd = group[0]!.x
    const rowFontSize =
      group.reduce((sum, g) => sum + (g.fontSize || 10), 0) / group.length

    for (let i = 0; i < group.length; i++) {
      const part = group[i]!
      const trimmed = part.str
      if (i === 0) {
        lineText = trimmed.trimStart()
        prevEnd = part.x + part.width
        continue
      }

      const gap = part.x - prevEnd
      const endsWithSpace = /\s$/.test(lineText)
      const startsWithSpace = /^\s/.test(trimmed)

      if (
        gap > Math.max(36, rowFontSize * 3.2) &&
        lineText.trim().length >= 3 &&
        trimmed.trim().length >= 3 &&
        !/[|—–-]\s*$/.test(lineText) &&
        !/^[|—–-]/.test(trimmed.trim())
      ) {
        lineText = `${lineText.trimEnd()} | ${trimmed.trimStart()}`
      } else if (!endsWithSpace && !startsWithSpace && gap > Math.max(1.2, rowFontSize * 0.14)) {
        lineText += ` ${trimmed}`
      } else {
        lineText += trimmed
      }

      prevEnd = Math.max(prevEnd, part.x + part.width)
    }

    const cleaned = lineText.replace(/\s+/g, ' ').trim()
    if (!cleaned) continue

    const minX = Math.min(...group.map((g) => g.x))
    const maxX = Math.max(...group.map((g) => g.x + g.width))
    const avgY = group.reduce((sum, g) => sum + g.y, 0) / group.length

    // Attach external hyperlink annotation matching this row's bounding box
    const attachedUrls: string[] = []
    for (const link of pageLinks) {
      if (!link.url) continue
      const url = link.url.trim()
      if (!/^https?:\/\//i.test(url)) continue
      if (cleaned.toLowerCase().includes(url.toLowerCase())) continue

      const yOverlap =
        avgY >= link.bounds.y - 6 && avgY <= link.bounds.y + Math.max(10, link.bounds.height) + 6
      const xOverlap =
        maxX >= link.bounds.x - 10 &&
        minX <= link.bounds.x + Math.max(12, link.bounds.width) + 10
      if (yOverlap && xOverlap && !attachedUrls.includes(url)) {
        attachedUrls.push(url)
      }
    }

    const finalLine =
      attachedUrls.length > 0 ? `${cleaned} | ${attachedUrls.join(' ')}` : cleaned

    rows.push({
      y: avgY,
      minX,
      maxX,
      fontSize: rowFontSize,
      text: finalLine,
    })
  }

  // Compute typical vertical line gap to preserve paragraph spacing cleanly
  const yDiffs: number[] = []
  for (let i = 1; i < rows.length; i++) {
    const diff = rows[i - 1]!.y - rows[i]!.y
    if (diff > 4 && diff < 36) yDiffs.push(diff)
  }
  yDiffs.sort((a, b) => a - b)
  const medianGap = yDiffs.length > 0 ? yDiffs[Math.floor(yDiffs.length / 2)]! : 14

  const outputLines: string[] = []
  for (let i = 0; i < rows.length; i++) {
    const curr = rows[i]!
    if (i > 0) {
      const prev = rows[i - 1]!
      const vGap = prev.y - curr.y
      const threshold = Math.max(medianGap * 1.48, curr.fontSize * 1.85)
      if (vGap > threshold && outputLines[outputLines.length - 1] !== '') {
        outputLines.push('')
      }
    }
    outputLines.push(curr.text)
  }

  return outputLines
}

export async function extractTextFromCvPdf(pdfBytes: Uint8Array): Promise<ExtractedPdfResult> {
  const pdf = await getDocumentProxy(new Uint8Array(pdfBytes))
  try {
    const [{ totalPages, items }, linkRes] = await Promise.all([
      extractTextItems(pdf),
      extractLinkItems(pdf).catch(() => ({ totalPages: 0, links: [] as LinkItem[][] })),
    ])

    let linksFound = 0
    const pageTexts: string[] = []

    for (let pageIdx = 0; pageIdx < items.length; pageIdx++) {
      const pageItems = items[pageIdx] ?? []
      const pageLinks = linkRes.links[pageIdx] ?? []
      linksFound += pageLinks.filter((l) => l.url && /^https?:\/\//i.test(l.url)).length

      const split = findTwoColumnSplitX(pageItems)
      if (split !== null) {
        const bannerItems =
          split.bannerTopY !== null
            ? pageItems.filter((it) => it.y >= split.bannerTopY!)
            : []
        const bodyItems =
          split.bannerTopY !== null
            ? pageItems.filter((it) => it.y < split.bannerTopY!)
            : pageItems

        const leftItems = bodyItems.filter((it) => it.x + it.width * 0.5 < split.splitX)
        const rightItems = bodyItems.filter((it) => it.x + it.width * 0.5 >= split.splitX)

        const bannerLines = bannerItems.length > 0 ? buildRowsFromItems(bannerItems, pageLinks) : []
        const leftLines = buildRowsFromItems(leftItems, pageLinks)
        const rightLines = buildRowsFromItems(rightItems, pageLinks)
        const combined = [...bannerLines, '', ...leftLines, '', ...rightLines].join('\n').trim()
        if (combined) pageTexts.push(combined)
      } else {
        const lines = buildRowsFromItems(pageItems, pageLinks)
        const combined = lines.join('\n').trim()
        if (combined) pageTexts.push(combined)
      }
    }

    const text = pageTexts.join('\n\n').replace(/\n{3,}/g, '\n\n').trim()
    return {
      totalPages,
      text,
      linksFound,
      isLikelyScanned: totalPages > 0 && text.replace(/\s+/g, '').length < 40,
    }
  } finally {
    await pdf.loadingTask.destroy()
  }
}
