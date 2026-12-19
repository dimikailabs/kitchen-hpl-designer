import { COMPONENTS } from '../data/catalog'
import type { Combination } from '../types'

export function buildSpecText(combination: Combination): string {
  const lines = [
    `Kitchen Set HPL Specification`,
    `Combination: ${combination.name}`,
    `Generated: ${new Date().toLocaleString()}`,
    '',
  ]
  for (const component of COMPONENTS) {
    const assignment = combination.assignments[component.id]
    if (!assignment) {
      lines.push(`${component.name}: fixture / not assigned`)
      continue
    }
    lines.push(
      `${component.name}: ${assignment.code} · ${assignment.label} · ${assignment.sheet ?? '—'} · ${assignment.thickness ?? '—'} · ${assignment.finishLabel ?? assignment.finish} · edging ${assignment.edging ?? '—'} · scale ${assignment.textureScale.toFixed(2)} · rot ${assignment.textureRotation}°`,
    )
  }
  return lines.join('\n')
}

export async function copySpec(combination: Combination): Promise<boolean> {
  const text = buildSpecText(combination)
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}
