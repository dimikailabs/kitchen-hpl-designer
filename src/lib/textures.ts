import {
  CanvasTexture,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  LinearMipmapLinearFilter,
} from 'three'
import type { MaterialAssignment, TextureKind } from '../types'

const textureCache = new Map<string, Texture>()
const imageLoader = new TextureLoader()

function hashNoise(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453
  return n - Math.floor(n)
}

function makeCanvas(size = 512): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unsupported')
  return { canvas, ctx }
}

function canvasTexture(canvas: HTMLCanvasElement): CanvasTexture {
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}

function paintSolid(color: string): CanvasTexture {
  const { canvas, ctx } = makeCanvas(256)
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 256, 256)
  const image = ctx.getImageData(0, 0, 256, 256)
  for (let i = 0; i < image.data.length; i += 4) {
    const n = (hashNoise(i, i * 0.13, 2) - 0.5) * 10
    image.data[i] = Math.max(0, Math.min(255, image.data[i] + n))
    image.data[i + 1] = Math.max(0, Math.min(255, image.data[i + 1] + n))
    image.data[i + 2] = Math.max(0, Math.min(255, image.data[i + 2] + n))
  }
  ctx.putImageData(image, 0, 0)
  return canvasTexture(canvas)
}

function paintWood(base: string, seed: number): CanvasTexture {
  const { canvas, ctx } = makeCanvas(512)
  ctx.fillStyle = base
  ctx.fillRect(0, 0, 512, 512)
  for (let x = 0; x < 512; x += 1) {
    const wave = Math.sin(x * 0.035 + seed) * 10 + Math.sin(x * 0.11 + seed * 2) * 4
    const shade = 18 * Math.sin(x * 0.02 + seed) + (hashNoise(x, 4, seed) - 0.5) * 16
    ctx.fillStyle = `rgba(40, 24, 12, ${0.05 + Math.abs(shade) / 180})`
    ctx.fillRect(x + wave * 0.15, 0, 1.2, 512)
  }
  for (let i = 0; i < 18; i += 1) {
    const x = hashNoise(i, 9, seed) * 512
    ctx.strokeStyle = `rgba(60, 36, 18, ${0.08 + hashNoise(i, 3, seed) * 0.12})`
    ctx.lineWidth = 1 + hashNoise(i, 5, seed) * 2
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.bezierCurveTo(x + 12, 160, x - 10, 340, x + 6, 512)
    ctx.stroke()
  }
  return canvasTexture(canvas)
}

function paintGranite(base: string, dark: boolean): CanvasTexture {
  const { canvas, ctx } = makeCanvas(512)
  ctx.fillStyle = base
  ctx.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 4200; i += 1) {
    const x = hashNoise(i, 1, 3) * 512
    const y = hashNoise(i, 2, 4) * 512
    const tone = hashNoise(i, 3, 5)
    ctx.fillStyle = dark
      ? `rgba(${40 + tone * 80}, ${40 + tone * 70}, ${42 + tone * 70}, ${0.25 + tone * 0.4})`
      : `rgba(${90 + tone * 80}, ${90 + tone * 80}, ${88 + tone * 70}, ${0.18 + tone * 0.35})`
    ctx.fillRect(x, y, 1 + tone * 2, 1 + tone * 2)
  }
  return canvasTexture(canvas)
}

