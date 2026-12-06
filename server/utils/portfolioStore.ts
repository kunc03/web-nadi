import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createError } from 'h3'
import {
  createDefaultPortfolioBundle,
  normalizePortfolioBundle,
  type PortfolioBundle,
} from '~~/app/data/portfolio'

export type StorageProviderKind = 'upstash-kv' | 'supabase' | 'local-file' | 'vercel-readonly'

export interface PortfolioStorageMeta {
  provider: StorageProviderKind
  persistent: boolean
  vercel: boolean
  updatedAt: string | null
  hasCustomOverride: boolean
}

interface StoredRecord {
  bundle: PortfolioBundle
  updatedAt: string
}

const REDIS_KEY = 'nadia_portfolio_cms_v1'
const LOCAL_FILE_PATH = resolve(process.cwd(), '.data', 'portfolio-cms.json')

const getKvConfig = () => {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || ''
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || ''
  if (url.trim() && token.trim()) {
    return { url: url.trim().replace(/\/+$/, ''), token: token.trim() }
  }
  return null
}

const getSupabaseConfig = () => {
  const url = process.env.SUPABASE_URL || ''
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  if (url.trim() && key.trim()) {
    return { url: url.trim().replace(/\/+$/, ''), key: key.trim() }
  }
  return null
}

export const getStorageProviderInfo = (): {
  provider: StorageProviderKind
  persistent: boolean
  vercel: boolean
} => {
  const isVercel = Boolean(process.env.VERCEL || process.env.VERCEL_ENV)
  if (getKvConfig()) {
    return { provider: 'upstash-kv', persistent: true, vercel: isVercel }
  }
  if (getSupabaseConfig()) {
    return { provider: 'supabase', persistent: true, vercel: isVercel }
  }
  if (!isVercel) {
    return { provider: 'local-file', persistent: true, vercel: false }
  }
  return { provider: 'vercel-readonly', persistent: false, vercel: true }
}

async function kvCommand<T = unknown>(args: string[]): Promise<T | null> {
  const kv = getKvConfig()
  if (!kv) return null
  const res = await fetch(kv.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kv.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
  })
  if (!res.ok) {
    throw createError({
      statusCode: 502,
      statusMessage: `KV storage request failed (${res.status})`,
    })
  }
  const data = (await res.json()) as { result?: T; error?: string }
  if (data.error) {
    throw createError({ statusCode: 502, statusMessage: data.error })
  }
  return data.result ?? null
}

export async function readPortfolioRecord(): Promise<{
  content: PortfolioBundle
  meta: PortfolioStorageMeta
}> {
  const info = getStorageProviderInfo()

  try {
    if (info.provider === 'upstash-kv') {
      const raw = await kvCommand<string | null>(['GET', REDIS_KEY])
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredRecord>
        return {
          content: normalizePortfolioBundle(parsed.bundle ?? parsed),
          meta: {
            ...info,
            updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
            hasCustomOverride: true,
          },
        }
      }
    } else if (info.provider === 'supabase') {
      const sb = getSupabaseConfig()!
      const res = await fetch(
        `${sb.url}/rest/v1/portfolio_config?id=eq.main&select=payload,updated_at`,
        {
          headers: {
            apikey: sb.key,
            Authorization: `Bearer ${sb.key}`,
          },
        },
      )
      if (res.ok) {
        const rows = (await res.json()) as { payload?: unknown; updated_at?: string }[]
        const first = rows[0]
        if (first?.payload) {
          return {
            content: normalizePortfolioBundle(first.payload),
            meta: {
              ...info,
              updatedAt: first.updated_at ?? null,
              hasCustomOverride: true,
            },
          }
        }
      }
    } else if (info.provider === 'local-file') {
      const raw = await readFile(LOCAL_FILE_PATH, 'utf8')
      const parsed = JSON.parse(raw) as Partial<StoredRecord>
      return {
        content: normalizePortfolioBundle(parsed.bundle ?? parsed),
        meta: {
          ...info,
          updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
          hasCustomOverride: true,
        },
      }
    }
  } catch {
    // Missing or malformed initial override falls back cleanly to bundled defaults
  }

  return {
    content: createDefaultPortfolioBundle(),
    meta: {
      ...info,
      updatedAt: null,
      hasCustomOverride: false,
    },
  }
}

export async function writePortfolioRecord(payload: unknown): Promise<{
  content: PortfolioBundle
  meta: PortfolioStorageMeta
}> {
  const info = getStorageProviderInfo()
  if (!info.persistent) {
    throw createError({
      statusCode: 503,
      statusMessage:
        'Database storage is not connected on Vercel yet. Add Upstash Redis / Vercel KV or Supabase env vars in Vercel Project Settings -> Storage.',
    })
  }

  const normalized = normalizePortfolioBundle(payload)
  const updatedAt = new Date().toISOString()
  const record: StoredRecord = { bundle: normalized, updatedAt }

  if (info.provider === 'upstash-kv') {
    await kvCommand(['SET', REDIS_KEY, JSON.stringify(record)])
  } else if (info.provider === 'supabase') {
    const sb = getSupabaseConfig()!
    const res = await fetch(`${sb.url}/rest/v1/portfolio_config?on_conflict=id`, {
      method: 'POST',
      headers: {
        apikey: sb.key,
        Authorization: `Bearer ${sb.key}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        id: 'main',
        payload: normalized,
        updated_at: updatedAt,
      }),
    })
    if (!res.ok) {
      const errText = await res.text()
      throw createError({
        statusCode: 502,
        statusMessage: `Supabase save failed (${res.status}): ${errText.slice(0, 180)}`,
      })
    }
  } else {
    await mkdir(resolve(process.cwd(), '.data'), { recursive: true })
    await writeFile(LOCAL_FILE_PATH, JSON.stringify(record, null, 2), 'utf8')
  }

  return {
    content: normalized,
    meta: {
      ...info,
      updatedAt,
      hasCustomOverride: true,
    },
  }
}

export async function resetPortfolioRecord(): Promise<{
  content: PortfolioBundle
  meta: PortfolioStorageMeta
}> {
  const info = getStorageProviderInfo()
  if (!info.persistent) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Database storage is not connected on Vercel yet.',
    })
  }

  if (info.provider === 'upstash-kv') {
    await kvCommand(['DEL', REDIS_KEY])
  } else if (info.provider === 'supabase') {
    const sb = getSupabaseConfig()!
    const res = await fetch(`${sb.url}/rest/v1/portfolio_config?id=eq.main`, {
      method: 'DELETE',
      headers: {
        apikey: sb.key,
        Authorization: `Bearer ${sb.key}`,
      },
    })
    if (!res.ok) {
      throw createError({ statusCode: 502, statusMessage: `Supabase reset failed (${res.status})` })
    }
  } else {
    await rm(LOCAL_FILE_PATH, { force: true })
  }

  return {
    content: createDefaultPortfolioBundle(),
    meta: {
      ...info,
      updatedAt: null,
      hasCustomOverride: false,
    },
  }
}
