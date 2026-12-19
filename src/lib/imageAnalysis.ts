import { closestPreset, rgbToHex } from './color'
import { allPresets } from './catalogIndex'
import type { UploadedSwatch } from '../types'

function matchable() {
  return allPresets().filter((preset) => preset.category !== 'carcass')
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Could not read image'))
    image.src = src
  })
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.readAsDataURL(file)
  })
}

export async function compressDataUrl(dataUrl: string, maxSize = 640, quality = 0.72): Promise<string> {
  const image = await loadImage(dataUrl)
  const scale = Math.min(1, maxSize / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))
  const ctx = canvas.getContext('2d')
  if (!ctx) return dataUrl
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', quality)
}

export async function analyzeSwatch(file: File): Promise<UploadedSwatch> {
  const raw = await readFileAsDataUrl(file)
  const dataUrl = await compressDataUrl(raw)
  const image = await loadImage(dataUrl)
  const canvas = document.createElement('canvas')
  const size = 64
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unsupported')
  ctx.drawImage(image, 0, 0, size, size)
  const pixels = ctx.getImageData(0, 0, size, size).data

  const buckets = new Map<string, { count: number; r: number; g: number; b: number }>()
  for (let i = 0; i < pixels.length; i += 4) {
    const alpha = pixels[i + 3]
    if (alpha < 200) continue
    const r = pixels[i]
    const g = pixels[i + 1]
    const b = pixels[i + 2]
    const key = `${r >> 4}-${g >> 4}-${b >> 4}`
    const bucket = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 }
    bucket.count += 1
    bucket.r += r
    bucket.g += g
    bucket.b += b
    buckets.set(key, bucket)
  }

  let best = { count: 0, r: 180, g: 180, b: 180 }
  for (const bucket of buckets.values()) {
    if (bucket.count > best.count) best = bucket
  }
  const dominant = rgbToHex(best.r / best.count, best.g / best.count, best.b / best.count)
  const match = closestPreset(dominant, matchable())

  return {
    id: `swatch-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: file.name.replace(/\.[^.]+$/, ''),
    dataUrl,
    dominant,
    matchId: match.id,
    matchName: match.name,
    createdAt: Date.now(),
  }
}

export function isSupportedImage(file: File): boolean {
  return ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
}
