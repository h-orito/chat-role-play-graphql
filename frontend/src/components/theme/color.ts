// テーマの色計算 (#rgb / #rgba / #rrggbb / #rrggbbaa)。透明度は無視する。

type Rgb = [number, number, number]

const parseHex = (hex: string): Rgb => {
  let h = hex.replace('#', '')
  if (h.length === 3 || h.length === 4) {
    h = h
      .slice(0, 3)
      .split('')
      .map((c) => c + c)
      .join('')
  }
  h = h.slice(0, 6)
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb
}

const toHex = (rgb: Rgb): string =>
  '#' +
  rgb
    .map((v) =>
      Math.round(Math.min(255, Math.max(0, v)))
        .toString(16)
        .padStart(2, '0')
    )
    .join('')

const luminance = (hex: string): number => {
  const [r, g, b] = parseHex(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// WCAG のコントラスト比 (1〜21)
export const contrastRatio = (a: string, b: string): number => {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

// a を ratio、b を 1 - ratio の割合で混ぜる
export const mix = (a: string, b: string, ratio: number): string => {
  const ca = parseHex(a)
  const cb = parseHex(b)
  return toHex(ca.map((v, i) => v * ratio + cb[i] * (1 - ratio)) as Rgb)
}

export const darken = (hex: string, amount: number): string =>
  mix('#000000', hex, amount)

// 背景に対して読みやすい方 (白か黒)
export const bestTextColor = (background: string): string =>
  contrastRatio('#ffffff', background) >= contrastRatio('#000000', background)
    ? '#ffffff'
    : '#000000'

// 文字色が背景に対して読みにくければ、白か黒の読みやすい方にする
export const readableOr = (
  text: string,
  background: string,
  minRatio: number
): string =>
  contrastRatio(text, background) >= minRatio ? text : bestTextColor(background)
