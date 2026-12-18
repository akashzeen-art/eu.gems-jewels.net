/**
 * Fast local static JSON loader for Vercel / Node.
 * Prefers filesystem (no network), falls back to same-origin /data fetch.
 */

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

function safeSlug(slug = '') {
  return String(slug || '').replace(/^\//, '').replace(/[\\/]+/g, '__')
}

function parseJsonOrThrow(raw, label = 'JSON') {
  const text = String(raw || '').trim()
  if (!text || text.startsWith('<')) {
    const err = new Error(`${label} not found`)
    err.status = 404
    throw err
  }
  try {
    return JSON.parse(text)
  } catch {
    const err = new Error(`${label} not found`)
    err.status = 404
    throw err
  }
}

async function readFsJson(relFromPublic) {
  const candidates = [
    join(process.cwd(), 'public', relFromPublic),
    join(process.cwd(), 'dist', relFromPublic),
    join(process.cwd(), relFromPublic),
  ]
  let lastErr
  for (const path of candidates) {
    try {
      const raw = await readFile(path, 'utf8')
      return parseJsonOrThrow(raw, path)
    } catch (err) {
      lastErr = err
    }
  }
  throw lastErr || new Error('File not found')
}

async function readHttpJson(req, relFromPublic) {
  const proto = req.headers['x-forwarded-proto'] || 'https'
  const host = req.headers.host
  const url = `${proto}://${host}/${relFromPublic.replace(/^\/+/, '')}`
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  const text = await res.text()
  if (!res.ok || text.trim().startsWith('<')) {
    const err = new Error(`HTTP ${res.status || 404}`)
    err.status = res.status || 404
    throw err
  }
  return parseJsonOrThrow(text, url)
}

/** Load a public/data JSON file without remote admin calls. */
export async function loadPublicJson(req, relFromPublic) {
  try {
    return await readFsJson(relFromPublic)
  } catch {
    return readHttpJson(req, relFromPublic)
  }
}

export async function loadPageShard(req, slug) {
  const file = `data/pages/${safeSlug(slug)}.json`
  return loadPublicJson(req, file)
}

export async function loadProductDetail(req, slug) {
  const file = `data/product-details/${safeSlug(slug)}.json`
  return loadPublicJson(req, file)
}

export { safeSlug }
