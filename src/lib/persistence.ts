import type { PersistShape } from '../types'

const KEY = 'porte-kitchen-hpl-v7'

export type PersistResult = { ok: true } | { ok: false; reason: string }

export function loadPersisted(): PersistShape | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    return JSON.parse(raw) as PersistShape
  } catch {
    return null
  }
}

function tryWrite(payload: PersistShape): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(payload))
    return true
  } catch {
    return false
  }
}

export function savePersisted(payload: PersistShape): PersistResult {
  if (tryWrite(payload)) return { ok: true }

  const trimmed: PersistShape = {
    ...payload,
    swatches: payload.swatches.slice(0, Math.max(1, Math.floor(payload.swatches.length / 2))),
    saved: payload.saved.slice(0, 8),
  }
  if (tryWrite(trimmed)) {
    return { ok: false, reason: 'Storage was nearly full, so older swatches were trimmed.' }
  }

  const minimal: PersistShape = {
    ...payload,
    swatches: [],
    saved: payload.saved.slice(0, 3),
  }
  if (tryWrite(minimal)) {
    return { ok: false, reason: 'Storage quota was exceeded. Uploaded photos were not kept.' }
  }
  return { ok: false, reason: 'Could not save to localStorage.' }
}
