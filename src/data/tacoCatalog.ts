import type { Finish, MaterialPreset, TextureKind } from '../types'

export type TacoSpec = {
  code: string
  suffix: string
  finishLabel: string
  sheet: string
  thickness: string
  edging: string
  finish: Finish
  texture: TextureKind
  category: MaterialPreset['category']
}

const HPL_SHEET = '1220 × 2440 mm'
const HPL_THICKNESS = '0.7 mm'
const PVC_SHEET = '1250 mm wide'
const PVC_THICKNESS = '0.3 mm'

export function normalizeTacoCode(raw: string): string {
  const compact = raw.trim().toUpperCase().replace(/[^A-Z0-9]+/g, ' ')
  const spaced = compact.replace(/\s+/g, ' ').trim()
  const match = spaced.match(/^(TH|TS)\s*(\d+)\s*([A-Z]+(?:\s+[A-Z]+)?)$/)
  if (!match) return spaced
  const [, family, serial, suffix] = match
  if (family === 'TS') {
    const sheetSuffix = suffix.replace(/\s+/g, ' ')
    return `TS ${serial} ${sheetSuffix}`.trim()
  }
  return `TH ${serial} ${suffix.replace(/\s+/g, '')}`
}

export function parseTacoCode(raw: string): TacoSpec | null {
  const code = normalizeTacoCode(raw)
  const hpl = code.match(/^TH\s+(\d+)\s+([A-Z]+)$/)
  if (hpl) {
    const serial = hpl[1]
    const suffix = hpl[2]
    if (suffix === 'AA') {
      return {
        code,
        suffix,
        finishLabel: 'Solid Matte',
        sheet: HPL_SHEET,
        thickness: HPL_THICKNESS,
        edging: `S ${serial}`,
        finish: 'matte',
        texture: 'micro',
        category: 'hpl-solid',
      }
    }
    if (suffix === 'NT') {
      return {
        code,
        suffix,
        finishLabel: 'Natural Fine-Textured Woodgrain',
        sheet: HPL_SHEET,
        thickness: HPL_THICKNESS,
        edging: `W ${serial}`,
        finish: 'woodgrain',
        texture: 'wood',
        category: 'hpl-wood',
      }
    }
    if (suffix === 'AC') {
      return {
        code,
        suffix,
        finishLabel: 'Woodgrain Matte/Natural',
        sheet: HPL_SHEET,
        thickness: HPL_THICKNESS,
        edging: `W ${serial}`,
        finish: 'woodgrain',
        texture: 'wood',
        category: 'hpl-wood',
      }
    }
    if (suffix === 'FC' || suffix === 'RE' || suffix === 'H') {
      return {
        code,
        suffix,
        finishLabel:
          suffix === 'FC' ? 'Fine Cathedral Woodgrain'
            : suffix === 'RE' ? 'Rustic Embossed Woodgrain'
              : 'Woodgrain Satin / Gloss',
        sheet: HPL_SHEET,
        thickness: HPL_THICKNESS,
        edging: `W ${serial}`,
        finish: suffix === 'RE' ? 'woodgrain' : 'satin',
        texture: 'wood',
        category: 'hpl-wood',
      }
    }
    if (suffix === 'J' || suffix === 'JG') {
      return {
        code,
        suffix,
        finishLabel: suffix === 'JG' ? 'Stone / Marble Gloss' : 'Stone / Concrete / Marble',
        sheet: HPL_SHEET,
        thickness: HPL_THICKNESS,
        edging: '—',
        finish: suffix === 'JG' ? 'glossy' : 'satin',
        texture: suffix === 'JG' ? 'marble' : 'concrete',
        category: 'hpl-solid',
      }
    }
  }

  const pvc = code.match(/^TS\s+(\d+)\s+M$/)
  if (pvc) {
    return {
      code,
      suffix: 'M',
      finishLabel: 'Taco PVC Sheet Matte',
      sheet: PVC_SHEET,
      thickness: PVC_THICKNESS,
      edging: '—',
      finish: 'matte',
      texture: 'micro',
      category: 'carcass',
    }
  }

  return null
}

function taco(
  id: string,
  name: string,
  code: string,
  color: string,
  extras: Partial<MaterialPreset> = {},
): MaterialPreset {
  const spec = parseTacoCode(code)
  if (!spec) throw new Error(`Unknown Taco code ${code}`)
  return {
    id,
    name,
    code: spec.code,
    category: spec.category,
    color,
    finish: spec.finish,
    texture: spec.texture,
    roughness: spec.finish === 'matte' ? 0.84 : spec.finish === 'woodgrain' ? 0.5 : 0.36,
    metalness: 0.03,
    clearcoat: spec.finish === 'glossy' ? 0.7 : spec.finish === 'matte' ? 0.04 : 0.22,
    defaultScale: spec.texture === 'wood' ? 1.05 : 1,
    suffix: spec.suffix,
    finishLabel: spec.finishLabel,
    sheet: spec.sheet,
    thickness: spec.thickness,
    edging: spec.edging,
    ...extras,
  }
}

