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
const LOCAL_DATA_DIR = resolve(process.cwd(), '.data')
const LOCAL_FILE_PATH = resolve(LOCAL_DATA_DIR, 'portfolio-cms.json')

export interface StorageDocumentTarget {
  redisKey: string
  supabaseId: string
  localFileName: string
}

const PORTFOLIO_TARGET: StorageDocumentTarget = {
  redisKey: REDIS_KEY,
  supabaseId: 'main',
  localFileName: 'portfolio-cms.json',
}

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

export async function readStorageJson<T = unknown>(
  target: StorageDocumentTarget,
): Promise<{ data: T | null; updatedAt: string | null }> {
  const info = getStorageProviderInfo()
  try {
    if (info.provider === 'upstash-kv') {
      const raw = await kvCommand<string | null>(['GET', target.redisKey])
      if (raw) {
        const parsed = JSON.parse(raw) as { updatedAt?: string } & Record<string, unknown>
        return {
          data: parsed as T,
          updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
        }
      }
    } else if (info.provider === 'supabase') {
      const sb = getSupabaseConfig()!
      const res = await fetch(
        `${sb.url}/rest/v1/portfolio_config?id=eq.${encodeURIComponent(target.supabaseId)}&select=payload,updated_at`,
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
            data: first.payload as T,
            updatedAt: first.updated_at ?? null,
          }
        }
      }
    } else if (info.provider === 'local-file') {
      const filePath = resolve(LOCAL_DATA_DIR, target.localFileName)
      const raw = await readFile(filePath, 'utf8')
      const parsed = JSON.parse(raw) as { updatedAt?: string } & Record<string, unknown>
      return {
        data: parsed as T,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
      }
    }
  } catch {
    // Missing or malformed record falls back cleanly
  }
  return { data: null, updatedAt: null }
}

export async function writeStorageJson(
  target: StorageDocumentTarget,
  payload: unknown,
): Promise<string> {
  const info = getStorageProviderInfo()
  if (!info.persistent) {
    throw createError({
      statusCode: 503,
      statusMessage:
        'Database storage is not connected on Vercel yet. Add Upstash Redis / Vercel KV or Supabase env vars in Vercel Project Settings -> Storage.',
    })
  }

  const updatedAt = new Date().toISOString()

  if (info.provider === 'upstash-kv') {
    await kvCommand(['SET', target.redisKey, JSON.stringify(payload)])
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
        id: target.supabaseId,
        payload,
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
    await mkdir(LOCAL_DATA_DIR, { recursive: true })
    const filePath = resolve(LOCAL_DATA_DIR, target.localFileName)
    await writeFile(filePath, JSON.stringify(payload, null, 2), 'utf8')
  }

  return updatedAt
}

export async function deleteStorageJson(target: StorageDocumentTarget): Promise<void> {
  const info = getStorageProviderInfo()
  if (!info.persistent) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Database storage is not connected on Vercel yet.',
    })
  }

  if (info.provider === 'upstash-kv') {
    await kvCommand(['DEL', target.redisKey])
  } else if (info.provider === 'supabase') {
    const sb = getSupabaseConfig()!
    const res = await fetch(
      `${sb.url}/rest/v1/portfolio_config?id=eq.${encodeURIComponent(target.supabaseId)}`,
      {
        method: 'DELETE',
        headers: {
          apikey: sb.key,
          Authorization: `Bearer ${sb.key}`,
        },
      },
    )
    if (!res.ok) {
      throw createError({ statusCode: 502, statusMessage: `Supabase delete failed (${res.status})` })
    }
  } else {
    const filePath = resolve(LOCAL_DATA_DIR, target.localFileName)
    await rm(filePath, { force: true })
  }
}

export async function readPortfolioRecord(): Promise<{
  content: PortfolioBundle
  meta: PortfolioStorageMeta
}> {
  const info = getStorageProviderInfo()
  const { data, updatedAt } = await readStorageJson<Partial<StoredRecord>>(PORTFOLIO_TARGET)
  if (data) {
    return {
      content: normalizePortfolioBundle((data as Partial<StoredRecord>).bundle ?? data),
      meta: {
        ...info,
        updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : updatedAt,
        hasCustomOverride: true,
      },
    }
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
  const normalized = normalizePortfolioBundle(payload)
  const updatedAt = new Date().toISOString()
  const record: StoredRecord = { bundle: normalized, updatedAt }
  await writeStorageJson(PORTFOLIO_TARGET, record)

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
  await deleteStorageJson(PORTFOLIO_TARGET)

  return {
    content: createDefaultPortfolioBundle(),
    meta: {
      ...info,
      updatedAt: null,
      hasCustomOverride: false,
    },
  }
}
