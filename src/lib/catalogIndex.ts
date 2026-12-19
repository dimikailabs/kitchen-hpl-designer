import { PRESETS } from '../data/presets'
import { normalizeTacoCode, parseTacoCode } from '../data/tacoCatalog'
import type { MaterialAssignment, MaterialPreset } from '../types'

let customPresets: MaterialPreset[] = []

export function setCustomPresets(presets: MaterialPreset[]) {
  customPresets = presets
}

export function getCustomPresets(): MaterialPreset[] {
  return customPresets
}

export function allPresets(): MaterialPreset[] {
  const seen = new Set(customPresets.map((preset) => preset.code))
  return [...customPresets, ...PRESETS.filter((preset) => !seen.has(preset.code))]
}

export function findPresetById(id: string | null | undefined): MaterialPreset | undefined {
  if (!id) return undefined
  return allPresets().find((preset) => preset.id === id)
}

export function findPresetByCode(code: string): MaterialPreset | undefined {
  const normalized = normalizeTacoCode(code)
  return allPresets().find((preset) => preset.code === normalized || preset.code === code)
}

export function specForAssignment(assignment: MaterialAssignment | undefined) {
  if (!assignment) return null
  const preset = findPresetById(assignment.presetId) ?? findPresetByCode(assignment.code)
  const parsed = parseTacoCode(assignment.code)
  return {
    code: assignment.code,
    name: assignment.label,
    sheet: assignment.sheet ?? preset?.sheet ?? parsed?.sheet ?? '—',
    thickness: assignment.thickness ?? preset?.thickness ?? parsed?.thickness ?? '—',
    finishLabel: assignment.finishLabel ?? preset?.finishLabel ?? parsed?.finishLabel ?? assignment.finish,
    edging: assignment.edging ?? preset?.edging ?? parsed?.edging ?? '—',
    suffix: assignment.suffix ?? preset?.suffix ?? parsed?.suffix ?? '—',
  }
}