export const TACO_PRESETS: MaterialPreset[] = [
  taco('hpl-metro-grey', 'Metro Grey', 'TH 053 AA', '#6f7678'),
  taco('hpl-premier-white', 'Premier White', 'TH 002 AA', '#f4f2ec'),
  taco('hpl-chalk', 'Chalk', 'TH 040 AA', '#e6e1d4'),
  taco('hpl-egg-white', 'Egg White', 'TH 019 AA', '#f3efe4'),
  taco('hpl-mocassin', 'Mocassin Ivory', 'TH 009 AA', '#e4d0ad'),
  taco('hpl-burnt-oak', 'Burnt Oak · Alt 2 (sampel fisik)', 'TH 5034 NT', '#5d6066', {
    texture: 'photo-wood',
    textureUrl: './textures/taco/th-5034-nt.jpg',
    finish: 'woodgrain',
    finishLabel: 'Natural Fine-Textured Woodgrain · Alt 2',
    badge: 'Alt 2',
    pbrRoughness: 0.62,
    bumpScale: 0.02,
  }),
  taco('hpl-espresso-oak', 'Espresso Oak · Alt 1 (sampel fisik)', 'TH 228 AC', '#706d6b', {
    texture: 'photo-wood',
    textureUrl: './textures/taco/th-228-ac.jpg',
    finish: 'matte',
    finishLabel: 'Woodgrain Matte · Alt 1',
    badge: 'Alt 1',
    category: 'hpl-wood',
    pbrRoughness: 0.74,
    bumpScale: 0.016,
  }),
  taco('hpl-cinnamon-teak', 'Cinnamon Teak', 'TH 5001 NT', '#8a4e32'),
  taco('hpl-grandiose-oak', 'Grandiose Oak', 'TH 5010 NT', '#6d4b34'),
  taco('hpl-scandinavian-larch', 'Scandinavian Larch', 'TH 5006 NT', '#d5c7ae'),
  taco('hpl-normand-ash', 'Normand Ash', 'TH 5012 NT', '#cbb89a'),
  taco('hpl-wellington-oak', 'Wellington Oak', 'TH 5002 NT', '#c4a574'),
  taco('hpl-jungle-walnut', 'Jungle Walnut', 'TH 226 AC', '#6e4a34', {
    texture: 'photo-wood',
    textureUrl: './textures/walnut-hpl.jpg',
  }),

  // Taco woodgrain catalog (official taco.co.id swatches)
  taco('hpl-tan-walnut', 'Tan Walnut', 'TH 5026 NT', '#94795b', { texture: 'photo-wood', textureUrl: './textures/taco/th-5026-nt.jpg', category: 'hpl-wood', bumpScale: 0.018 }),
  taco('hpl-bavarian-walnut', 'Bavarian Walnut', 'TH 1206 FC', '#7a5c43', { texture: 'photo-wood', textureUrl: './textures/taco/th-1206-fc.jpg', category: 'hpl-wood', finish: 'woodgrain', bumpScale: 0.016 }),
  taco('hpl-amarillo-walnut', 'Amarillo Walnut', 'TH 5022 NT', '#6e5745', { texture: 'photo-wood', textureUrl: './textures/taco/th-5022-nt.jpg', category: 'hpl-wood', bumpScale: 0.018 }),
  taco('hpl-oxford-rosewood', 'Oxford Rose Wood', 'TH 802 NT', '#73503a', { texture: 'photo-wood', textureUrl: './textures/taco/th-802-nt.jpg', category: 'hpl-wood', bumpScale: 0.018 }),
  taco('hpl-caramel-walnut', 'Caramel Walnut', 'TH 5021 NT', '#654835', { texture: 'photo-wood', textureUrl: './textures/taco/th-5021-nt.jpg', category: 'hpl-wood', bumpScale: 0.018 }),
  taco('hpl-tulare-walnut', 'Tulare Walnut', 'TH 884 J', '#4a3023', { texture: 'photo-wood', textureUrl: './textures/taco/th-884-j.jpg', category: 'hpl-wood', finish: 'satin', finishLabel: 'Fine Micro-Textured Woodgrain · Satin', badge: 'Pilihan Utama', pbrRoughness: 0.38, bumpScale: 0.012 }),
  taco('hpl-madagascar-walnut', 'Madagascar Walnut', 'TH 1207 FC', '#433228', { texture: 'photo-wood', textureUrl: './textures/taco/th-1207-fc.jpg', category: 'hpl-wood', finish: 'woodgrain', bumpScale: 0.016 }),
  taco('hpl-canvas-walnut', 'Canvas Walnut', 'TH 5029 NT', '#84786f', { texture: 'photo-wood', textureUrl: './textures/taco/th-5029-nt.jpg', category: 'hpl-wood', bumpScale: 0.018 }),
  taco('hpl-taupe-walnut', 'Taupe Walnut', 'TH 5027 NT', '#755540', { texture: 'photo-wood', textureUrl: './textures/taco/th-5027-nt.jpg', category: 'hpl-wood', bumpScale: 0.018 }),
  taco('hpl-everest-walnut', 'Everest Walnut', 'TH 230 AC', '#755649', { texture: 'photo-wood', textureUrl: './textures/taco/th-230-ac.jpg', category: 'hpl-wood', finish: 'matte', pbrRoughness: 0.7, bumpScale: 0.014 }),
  taco('hpl-gentle-walnut', 'Gentle Walnut', 'TH 233 AC', '#5a4539', { texture: 'photo-wood', textureUrl: './textures/taco/th-233-ac.jpg', category: 'hpl-wood', finish: 'matte', pbrRoughness: 0.7, bumpScale: 0.014 }),
  taco('hpl-diego-walnut', 'Diego Walnut', 'TH 5023 NT', '#463222', { texture: 'photo-wood', textureUrl: './textures/taco/th-5023-nt.jpg', category: 'hpl-wood', bumpScale: 0.018 }),
  taco('hpl-silk-walnut', 'Silk Walnut', 'TH 5031 NT', '#61564f', { texture: 'photo-wood', textureUrl: './textures/taco/th-5031-nt.jpg', category: 'hpl-wood', bumpScale: 0.018 }),
  taco('hpl-linen-walnut', 'Linen Walnut', 'TH 5030 NT', '#71665e', { texture: 'photo-wood', textureUrl: './textures/taco/th-5030-nt.jpg', category: 'hpl-wood', bumpScale: 0.018 }),
  taco('hpl-sibrunt-vrepilla', 'Sibrunt Vrepilla RE', 'TH 876 RE', '#624837', { texture: 'photo-wood', textureUrl: './textures/taco/th-876-re.jpg', category: 'hpl-wood', pbrRoughness: 0.66, bumpScale: 0.045 }),
  taco('hpl-brown-walnut', 'Brown Walnut', 'TH 1201 FC', '#33261d', { texture: 'photo-wood', textureUrl: './textures/taco/th-1201-fc.jpg', category: 'hpl-wood', finish: 'woodgrain', bumpScale: 0.016 }),
  taco('hpl-california-walnut', 'California Walnut', 'TH 357 H', '#352a1f', { texture: 'photo-wood', textureUrl: './textures/taco/th-357-h.jpg', category: 'hpl-wood', finish: 'satin', pbrRoughness: 0.36, bumpScale: 0.01 }),
  taco('hpl-new-grain-walnut', 'New Grain Walnut', 'TH 212 AA', '#402619', { texture: 'photo-wood', textureUrl: './textures/taco/th-212-aa.jpg', category: 'hpl-wood', finish: 'matte', finishLabel: 'Woodgrain Pebble Matte', pbrRoughness: 0.7, bumpScale: 0.03 }),
  taco('hpl-cameroon-walnut', 'Cameroon Walnut', 'TH 224 AC', '#75685f', { texture: 'photo-wood', textureUrl: './textures/taco/th-224-ac.jpg', category: 'hpl-wood', finish: 'matte', pbrRoughness: 0.7, bumpScale: 0.014 }),
  taco('hpl-light-concrete', 'Light Concrete', 'TH 7101 J', '#b7b6b2', { texture: 'concrete' }),
  taco('hpl-white-volakas', 'White Volakas', 'TH 7004 J', '#eceae4', { texture: 'marble' }),
  taco('hpl-travertino', 'Travertino Tivoli', 'TH 7002 JG', '#e4d3b4', { texture: 'marble', finish: 'glossy' }),
  taco('carcass-ts226', 'Terracotta PVC Sheet', 'TS 226 M', '#C8522E'),
]

