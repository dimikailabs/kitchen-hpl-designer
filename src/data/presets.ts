import type { Combination, Finish, MaterialAssignment, MaterialPreset, TextureKind } from '../types'
import { HPL_COMPONENT_IDS, CARCASS_IDS } from './catalog'
import { TACO_PRESETS } from './tacoCatalog'

export const FINISH_PBR: Record<
  Finish,
  { roughness: number; metalness: number; clearcoat: number; clearcoatRoughness: number }
> = {
  matte: { roughness: 0.86, metalness: 0.02, clearcoat: 0.04, clearcoatRoughness: 0.7 },
  satin: { roughness: 0.48, metalness: 0.04, clearcoat: 0.28, clearcoatRoughness: 0.38 },
  glossy: { roughness: 0.14, metalness: 0.06, clearcoat: 0.92, clearcoatRoughness: 0.12 },
  woodgrain: { roughness: 0.52, metalness: 0.03, clearcoat: 0.18, clearcoatRoughness: 0.42 },
}

const OTHER_PRESETS: MaterialPreset[] = [
  { id: 'top-star-white', name: 'Granit Slab Star White (Porté)', code: 'Star White', category: 'countertop', color: '#ccced0', finish: 'glossy', texture: 'granite', textureUrl: './textures/star-white-granite.jpg', roughness: 0.22, metalness: 0.06, clearcoat: 0.72, defaultScale: 1.1, finishLabel: 'Natural granite slab · polished', sheet: 'Slab cut to size', thickness: '20 mm', edging: '—', pbrRoughness: 0.22, bumpScale: 0.006 },
  { id: 'top-daino', name: 'Daino Royale Sintered Stone', code: 'SS-DR-01', category: 'countertop', color: '#dcb892', finish: 'satin', texture: 'daino', roughness: 0.34, metalness: 0.04, clearcoat: 0.42, defaultScale: 1.15, finishLabel: 'Satin sintered stone', sheet: 'Cut to size', thickness: '12 mm', edging: '—' },
  { id: 'top-pietra', name: 'Pietra Grigio Sintered Stone', code: 'SS-PG-02', category: 'countertop', color: '#c5c8c6', finish: 'satin', texture: 'pietra', roughness: 0.32, metalness: 0.04, clearcoat: 0.46, defaultScale: 1.15, finishLabel: 'Satin sintered stone', sheet: 'Cut to size', thickness: '12 mm', edging: '—' },
  { id: 'top-carrara', name: 'Carrara Marble', code: 'CT-CR-02', category: 'countertop', color: '#eceae6', finish: 'glossy', texture: 'marble', roughness: 0.18, metalness: 0.05, clearcoat: 0.8, defaultScale: 1.2, finishLabel: 'Polished marble', sheet: 'Cut to size', thickness: '20 mm', edging: '—' },
  { id: 'top-black-granite', name: 'Black Granite', code: 'CT-BG-03', category: 'countertop', color: '#1c1d1f', finish: 'glossy', texture: 'granite', roughness: 0.2, metalness: 0.1, clearcoat: 0.75, defaultScale: 1.4, finishLabel: 'Polished granite', sheet: 'Cut to size', thickness: '20 mm', edging: '—' },
  { id: 'top-butcher', name: 'Wood Butcher Block', code: 'CT-BB-04', category: 'countertop', color: '#b88855', finish: 'satin', texture: 'butcher', roughness: 0.48, metalness: 0.02, clearcoat: 0.2, defaultScale: 1, finishLabel: 'Satin timber', sheet: 'Cut to size', thickness: '30 mm', edging: '—' },
  { id: 'splash-singres', name: 'Singres Mid Square Green Glossy', code: 'SG-MS-GR', category: 'backsplash', color: '#2c3d28', finish: 'glossy', texture: 'singres', roughness: 0.16, metalness: 0.04, clearcoat: 0.88, defaultScale: 1, finishLabel: 'Glossy mosaic', sheet: 'Tile sheet', thickness: '8 mm', edging: '—' },
  { id: 'splash-clay', name: 'Singres Clay Green Mid Square Matte', code: 'SG-MS-CL', category: 'backsplash', color: '#8b9478', finish: 'matte', texture: 'clay', roughness: 0.84, metalness: 0.02, clearcoat: 0.04, defaultScale: 1, finishLabel: 'Matte clay mosaic', sheet: 'Tile sheet', thickness: '8 mm', edging: '—' },
  { id: 'splash-bamboo', name: 'Singres Bamboo Barre', code: 'SG-BB-OL', category: 'backsplash', color: '#8fa35a', finish: 'glossy', texture: 'bamboo', roughness: 0.18, metalness: 0.04, clearcoat: 0.82, defaultScale: 1, finishLabel: 'Glossy bamboo barre', sheet: 'Tile sheet', thickness: '8 mm', edging: '—' },
  { id: 'splash-subway', name: 'White Subway Tile', code: 'TL-SW-01', category: 'backsplash', color: '#f4f2ee', finish: 'glossy', texture: 'subway', roughness: 0.2, metalness: 0.03, clearcoat: 0.7, defaultScale: 2, finishLabel: 'Glossy ceramic', sheet: 'Tile sheet', thickness: '8 mm', edging: '—' },
  { id: 'splash-terrazzo', name: 'Terrazzo', code: 'TL-TZ-02', category: 'backsplash', color: '#d8d2c8', finish: 'satin', texture: 'terrazzo', roughness: 0.4, metalness: 0.04, clearcoat: 0.3, defaultScale: 1.5, finishLabel: 'Satin terrazzo', sheet: 'Tile sheet', thickness: '10 mm', edging: '—' },
  { id: 'carcass-white', name: 'Melaminto White', code: 'MELAMINTO WHITE', category: 'carcass', color: '#f4f2ee', finish: 'satin', texture: 'micro', roughness: 0.55, metalness: 0.02, clearcoat: 0.12, defaultScale: 1, finishLabel: 'Interior laminate', sheet: '1220 × 2440 mm', thickness: '—', edging: '—' },
]

