import { MeshPhysicalMaterial, type Texture } from 'three'
import { FINISH_PBR } from '../data/presets'
import { getAssignmentMaps, onTextureReady } from '../lib/textures'
import type { MaterialAssignment } from '../types'

const materialCache = new Map<string, MeshPhysicalMaterial>()
onTextureReady(() => materialCache.clear())

function keyFor(assignment: MaterialAssignment, selected: boolean): string {
  return [
    assignment.color,
    assignment.finish,
    assignment.texture,
    assignment.textureUrl ?? '',
    assignment.usePhotoTexture ? '1' : '0',
    assignment.textureScale.toFixed(2),
    assignment.textureRotation.toFixed(1),
    String(assignment.pbrRoughness ?? ''),
    String(assignment.bumpScale ?? ''),
    selected ? 'sel' : 'n',
  ].join('|')
}

export function materialFor(assignment: MaterialAssignment | undefined, selected: boolean, fallback = '#8a684c'): MeshPhysicalMaterial {
  const resolved: MaterialAssignment = assignment ?? {
    presetId: null,
    swatchId: null,
    label: 'Default',
    code: '',
    color: fallback,
    finish: 'satin',
    texture: 'solid',
    textureUrl: null,
    textureScale: 1,
    textureRotation: 0,
    usePhotoTexture: false,
  }
  const key = keyFor(resolved, selected)
  const cached = materialCache.get(key)
  if (cached) return cached

  const pbr = FINISH_PBR[resolved.finish]
  const maps = getAssignmentMaps(resolved)
  const map: Texture | null = maps.map
  const glossy = resolved.finish === 'glossy'
  const material = new MeshPhysicalMaterial({
    color: map ? '#ffffff' : resolved.color,
    roughness: resolved.pbrRoughness ?? pbr.roughness,
    metalness: pbr.metalness,
    clearcoat: glossy ? Math.max(pbr.clearcoat, 0.7) : pbr.clearcoat,
    clearcoatRoughness: pbr.clearcoatRoughness,
    bumpScale: resolved.bumpScale ?? (resolved.texture === 'clay' ? 0.02 : resolved.texture === 'singres' || resolved.texture === 'bamboo' ? 0.03 : resolved.finish === 'woodgrain' ? 0.014 : 0.008),
    envMapIntensity: glossy ? 1.15 : resolved.finish === 'woodgrain' ? 0.7 : 0.45,
    emissive: selected ? '#c4a574' : '#000000',
    emissiveIntensity: selected ? 0.12 : 0,
  })
  if (map) material.map = map
  if (maps.bumpMap) material.bumpMap = maps.bumpMap
  if (maps.roughnessMap) material.roughnessMap = maps.roughnessMap
  materialCache.set(key, material)
  return material
}

export function fixtureMaterial(kind: 'black' | 'fridge' | 'chrome' | 'steel' | 'white' | 'glass' | 'pink' | 'led', selected = false): MeshPhysicalMaterial {
  const key = `fixture|${kind}|${selected ? 1 : 0}`
  const cached = materialCache.get(key)
  if (cached) return cached
  const material = new MeshPhysicalMaterial({
    color:
      kind === 'black' ? '#2c3036'
        : kind === 'fridge' ? '#6d737c'
        : kind === 'chrome' ? '#e4e8ec'
          : kind === 'steel' ? '#c5ccd3'
            : kind === 'white' ? '#f2f1ee'
              : kind === 'glass' ? '#1a1c1e'
                : kind === 'pink' ? '#e23b8a'
                  : '#ffe2a8',
    roughness: kind === 'chrome' || kind === 'steel' ? 0.12 : kind === 'glass' ? 0.06 : kind === 'pink' ? 0.42 : kind === 'fridge' ? 0.28 : 0.48,
    metalness: kind === 'chrome' || kind === 'steel' ? 0.96 : kind === 'black' || kind === 'fridge' ? 0.42 : 0.05,
    clearcoat: kind === 'glass' || kind === 'black' || kind === 'fridge' ? 0.7 : 0.18,
    envMapIntensity: kind === 'chrome' || kind === 'steel' || kind === 'black' || kind === 'fridge' ? 1.2 : 0.6,
    emissive: kind === 'led' ? '#ffd59a' : selected ? '#c4a574' : '#000000',
    emissiveIntensity: kind === 'led' ? 1.8 : selected ? 0.12 : 0,
  })
  materialCache.set(key, material)
  return material
}