function paintMarble(): CanvasTexture {
  const { canvas, ctx } = makeCanvas(512)
  ctx.fillStyle = '#eceae6'
  ctx.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 14; i += 1) {
    ctx.strokeStyle = `rgba(150, 148, 146, ${0.18 + hashNoise(i, 1, 8) * 0.25})`
    ctx.lineWidth = 1 + hashNoise(i, 2, 8) * 2.5
    ctx.beginPath()
    let x = hashNoise(i, 3, 8) * 512
    ctx.moveTo(x, 0)
    for (let y = 0; y <= 512; y += 16) {
      x += (hashNoise(i, y, 8) - 0.5) * 28
      ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  return canvasTexture(canvas)
}

function paintButcher(): CanvasTexture {
  const { canvas, ctx } = makeCanvas(512)
  const plank = 64
  for (let i = 0; i < 8; i += 1) {
    const tone = 150 + hashNoise(i, 1, 11) * 40
    ctx.fillStyle = `rgb(${tone + 20}, ${tone - 20}, ${tone - 60})`
    ctx.fillRect(i * plank, 0, plank, 512)
    ctx.fillStyle = 'rgba(70, 40, 18, 0.28)'
    ctx.fillRect(i * plank, 0, 2, 512)
    for (let y = 0; y < 512; y += 3) {
      ctx.fillStyle = `rgba(80, 46, 20, ${0.04 + hashNoise(i, y, 11) * 0.08})`
      ctx.fillRect(i * plank, y, plank, 1)
    }
  }
  return canvasTexture(canvas)
}

function paintSingres(): CanvasTexture {
  const { canvas, ctx } = makeCanvas(1024)
  ctx.fillStyle = '#c9cfc4'
  ctx.fillRect(0, 0, 1024, 1024)
  const cells = 16
  const grout = 7
  const size = 1024 / cells
  for (let y = 0; y < cells; y += 1) {
    for (let x = 0; x < cells; x += 1) {
      const n = hashNoise(x, y, 21)
      const shade = hashNoise(x + 3, y + 5, 8)
      const r = 16 + n * 10 + shade * 6
      const g = 34 + n * 16 + shade * 8
      const b = 20 + n * 8
      const x0 = x * size + grout
      const y0 = y * size + grout
      const tile = size - grout * 2
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`
      ctx.fillRect(x0, y0, tile, tile)
      const glaze = ctx.createLinearGradient(x0, y0, x0 + tile, y0 + tile)
      glaze.addColorStop(0, 'rgba(255,255,255,0.22)')
      glaze.addColorStop(0.35, 'rgba(255,255,255,0.04)')
      glaze.addColorStop(1, 'rgba(0,0,0,0.16)')
      ctx.fillStyle = glaze
      ctx.fillRect(x0, y0, tile, tile)
      for (let i = 0; i < 8; i += 1) {
        ctx.fillStyle = `rgba(12, 22, 14, ${0.05 + hashNoise(i, x * 10 + y, 21) * 0.08})`
        ctx.fillRect(x0 + hashNoise(i, y, 4) * tile, y0 + hashNoise(i, x, 5) * tile, 2, 2)
      }
    }
  }
  return canvasTexture(canvas)
}

function paintClay(): CanvasTexture {
  const { canvas, ctx } = makeCanvas(1024)
  ctx.fillStyle = '#b7b09f'
  ctx.fillRect(0, 0, 1024, 1024)
  const cells = 8
  const grout = 8
  const size = 1024 / cells
  const shades = ['#2f3826', '#27301f', '#36402a', '#222a1c', '#333c28', '#2a3322', '#3a442c']
  for (let y = 0; y < cells; y += 1) {
    for (let x = 0; x < cells; x += 1) {
      const x0 = x * size + grout
      const y0 = y * size + grout
      const tile = size - grout * 2
      ctx.fillStyle = shades[Math.floor(hashNoise(x, y, 33) * shades.length)]
      ctx.fillRect(x0, y0, tile, tile)
      for (let i = 0; i < 90; i += 1) {
        const speck = hashNoise(i, x * 17 + y, 33)
        ctx.fillStyle = speck > 0.55 ? `rgba(70, 78, 58, ${0.05 + speck * 0.08})` : `rgba(230, 228, 214, ${0.04 + speck * 0.06})`
        ctx.fillRect(x0 + hashNoise(i, y, 4) * tile, y0 + hashNoise(i, x, 5) * tile, 2 + speck * 3, 2)
      }
      ctx.strokeStyle = 'rgba(60, 66, 50, 0.12)'
      ctx.strokeRect(x0 + 1, y0 + 1, tile - 2, tile - 2)
    }
  }
  return canvasTexture(canvas)
}

function paintBamboo(): CanvasTexture {
  const { canvas, ctx } = makeCanvas(1024)
  ctx.fillStyle = '#d7dccb'
  ctx.fillRect(0, 0, 1024, 1024)
  const cols = 28
  const w = 1024 / cols
  for (let x = 0; x < cols; x += 1) {
    const n = hashNoise(x, 2, 71)
    const olive = 72 + n * 28
    ctx.fillStyle = `rgb(${52 + n * 18}, ${olive}, ${34 + n * 10})`
    ctx.fillRect(x * w + 2, 0, w - 4, 1024)
    const sheen = ctx.createLinearGradient(x * w, 0, x * w + w, 0)
    sheen.addColorStop(0, 'rgba(255,255,255,0.18)')
    sheen.addColorStop(0.45, 'rgba(255,255,255,0.02)')
    sheen.addColorStop(1, 'rgba(20, 30, 12, 0.18)')
    ctx.fillStyle = sheen
    ctx.fillRect(x * w + 2, 0, w - 4, 1024)
    for (let node = 0; node < 7; node += 1) {
      const y = 40 + node * 140 + hashNoise(x, node, 71) * 28
      ctx.fillStyle = 'rgba(40, 52, 24, 0.28)'
      ctx.fillRect(x * w + 2, y, w - 4, 5)
      ctx.fillStyle = 'rgba(230, 236, 210, 0.16)'
      ctx.fillRect(x * w + 3, y + 5, w - 6, 2)
    }
  }
  return canvasTexture(canvas)
}

function paintMicro(color: string): CanvasTexture {
  const { canvas, ctx } = makeCanvas(256)
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 1800; i += 1) {
    const n = hashNoise(i, 3, 12)
    ctx.fillStyle = `rgba(255,255,255,${0.015 + n * 0.03})`
    ctx.fillRect(hashNoise(i, 1, 12) * 256, hashNoise(i, 2, 12) * 256, 1, 1)
  }
  return canvasTexture(canvas)
}

function paintConcrete(color: string): CanvasTexture {
  const { canvas, ctx } = makeCanvas(512)
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 2400; i += 1) {
    const n = hashNoise(i, 7, 19)
    const tone = 150 + n * 50
    ctx.fillStyle = `rgba(${tone}, ${tone}, ${tone - 4}, ${0.04 + n * 0.08})`
    ctx.beginPath()
    ctx.arc(hashNoise(i, 1, 19) * 512, hashNoise(i, 2, 19) * 512, 1 + n * 4, 0, Math.PI * 2)
    ctx.fill()
  }
  return canvasTexture(canvas)
}

function paintDaino(): CanvasTexture {
  const { canvas, ctx } = makeCanvas(512)
  ctx.fillStyle = '#dcb892'
  ctx.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 16; i += 1) {
    ctx.strokeStyle = `rgba(176, 146, 112, ${0.16 + hashNoise(i, 2, 81) * 0.22})`
    ctx.lineWidth = 1 + hashNoise(i, 3, 81) * 2
    ctx.beginPath()
    let x = hashNoise(i, 4, 81) * 512
    ctx.moveTo(x, 0)
    for (let y = 0; y <= 512; y += 18) {
      x += (hashNoise(i, y, 81) - 0.5) * 22
      ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  return canvasTexture(canvas)
}

function paintPietra(): CanvasTexture {
  const { canvas, ctx } = makeCanvas(512)
  ctx.fillStyle = '#c5c8c6'
  ctx.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 18; i += 1) {
    ctx.strokeStyle = `rgba(120, 124, 128, ${0.14 + hashNoise(i, 1, 91) * 0.24})`
    ctx.lineWidth = 0.8 + hashNoise(i, 2, 91) * 1.8
    ctx.beginPath()
    let x = hashNoise(i, 3, 91) * 512
    ctx.moveTo(0, x)
    for (let px = 0; px <= 512; px += 16) {
      x += (hashNoise(i, px, 91) - 0.5) * 18
      ctx.lineTo(px, x)
    }
    ctx.stroke()
  }
  return canvasTexture(canvas)
}

function paintBurntOak(): CanvasTexture {
  const { canvas, ctx } = makeCanvas(512)
  ctx.fillStyle = '#8a5c42'
  ctx.fillRect(0, 0, 512, 512)
  for (let x = 0; x < 512; x += 1) {
    const wave = Math.sin(x * 0.04) * 8
    const shade = (hashNoise(x, 2, 17) - 0.5) * 28
    ctx.fillStyle = `rgba(${48 + shade}, ${30 + shade * 0.6}, ${20}, 0.18)`
    ctx.fillRect(x + wave * 0.1, 0, 1.4, 512)
  }
  for (let i = 0; i < 22; i += 1) {
    const x = hashNoise(i, 8, 17) * 512
    ctx.strokeStyle = `rgba(42, 24, 16, ${0.12 + hashNoise(i, 4, 17) * 0.14})`
    ctx.lineWidth = 1 + hashNoise(i, 6, 17) * 2
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.bezierCurveTo(x + 10, 170, x - 8, 340, x + 4, 512)
    ctx.stroke()
  }
  return canvasTexture(canvas)
}

function paintSubway(): CanvasTexture {
  const { canvas, ctx } = makeCanvas(512)
  ctx.fillStyle = '#cfcbc4'
  ctx.fillRect(0, 0, 512, 512)
  const w = 128
  const h = 64
  for (let row = 0; row < 8; row += 1) {
    const offset = row % 2 === 0 ? 0 : w / 2
    for (let col = -1; col < 5; col += 1) {
      ctx.fillStyle = '#f6f4f0'
      ctx.fillRect(col * w + offset + 3, row * h + 3, w - 6, h - 6)
    }
  }
  return canvasTexture(canvas)
}

function paintTerrazzo(): CanvasTexture {
  const { canvas, ctx } = makeCanvas(512)
  ctx.fillStyle = '#ddd6cc'
  ctx.fillRect(0, 0, 512, 512)
  const chips = ['#c47a62', '#7d8b78', '#d9c27a', '#8aa0b0', '#efeae2', '#6d675f']
  for (let i = 0; i < 180; i += 1) {
    ctx.fillStyle = chips[i % chips.length]
    ctx.beginPath()
    ctx.ellipse(
      hashNoise(i, 1, 44) * 512,
      hashNoise(i, 2, 44) * 512,
      4 + hashNoise(i, 3, 44) * 10,
      3 + hashNoise(i, 4, 44) * 8,
      hashNoise(i, 5, 44) * Math.PI,
      0,
      Math.PI * 2,
    )
    ctx.fill()
  }
  return canvasTexture(canvas)
}

function paintFloor(): CanvasTexture {
  const { canvas, ctx } = makeCanvas(512)
  ctx.fillStyle = '#8d9094'
  ctx.fillRect(0, 0, 512, 512)
  const tile = 128
  for (let y = 0; y < 4; y += 1) {
    for (let x = 0; x < 4; x += 1) {
      const n = hashNoise(x, y, 60)
      ctx.fillStyle = `rgb(${120 + n * 18}, ${124 + n * 16}, ${128 + n * 14})`
      ctx.fillRect(x * tile + 2, y * tile + 2, tile - 4, tile - 4)
      ctx.strokeStyle = 'rgba(255,255,255,0.08)'
      ctx.beginPath()
      ctx.moveTo(x * tile + 10, y * tile + 30 + n * 20)
      ctx.lineTo(x * tile + 110, y * tile + 80)
      ctx.stroke()
    }
  }
  return canvasTexture(canvas)
}

function procedural(kind: TextureKind, color: string): Texture {
  switch (kind) {
    case 'wood':
    case 'photo-wood':
      return paintWood(color, color.length + 3)
    case 'granite':
      return paintGranite(color, color.startsWith('#1') || color.startsWith('#2'))
    case 'marble':
      return paintMarble()
    case 'butcher':
      return paintButcher()
    case 'singres':
      return paintSingres()
    case 'clay':
      return paintClay()
    case 'bamboo':
      return paintBamboo()
    case 'daino':
      return paintDaino()
    case 'pietra':
      return paintPietra()
    case 'burnt-oak':
      return paintBurntOak()
    case 'micro':
      return paintMicro(color)
    case 'concrete':
      return paintConcrete(color)
    case 'subway':
      return paintSubway()
    case 'terrazzo':
      return paintTerrazzo()
    case 'photo':
    case 'solid':
    default:
      return paintSolid(color)
  }
}

function configure(texture: Texture, assignment: MaterialAssignment, color = true): Texture {
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.colorSpace = color ? SRGBColorSpace : NoColorSpace
  texture.anisotropy = 8
  texture.minFilter = LinearMipmapLinearFilter
  const scale = Math.max(0.25, assignment.textureScale)
  texture.repeat.set(scale, scale)
  texture.rotation = (assignment.textureRotation * Math.PI) / 180
  texture.center.set(0.5, 0.5)
  texture.needsUpdate = true
  return texture
}

function dataTexture(canvas: HTMLCanvasElement, assignment: MaterialAssignment): CanvasTexture {
  const texture = new CanvasTexture(canvas)
  return configure(texture, assignment, false) as CanvasTexture
}

function reliefFrom(source: Texture, assignment: MaterialAssignment, glossy: boolean): { bump: Texture; roughness: Texture } | null {
  const image = source.image as (HTMLCanvasElement | HTMLImageElement) | undefined
  const ready = Boolean(image && 'width' in image && image.width > 0 && (!(image instanceof HTMLImageElement) || image.complete))
  if (!ready) return null
  const { ctx } = makeCanvas(256)
  if (image) {
    ctx.drawImage(image, 0, 0, 256, 256)
  } else {
    ctx.fillStyle = '#888'
    ctx.fillRect(0, 0, 256, 256)
  }
  const pixels = ctx.getImageData(0, 0, 256, 256)
  const bump = ctx.createImageData(256, 256)
  const rough = ctx.createImageData(256, 256)
  for (let i = 0; i < pixels.data.length; i += 4) {
    const lum = (pixels.data[i] + pixels.data[i + 1] + pixels.data[i + 2]) / 3
    const grout = lum > 170
    const height = grout ? 40 : 150 + (lum % 40)
    bump.data[i] = height
    bump.data[i + 1] = height
    bump.data[i + 2] = height
    bump.data[i + 3] = 255
    const roughness = glossy ? (grout ? 210 : 36) : grout ? 230 : 190
    rough.data[i] = roughness
    rough.data[i + 1] = roughness
    rough.data[i + 2] = roughness
    rough.data[i + 3] = 255
  }
  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = 256
  bumpCanvas.height = 256
  const bumpCtx = bumpCanvas.getContext('2d')
  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = 256
  roughCanvas.height = 256
  const roughCtx = roughCanvas.getContext('2d')
  if (bumpCtx) bumpCtx.putImageData(bump, 0, 0)
  if (roughCtx) roughCtx.putImageData(rough, 0, 0)
  return { bump: dataTexture(bumpCanvas, assignment), roughness: dataTexture(roughCanvas, assignment) }
}

export function getFloorTexture(): Texture {
  const key = 'floor'
  const cached = textureCache.get(key)
  if (cached) return cached
  const texture = paintFloor()
  texture.repeat.set(8, 6)
  textureCache.set(key, texture)
  return texture
}

export type AssignmentMaps = {
  map: Texture | null
  bumpMap: Texture | null
  roughnessMap: Texture | null
}

const mapCache = new Map<string, AssignmentMaps>()
const photoTextureCache = new Map<string, Texture>()
const photoRetries = new Map<string, number>()

// The first request for a texture can be aborted while the page settles; a failed
// load used to leave that material flat forever, so retry a few times.
function loadPhotoTexture(url: string): Texture {
  const cached = photoTextureCache.get(url)
  if (cached) return cached
  const base = imageLoader.load(
    url,
    () => {
      notifyTextureReady()
    },
    undefined,
    () => {
      photoTextureCache.delete(url)
      const tries = (photoRetries.get(url) ?? 0) + 1
      photoRetries.set(url, tries)
      if (tries <= 4) {
        window.setTimeout(() => {
          loadPhotoTexture(url)
        }, 250 * tries)
      }
    },
  )
  photoTextureCache.set(url, base)
  return base
}

export function getAssignmentTexture(assignment: MaterialAssignment): Texture | null {
  return getAssignmentMaps(assignment).map
}

export function getAssignmentMaps(assignment: MaterialAssignment): AssignmentMaps {
  const key = [
    assignment.texture,
    assignment.textureUrl ?? '',
    assignment.color,
    assignment.finish,
    assignment.usePhotoTexture ? 'photo' : 'gen',
    assignment.textureScale.toFixed(2),
    assignment.textureRotation.toFixed(1),
  ].join('|')
  const cached = mapCache.get(key)
  if (cached) return cached

  let map: Texture | null = null
  if (assignment.usePhotoTexture && assignment.textureUrl) {
    const url = assignment.textureUrl
    // Keep one loaded texture per URL. Re-loading on every call (and clearing the
    // cache when a load finished) made materials keep getting fresh, still-empty textures.
    const base = loadPhotoTexture(url)
    map = base.clone()
    configure(map, assignment)
    map.wrapS = RepeatWrapping
    map.wrapT = RepeatWrapping
  } else if (assignment.texture !== 'solid' || assignment.finish === 'woodgrain' || assignment.finish === 'matte') {
    const kind = assignment.texture === 'photo' || assignment.texture === 'solid' ? 'micro' : assignment.texture
    map = procedural(kind, assignment.color)
    configure(map, assignment)
  }

  const tile = assignment.texture === 'singres' || assignment.texture === 'clay' || assignment.texture === 'bamboo' || assignment.texture === 'subway'
  const glossyRelief = assignment.finish === 'glossy' || (tile && assignment.finish !== 'matte')
  const relief = map ? reliefFrom(map, assignment, glossyRelief) : { bump: null, roughness: null }
  const maps: AssignmentMaps = {
    map: assignment.texture === 'micro' || assignment.texture === 'solid' ? null : map,
    bumpMap: relief?.bump ?? null,
    roughnessMap: relief?.roughness ?? null,
  }
  // Only cache once the photo has decoded, otherwise bump/roughness would stay flat.
  if (!assignment.usePhotoTexture || relief !== null || !map) mapCache.set(key, maps)
  return maps
}

const readyListeners = new Set<() => void>()

export function onTextureReady(listener: () => void): void {
  readyListeners.add(listener)
}

function notifyTextureReady(): void {
  mapCache.clear()
  for (const listener of readyListeners) listener()
}
