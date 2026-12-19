/** Porté Sawangan kitchen, metres. Main run 2.40 m, tall tower to the right, flush to a 2.70 m ceiling. */
export const LAYOUT = {
  ceiling: 2.7,
  mainW: 2.4,
  applianceW: 0.58,
  fridgeW: 0.9,
  lowerD: 0.58,
  upperD: 0.34,
  counterH: 0.85,
  counterT: 0.038,
  plinthH: 0.08,
  upperY0: 1.46,
  overheadY0: 2.26,
  hoodW: 0.9,
  hoodH: 0.05,
  sinkW: 0.86,
  midW: 0.58,
  stoveW: 0.96,
} as const

export const TALL = {
  panelT: 0.018,
  fridgeH: 1.965,
  ohY0: 1.99,
  shelfT: 0.018,
  topShelfY: 1.968,
  microY: 1.81,
  microH: 0.28,
  shelfMicroY: 1.652,
  ovenY: 1.438,
  ovenH: 0.36,
  shelfOvenY: 1.248,
  rackW: 0.2,
  plinthH: 0.08,
} as const

export const TALL_W = LAYOUT.applianceW + LAYOUT.fridgeW
export const TOTAL_W = LAYOUT.mainW + TALL_W
export const ORIGIN_X = -TOTAL_W / 2
export const MAIN_X0 = ORIGIN_X
export const TALL_X0 = ORIGIN_X + LAYOUT.mainW
export const FRONT_Z = LAYOUT.lowerD / 2
export const BACK_Z = -LAYOUT.lowerD / 2

export function mainDoorWidth(): number {
  return LAYOUT.mainW / 6
}
