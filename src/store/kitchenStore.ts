import { create } from 'zustand'
import { COMPONENT_BY_ID, GROUP_BY_ID } from '../data/catalog'
import {
  assignmentFromPreset,
  cloneAssignment,
  createBurntOakCombination,
  createDefaultCombination,
  createPlayfulCombination,
  textureKindForFinish,
} from '../data/presets'
import { customPresetFromCode } from '../data/tacoCatalog'
import { findPresetById, setCustomPresets } from '../lib/catalogIndex'
import { loadPersisted, savePersisted } from '../lib/persistence'
import type {
  ApplyTarget,
  CameraPreset,
  Combination,
  CompareMode,
  LightingPreset,
  MaterialAssignment,
  MaterialPreset,
  SavedCombination,
  UploadedSwatch,
} from '../types'

type CameraGoal = {
  position: [number, number, number]
  target: [number, number, number]
  nonce: number
  fitKitchen: boolean
}

type KitchenState = {
  sidebarOpen: boolean
  selectedId: string | null
  explode: number
  explodeTarget: number
  labelsOn: boolean
  ledOn: boolean
  roomOn: boolean
  interiorOpen: boolean
  lighting: LightingPreset
  compareMode: CompareMode
  activeSlot: number
  applyTarget: ApplyTarget
  slots: Combination[]
  swatches: UploadedSwatch[]
  saved: SavedCombination[]
  customPresets: MaterialPreset[]
  status: string
  cameraGoal: CameraGoal
  setSidebarOpen: (open: boolean) => void
  select: (id: string | null) => void
  setExplodeTarget: (value: number) => void
  setExplode: (value: number) => void
  toggleExplode: () => void
  setLabelsOn: (value: boolean) => void
  setLedOn: (value: boolean) => void
  setRoomOn: (value: boolean) => void
  setInteriorOpen: (value: boolean) => void
  setLighting: (value: LightingPreset) => void
  setCompareMode: (mode: CompareMode) => void
  setActiveSlot: (slot: number) => void
  setApplyTarget: (target: ApplyTarget) => void
  applyAssignment: (assignment: MaterialAssignment) => void
  applyPreset: (presetId: string) => void
  applySwatch: (swatchId: string, mode: 'photo' | 'match' | 'color') => void
  updateSelectedAssignment: (patch: Partial<MaterialAssignment>) => void
  addSwatches: (swatches: UploadedSwatch[]) => void
  removeSwatch: (id: string) => void
  saveCurrent: (name: string) => void
  loadSaved: (id: string) => void
  loadSavedIntoSlot: (id: string, slot: number) => void
  loadPresetIntoSlot: (kind: 'walnut' | 'burnt' | 'playful', slot: number) => void
  addCustomPreset: (input: { code: string; name: string; color: string; textureUrl?: string | null }) => string | null
  removeCustomPreset: (id: string) => void
  deleteSaved: (id: string) => void
  copySlot: (from: number, to: number) => void
  swapSlots: (a: number, b: number) => void
  loadPresetCombo: (kind: 'walnut' | 'sage' | 'charcoal' | 'burnt' | 'playful') => void
  requestCamera: (preset: CameraPreset) => void
  focusSelected: () => void
  focusFull: () => void
  setStatus: (status: string) => void
  persist: () => void
}

const CAMERA_PRESETS: Record<CameraPreset, { position: [number, number, number]; target: [number, number, number] }> = {
  front: { position: [0.05, 1.46, 5.15], target: [0.05, 1.34, 0] },
  isometric: { position: [2.7, 2.35, 4.15], target: [0.15, 1.2, 0] },
  side: { position: [3.15, 1.55, 2.85], target: [0.15, 1.28, 0] },
  top: { position: [0.08, 5.7, 2.55], target: [0.08, 0.9, 0.12] },
  reset: { position: [0.05, 1.46, 5.15], target: [0.05, 1.34, 0] },
}

function cloneCombo(combo: Combination, name = combo.name): Combination {
  const assignments: Combination['assignments'] = {}
  for (const [id, assignment] of Object.entries(combo.assignments)) {
    assignments[id] = cloneAssignment(assignment)
  }
  return { id: `${combo.id}-${Math.random().toString(36).slice(2, 6)}`, name, assignments }
}

function initialSlots(): Combination[] {
  return [
    createDefaultCombination('Option A · Porté Walnut'),
    createBurntOakCombination(),
    createPlayfulCombination(),
  ]
}

function hydrate(): Pick<KitchenState, 'slots' | 'swatches' | 'saved' | 'customPresets' | 'lighting' | 'ledOn' | 'roomOn' | 'labelsOn'> {
  const stored = loadPersisted()
  const defaults = initialSlots()
  if (!stored) {
    setCustomPresets([])
    return {
      slots: defaults,
      swatches: [],
      saved: [],
      customPresets: [],
      lighting: 'warm',
      ledOn: true,
      roomOn: true,
      labelsOn: false,
    }
  }
  const customPresets = stored.customPresets ?? []
  setCustomPresets(customPresets)
  return {
    slots: stored.slots?.length === 3 ? stored.slots : defaults,
    swatches: stored.swatches ?? [],
    saved: stored.saved ?? [],
    customPresets,
    lighting: stored.lighting ?? 'warm',
    ledOn: stored.ledOn ?? true,
    roomOn: stored.roomOn ?? true,
    labelsOn: stored.labelsOn ?? false,
  }
}