export const PRESETS: MaterialPreset[] = [...TACO_PRESETS, ...OTHER_PRESETS]

export const PRESET_BY_ID = Object.fromEntries(PRESETS.map((preset) => [preset.id, preset])) as Record<string, MaterialPreset>

export function assignmentFromPreset(preset: MaterialPreset): MaterialAssignment {
  return {
    presetId: preset.id,
    swatchId: null,
    label: preset.name,
    code: preset.code,
    color: preset.color,
    finish: preset.finish,
    texture: preset.texture,
    textureUrl: preset.textureUrl ?? null,
    textureScale: preset.defaultScale,
    textureRotation: 0,
    usePhotoTexture: Boolean(preset.textureUrl),
    suffix: preset.suffix,
    finishLabel: preset.finishLabel,
    sheet: preset.sheet,
    thickness: preset.thickness,
    edging: preset.edging,
    pbrRoughness: preset.pbrRoughness,
    bumpScale: preset.bumpScale,
  }
}

export function cloneAssignment(assignment: MaterialAssignment): MaterialAssignment {
  return { ...assignment }
}

function fill(ids: string[], assignment: MaterialAssignment, into: Record<string, MaterialAssignment>) {
  for (const id of ids) into[id] = cloneAssignment(assignment)
}

function isUpperExterior(id: string): boolean {
  return id.startsWith('upper-') || id.startsWith('overhead-') || id.startsWith('tall-oh-')
}

export function createDefaultCombination(name = 'Option A · Porté Original'): Combination {
  const walnut = assignmentFromPreset(PRESET_BY_ID['hpl-jungle-walnut'])
  const carcass = assignmentFromPreset(PRESET_BY_ID['carcass-white'])
  const counter = assignmentFromPreset(PRESET_BY_ID['top-star-white'])
  const splash = assignmentFromPreset(PRESET_BY_ID['splash-singres'])
  const assignments: Record<string, MaterialAssignment> = {}
  fill(HPL_COMPONENT_IDS, walnut, assignments)
  fill(CARCASS_IDS, carcass, assignments)
  assignments.countertop = counter
  assignments.backsplash = splash
  return { id: 'combo-porte', name, assignments }
}

export function createBurntOakCombination(): Combination {
  const combo = createDefaultCombination('Option B · Burnt Oak + Metro Grey')
  const metro = assignmentFromPreset(PRESET_BY_ID['hpl-metro-grey'])
  const oak = assignmentFromPreset(PRESET_BY_ID['hpl-burnt-oak'])
  const pietra = assignmentFromPreset(PRESET_BY_ID['top-pietra'])
  const terracotta = assignmentFromPreset(PRESET_BY_ID['carcass-ts226'])
  for (const id of HPL_COMPONENT_IDS) {
    combo.assignments[id] = isUpperExterior(id) ? cloneAssignment(metro) : cloneAssignment(oak)
  }
  fill(CARCASS_IDS, terracotta, combo.assignments)
  combo.assignments.countertop = pietra
  combo.assignments.backsplash = assignmentFromPreset(PRESET_BY_ID['splash-singres'])
  combo.id = 'combo-burnt-oak'
  return combo
}

export function createPlayfulCombination(): Combination {
  const combo = createBurntOakCombination()
  combo.id = 'combo-playful'
  combo.name = 'Option C · Bamboo Barre Accent'
  combo.assignments.backsplash = assignmentFromPreset(PRESET_BY_ID['splash-bamboo'])
  combo.assignments.countertop = assignmentFromPreset(PRESET_BY_ID['top-daino'])
  return combo
}

export function textureKindForFinish(finish: Finish, current: TextureKind): TextureKind {
  if (finish === 'woodgrain') return current === 'photo' ? 'photo' : current === 'photo-wood' ? 'photo-wood' : current === 'burnt-oak' ? 'burnt-oak' : 'wood'
  if (current === 'wood' || current === 'photo-wood' || current === 'burnt-oak') return 'micro'
  return current
}
