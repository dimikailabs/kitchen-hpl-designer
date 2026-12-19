export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const value = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6)
  const n = Number.parseInt(value, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function rgbToHex(r: number, g: number, b: number): string {
  const to = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')
  return `#${to(r)}${to(g)}${to(b)}`
}

function srgbToLinear(c: number): number {
  const x = c / 255
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
}

export function rgbToLab(r: number, g: number, b: number): [number, number, number] {
  const R = srgbToLinear(r)
  const G = srgbToLinear(g)
  const B = srgbToLinear(b)
  let x = R * 0.4124 + G * 0.3576 + B * 0.1805
  let y = R * 0.2126 + G * 0.7152 + B * 0.0722
  let z = R * 0.0193 + G * 0.1192 + B * 0.9505
  x /= 0.95047
  z /= 1.08883
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  const fx = f(x)
  const fy = f(y)
  const fz = f(z)
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)]
}

export function deltaE(a: string, b: string): number {
  const [ar, ag, ab] = hexToRgb(a)
  const [br, bg, bb] = hexToRgb(b)
  const [l1, a1, b1] = rgbToLab(ar, ag, ab)
  const [l2, a2, b2] = rgbToLab(br, bg, bb)
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2)
}

export function closestPreset<T extends { id: string; name: string; color: string }>(
  hex: string,
  presets: T[],
): T {
  let best = presets[0]
  let bestScore = Number.POSITIVE_INFINITY
  for (const preset of presets) {
    const score = deltaE(hex, preset.color)
    if (score < bestScore) {
      best = preset
      bestScore = score
    }
  }
  return best
}