const boot = hydrate()

export const useKitchenStore = create<KitchenState>((set, get) => ({
  sidebarOpen: typeof window === 'undefined' ? true : !window.matchMedia('(max-width: 980px)').matches,
  selectedId: 'countertop',
  explode: 0,
  explodeTarget: 0,
  labelsOn: boot.labelsOn,
  ledOn: boot.ledOn,
  roomOn: boot.roomOn,
  interiorOpen: false,
  lighting: boot.lighting,
  compareMode: 0,
  activeSlot: 0,
  applyTarget: 'selected',
  slots: boot.slots,
  swatches: boot.swatches,
  saved: boot.saved,
  customPresets: boot.customPresets,
  status: 'Ready',
  cameraGoal: { position: [0.05, 1.46, 5.15], target: [0.05, 1.34, 0], nonce: 1, fitKitchen: true },

  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  select: (id) => set({ selectedId: id }),
  setExplodeTarget: (value) => set({ explodeTarget: Math.max(0, Math.min(1, value)) }),
  setExplode: (value) => set({ explode: value }),
  toggleExplode: () => {
    const next = get().explodeTarget > 0.5 ? 0 : 1
    set({ explodeTarget: next, interiorOpen: next === 1 ? get().interiorOpen : get().interiorOpen })
  },
  setLabelsOn: (value) => {
    set({ labelsOn: value })
    get().persist()
  },
  setLedOn: (value) => {
    set({ ledOn: value })
    get().persist()
  },
  setRoomOn: (value) => {
    set({ roomOn: value })
    get().persist()
  },
  setInteriorOpen: (value) => set({ interiorOpen: value }),
  setLighting: (value) => {
    set({ lighting: value })
    get().persist()
  },
  setCompareMode: (mode) => {
    const mobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 980px)').matches
    set({ compareMode: mode, activeSlot: 0, sidebarOpen: mode === 0 && !mobile })
    get().requestCamera('front')
  },
  setActiveSlot: (slot) => set({ activeSlot: slot }),
  setApplyTarget: (target) => set({ applyTarget: target }),

  applyAssignment: (assignment) => {
    const { applyTarget, selectedId, activeSlot, slots } = get()
    const nextSlots = slots.map((slot, index) => {
      if (index !== activeSlot) return slot
      const assignments = { ...slot.assignments }
      const ids =
        applyTarget === 'selected'
          ? selectedId && COMPONENT_BY_ID[selectedId]?.hpl
            ? [selectedId]
            : []
          : GROUP_BY_ID[applyTarget].ids
      for (const id of ids) assignments[id] = cloneAssignment(assignment)
      return { ...slot, assignments }
    })
    set({
      slots: nextSlots,
      status: applyTarget === 'selected' ? 'Material applied to selection' : `Material applied to ${GROUP_BY_ID[applyTarget].name}`,
    })
    get().persist()
  },

  applyPreset: (presetId) => {
    const preset = findPresetById(presetId)
    if (!preset) return
    get().applyAssignment(assignmentFromPreset(preset))
  },

  applySwatch: (swatchId, mode) => {
    const swatch = get().swatches.find((item) => item.id === swatchId)
    if (!swatch) return
    const matched = findPresetById(swatch.matchId)
    if (mode === 'photo') {
      get().applyAssignment({
        presetId: null,
        swatchId: swatch.id,
        label: swatch.name,
        code: 'UPLOAD',
        color: swatch.dominant,
        finish: 'satin',
        texture: 'photo',
        textureUrl: swatch.dataUrl,
        textureScale: 1,
        textureRotation: 0,
        usePhotoTexture: true,
      })
      return
    }
    if (mode === 'match' && matched) {
      get().applyAssignment(assignmentFromPreset(matched))
      return
    }
    get().applyAssignment({
      presetId: null,
      swatchId: swatch.id,
      label: `${swatch.name} colour`,
      code: 'UPLOAD-CLR',
      color: swatch.dominant,
      finish: matched?.finish ?? 'satin',
      texture: 'solid',
      textureUrl: null,
      textureScale: 1,
      textureRotation: 0,
      usePhotoTexture: false,
    })
  },

  updateSelectedAssignment: (patch) => {
    const { selectedId, activeSlot, slots } = get()
    if (!selectedId) return
    const current = slots[activeSlot]?.assignments[selectedId]
    if (!current) return
    const next: MaterialAssignment = { ...current, ...patch }
    if (patch.finish) next.texture = textureKindForFinish(patch.finish, next.texture)
    const nextSlots = slots.map((slot, index) => {
      if (index !== activeSlot) return slot
      return { ...slot, assignments: { ...slot.assignments, [selectedId]: next } }
    })
    set({ slots: nextSlots })
    get().persist()
  },

  addSwatches: (swatches) => {
    set({ swatches: [...swatches, ...get().swatches], status: `${swatches.length} HPL photo${swatches.length === 1 ? '' : 's'} analysed` })
    get().persist()
  },
  removeSwatch: (id) => {
    set({ swatches: get().swatches.filter((item) => item.id !== id) })
    get().persist()
  },
  saveCurrent: (name) => {
    const slot = get().slots[get().activeSlot]
    const saved: SavedCombination = {
      id: `saved-${Date.now()}`,
      name,
      savedAt: Date.now(),
      combination: cloneCombo(slot, name),
    }
    set({ saved: [saved, ...get().saved], status: `Saved “${name}”` })
    get().persist()
  },
  loadSaved: (id) => {
    get().loadSavedIntoSlot(id, get().activeSlot)
  },
  loadSavedIntoSlot: (id, slotIndex) => {
    const item = get().saved.find((entry) => entry.id === id)
    if (!item) return
    const slots = get().slots.map((slot, index) => (index === slotIndex ? cloneCombo(item.combination, item.name) : slot))
    set({ slots, activeSlot: slotIndex, status: `Loaded “${item.name}” into option ${String.fromCharCode(65 + slotIndex)}` })
    get().persist()
  },
  loadPresetIntoSlot: (kind, slotIndex) => {
    const combo = kind === 'burnt'
      ? createBurntOakCombination()
      : kind === 'playful'
        ? createPlayfulCombination()
        : createDefaultCombination('Option A · Porté Original')
    const slots = get().slots.map((slot, index) => (index === slotIndex ? combo : slot))
    set({ slots, activeSlot: slotIndex, status: `Loaded ${combo.name} into option ${String.fromCharCode(65 + slotIndex)}` })
    get().persist()
  },
  addCustomPreset: (input) => {
    try {
      const preset = customPresetFromCode(input)
      const customPresets = [preset, ...get().customPresets.filter((item) => item.code !== preset.code)]
      setCustomPresets(customPresets)
      set({ customPresets, status: `Added ${preset.code} · ${preset.name}` })
      get().persist()
      return preset.id
    } catch (error) {
      set({ status: error instanceof Error ? error.message : 'Could not add that Taco code' })
      return null
    }
  },
  removeCustomPreset: (id) => {
    const customPresets = get().customPresets.filter((item) => item.id !== id)
    setCustomPresets(customPresets)
    set({ customPresets })
    get().persist()
  },
  deleteSaved: (id) => {
    set({ saved: get().saved.filter((item) => item.id !== id) })
    get().persist()
  },
  copySlot: (from, to) => {
    const source = get().slots[from]
    if (!source) return
    const slots = get().slots.map((slot, index) => (index === to ? cloneCombo(source, `Option ${String.fromCharCode(65 + to)}`) : slot))
    set({ slots, status: `Copied option ${String.fromCharCode(65 + from)} to ${String.fromCharCode(65 + to)}` })
    get().persist()
  },
  swapSlots: (a, b) => {
    const slots = [...get().slots]
    const tmp = slots[a]
    slots[a] = slots[b]
    slots[b] = tmp
    set({ slots, status: 'Swapped comparison options' })
    get().persist()
  },
  loadPresetCombo: (kind) => {
    const combo = kind === 'burnt' || kind === 'sage'
      ? createBurntOakCombination()
      : kind === 'playful' || kind === 'charcoal'
        ? createPlayfulCombination()
        : createDefaultCombination('Option A · Porté Original')
    const slots = get().slots.map((slot, index) => (index === get().activeSlot ? combo : slot))
    set({ slots, status: `Loaded ${combo.name}` })
    get().persist()
  },
  requestCamera: (preset) => {
    const view = CAMERA_PRESETS[preset]
    set({
      cameraGoal: {
        position: view.position,
        target: view.target,
        nonce: get().cameraGoal.nonce + 1,
        fitKitchen: true,
      },
    })
  },
  focusSelected: () => {
    const id = get().selectedId
    const component = id ? COMPONENT_BY_ID[id] : null
    if (!component) {
      get().focusFull()
      return
    }
    const [x, y, z] = component.focus
    set({
      cameraGoal: {
        position: [x + 0.15, y + 0.12, z + component.focusDistance],
        target: [x, y, z * 0.2],
        nonce: get().cameraGoal.nonce + 1,
        fitKitchen: false,
      },
    })
  },
  focusFull: () => get().requestCamera('front'),
  setStatus: (status) => set({ status }),
  persist: () => {
    const state = get()
    const result = savePersisted({
      swatches: state.swatches,
      saved: state.saved,
      slots: state.slots,
      customPresets: state.customPresets,
      lighting: state.lighting,
      ledOn: state.ledOn,
      roomOn: state.roomOn,
      labelsOn: state.labelsOn,
    })
    if (!result.ok) set({ status: result.reason })
  },
}))