export function customPresetFromCode(input: {
  code: string
  name: string
  color: string
  textureUrl?: string | null
}): MaterialPreset {
  const spec = parseTacoCode(input.code)
  if (!spec) {
    throw new Error('Use a Taco serial such as TH 053 AA, TH 5034 NT, TH 226 AC, TH 7101 J, or TS 226 M.')
  }
  const wood = spec.texture === 'wood'
  return {
    id: `custom-${spec.code.replace(/\s+/g, '-').toLowerCase()}`,
    name: input.name.trim() || spec.code,
    code: spec.code,
    category: spec.category,
    color: input.color,
    finish: spec.finish,
    texture: input.textureUrl ? (wood ? 'photo-wood' : 'photo') : spec.texture,
    textureUrl: input.textureUrl ?? undefined,
    roughness: spec.finish === 'matte' ? 0.84 : spec.finish === 'woodgrain' ? 0.5 : 0.34,
    metalness: 0.03,
    clearcoat: spec.finish === 'glossy' ? 0.72 : spec.finish === 'matte' ? 0.04 : 0.2,
    defaultScale: wood ? 1.05 : 1,
    suffix: spec.suffix,
    finishLabel: spec.finishLabel,
    sheet: spec.sheet,
    thickness: spec.thickness,
    edging: spec.edging,
    custom: true,
  }
}

export function matchesCatalogQuery(preset: MaterialPreset, query: string): boolean {
  const needle = query.trim().toLowerCase().replace(/\s+/g, '')
  if (!needle) return true
  const hay = `${preset.code} ${preset.name} ${preset.finishLabel ?? ''} ${preset.edging ?? ''}`.toLowerCase().replace(/\s+/g, '')
  return hay.includes(needle)
}
