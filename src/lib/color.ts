/**
 * Colour maths, so no accessibility claim in this app is typed by hand.
 * A hex → sRGB → WCAG relative-luminance implementation, plus small mixers.
 */

function hexToRgb(hex: string) {
  const h = hex.replace('#', '').trim()
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  }
}

function channel(s: number) {
  const c = s / 255
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

export function luminance(hex: string) {
  const { r, g, b } = hexToRgb(hex)
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

export function contrast(a: string, b: string) {
  const la = luminance(a)
  const lb = luminance(b)
  const hi = Math.max(la, lb)
  const lo = Math.min(la, lb)
  return (hi + 0.05) / (lo + 0.05)
}

export function grade(ratio: number) {
  if (ratio >= 7) return 'AAA'
  if (ratio >= 4.5) return 'AA'
  if (ratio >= 3) return 'AA Large'
  return 'Fail'
}

/** #4b2e83 + 0.12 → rgba(...) — for tints that have to sit over photography */
export function alpha(hex: string, a: number) {
  const { r, g, b } = hexToRgb(hex)
  return `rgb(${r} ${g} ${b} / ${a})`
}

export function mix(a: string, b: string, weight = 0.5) {
  const x = hexToRgb(a)
  const y = hexToRgb(b)
  const ch = (k: 'r' | 'g' | 'b') => Math.round(x[k] * (1 - weight) + y[k] * weight)
  return `#${[ch('r'), ch('g'), ch('b')].map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

export const PALETTE = [
  { id: 'ink', name: 'Ink', hex: '#241a33' },
  { id: 'plum', name: 'Plum', hex: '#4b2e83' },
  { id: 'sun', name: 'Sunflower', hex: '#f7b500' },
  { id: 'green', name: 'Jade', hex: '#127a52' },
  { id: 'sand', name: 'Sand', hex: '#faf7f2' },
  { id: 'line', name: 'Line', hex: '#eae4f0' },
  { id: 'muted', name: 'Muted', hex: '#6c6579' },
  { id: 'red', name: 'Signal', hex: '#b3382a' },
  { id: 'white', name: 'White', hex: '#ffffff' },
] as const
