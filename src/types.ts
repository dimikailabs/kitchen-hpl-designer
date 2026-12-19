export type Finish = 'matte' | 'satin' | 'glossy' | 'woodgrain'

export type LightingPreset = 'daylight' | 'warm' | 'studio'

export type CameraPreset = 'front' | 'isometric' | 'side' | 'top' | 'reset'

export type TextureKind =
  | 'solid'
  | 'wood'
  | 'photo-wood'
  | 'granite'
  | 'marble'
  | 'butcher'
  | 'singres'
  | 'clay'
  | 'bamboo'
  | 'subway'
  | 'terrazzo'
  | 'daino'
  | 'pietra'
  | 'burnt-oak'
  | 'micro'
  | 'concrete'
  | 'photo'

export type MaterialPreset = {
  id: string
  name: string
  code: string
  category: 'hpl-solid' | 'hpl-wood' | 'countertop' | 'backsplash' | 'carcass'
  color: string
  finish: Finish
  texture: TextureKind
  textureUrl?: string
  roughness: number
  metalness: number
  clearcoat: number
  defaultScale: number
  suffix?: string
  finishLabel?: string
  sheet?: string
  thickness?: string
  edging?: string
  custom?: boolean
  /** Shortlist badge, e.g. "Pilihan Utama" */
  badge?: string
  /** Optional per-material roughness override */
  pbrRoughness?: number
  /** Optional per-material bump strength override */
  bumpScale?: number
}

export type MaterialAssignment = {
  presetId: string | null
  swatchId: string | null
  label: string
  code: string
  color: string
  finish: Finish
  texture: TextureKind
  textureUrl: string | null
  textureScale: number
  textureRotation: number
  usePhotoTexture: boolean
  suffix?: string
  finishLabel?: string
  sheet?: string
  thickness?: string
  edging?: string
  pbrRoughness?: number
  bumpScale?: number
}

export type UploadedSwatch = {
  id: string
  name: string
  dataUrl: string
  dominant: string
  matchId: string
  matchName: string
  createdAt: number
}

export type ComponentId = string

export type ComponentGroupId =
  | 'all-lower-doors'
  | 'all-upper-doors'
  | 'all-overhead-doors'
  | 'top-table'
  | 'backsplash'
  | 'tall-cabinet'
  | 'carcass'
  | 'upper-hpl'
  | 'lower-tall-hpl'

export type ApplyTarget = 'selected' | ComponentGroupId

export type KitchenComponent = {
  id: ComponentId
  name: string
  group: string
  hpl: boolean
  focus: [number, number, number]
  focusDistance: number
}

export type Combination = {
  id: string
  name: string
  assignments: Record<ComponentId, MaterialAssignment>
}

export type SavedCombination = {
  id: string
  name: string
  savedAt: number
  combination: Combination
}

export type CompareMode = 0 | 2 | 3

export type PersistShape = {
  swatches: UploadedSwatch[]
  saved: SavedCombination[]
  slots: Combination[]
  customPresets?: MaterialPreset[]
  lighting: LightingPreset
  ledOn: boolean
  roomOn: boolean
  labelsOn: boolean
}
