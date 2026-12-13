import { contrastRatio, darken, mix, readableOr } from './color'

// テーマの配色。項目は「どこに使う色か」で分けている。
// 画面ではこの色を CSS 変数 (--crp-<グループ>-<項目>) として出し、
// globals.css のクラス (.base-text, .primary-button など) から参照する。
export type Theme = {
  version: 2
  base: BaseTheme
  heading: HeadingTheme
  sidebar: SidebarTheme
  accent: AccentTheme
  primary: ButtonTheme
  secondary: ButtonTheme
  warning: ButtonTheme
  danger: ButtonTheme
  alert: AlertTheme
  notification: NotificationTheme
}

// 画面の地と本文
export type BaseTheme = {
  text: string
  mutedText: string
  link: string
  background: string
  border: string
}

// パネルや表の見出し
export type HeadingTheme = {
  text: string
  background: string
}

// サイドバー・メニュー
export type SidebarTheme = {
  text: string
  background: string
  hover: string
}

// 選択中のもの (タブ・ラジオボタン・ページ番号) と入力欄の枠
export type AccentTheme = {
  color: string
  background: string
  text: string
}

export type ButtonTheme = {
  text: string
  background: string
  hover: string
}

// 入力エラー (text, border) と注意書き (background, boxText)
export type AlertTheme = {
  text: string
  border: string
  background: string
  boxText: string
}

// お知らせや説明
export type NotificationTheme = {
  text: string
  background: string
  border: string
}

export type ThemeGroupName = Exclude<keyof Theme, 'version'>

export const lightTheme: Theme = {
  version: 2,
  base: {
    text: '#374151',
    mutedText: '#6b7280',
    link: '#2563eb',
    background: '#ffffff',
    border: '#d1d5db'
  },
  heading: {
    text: '#374151',
    background: '#f3f4f6'
  },
  sidebar: {
    text: '#374151',
    background: '#ffffff',
    hover: '#e2e8f0'
  },
  accent: {
    color: '#3b82f6',
    background: '#3b82f6',
    text: '#ffffff'
  },
  primary: {
    text: '#ffffff',
    background: '#3b82f6',
    hover: '#2563eb'
  },
  secondary: {
    text: '#374151',
    background: '#e5e7eb',
    hover: '#d1d5db'
  },
  warning: {
    text: '#422006',
    background: '#facc15',
    hover: '#eab308'
  },
  danger: {
    text: '#ffffff',
    background: '#ef4444',
    hover: '#dc2626'
  },
  alert: {
    text: '#dc2626',
    border: '#ef4444',
    background: '#fee2e2',
    boxText: '#7f1d1d'
  },
  notification: {
    text: '#374151',
    background: '#f3f4f6',
    border: '#f3f4f6'
  }
}

export const darkTheme: Theme = {
  version: 2,
  base: {
    text: '#ffffff',
    mutedText: '#aaaaaa',
    link: '#14b4ff',
    background: '#222222',
    border: '#464545'
  },
  heading: {
    text: '#ffffff',
    background: '#3a3a3a'
  },
  sidebar: {
    text: '#ffffff',
    background: '#363636',
    hover: '#222222'
  },
  accent: {
    color: '#3b82f6',
    background: '#3b82f6',
    text: '#ffffff'
  },
  primary: {
    text: '#ffffff',
    background: '#3b82f6',
    hover: '#2563eb'
  },
  secondary: {
    text: '#ffffff',
    background: '#555555',
    hover: '#666666'
  },
  warning: {
    text: '#000000',
    background: '#eab308',
    hover: '#ca8a04'
  },
  danger: {
    text: '#ffffff',
    background: '#ef4444',
    hover: '#dc2626'
  },
  alert: {
    text: '#f87171',
    border: '#ef4444',
    background: '#5c1f1f',
    boxText: '#fecaca'
  },
  notification: {
    text: '#eeeeee',
    background: '#444444',
    border: '#444444'
  }
}

export const themeOptions = [
  {
    label: 'ライト',
    value: 'light'
  },
  {
    label: 'ダーク',
    value: 'dark'
  }
]

export const themeMap: Map<string, Theme> = new Map<string, Theme>([
  ['light', lightTheme],
  ['dark', darkTheme]
])

const themeColorRegex =
  /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

type ColorGroups = Record<string, Record<string, string>>

// fallback と同じ形で色を読む。足りない項目は fallback で補い、
// 色として正しくない値があれば null を返す。
const readColorGroups = (
  parsed: Record<string, unknown>,
  fallback: ColorGroups
): ColorGroups | null => {
  const result: ColorGroups = {}
  for (const [groupName, fallbackGroup] of Object.entries(fallback)) {
    const group = parsed[groupName] ?? {}
    if (!isPlainObject(group)) return null
    result[groupName] = { ...fallbackGroup }
    for (const key of Object.keys(fallbackGroup)) {
      const color = group[key]
      if (color === undefined) continue
      if (typeof color !== 'string' || !themeColorRegex.test(color)) {
        return null
      }
      result[groupName][key] = color
    }
  }
  return result
}

const themeGroups = (theme: Theme): ColorGroups => {
  const { version: _, ...groups } = theme
  return groups as unknown as ColorGroups
}

// ゲームのテーマ (JSON) を Theme にする。
// 2026-12 より前に保存されたテーマ (version なし) は、今の項目に読み替える。
// 足りない項目は既定の色で補い、色 (#rgb / #rrggbb など) として正しくない値があれば、
// 配色が崩れないようテーマ全体をライトテーマにする。
export const parseGameTheme = (json: string | null | undefined): Theme => {
  if (json == null || json === '') return lightTheme
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    return lightTheme
  }
  if (!isPlainObject(parsed)) return lightTheme
  if (parsed.version === 2) {
    const groups = readColorGroups(parsed, themeGroups(lightTheme))
    if (groups == null) return lightTheme
    return { version: 2, ...groups } as unknown as Theme
  }
  const legacy = readColorGroups(
    parsed,
    legacyLightTheme as unknown as ColorGroups
  )
  if (legacy == null) return lightTheme
  return convertLegacyTheme(legacy as unknown as LegacyTheme)
}

// ---------------------------------------------------------------------------
// 2026-12 より前のテーマ (ボタンの種類ごとの色) からの読み替え
// ---------------------------------------------------------------------------

type LegacyTypeTheme = {
  text: string
  border: string
  background: string
  active: string
}

export type LegacyTheme = {
  base: { text: string; link: string; background: string; border: string }
  sidebar: { text: string; background: string; hover: string }
  primary: LegacyTypeTheme
  secondary: LegacyTypeTheme
  warning: LegacyTypeTheme
  danger: LegacyTypeTheme
  notification: LegacyTypeTheme
}

// 旧形式で項目が足りないときに補っていた色 (当時のライトテーマ)
export const legacyLightTheme: LegacyTheme = {
  base: {
    text: '#374151',
    link: '#3b82f6',
    background: '#fff',
    border: '#d1d5db'
  },
  sidebar: {
    text: '#374151',
    background: '#fff',
    hover: '#e2e8f0'
  },
  primary: {
    text: '#374151',
    border: '#3b82f6',
    background: '#dbeafe',
    active: '#93c5fd'
  },
  secondary: {
    text: '#6b7280',
    border: '#6b7280',
    background: '#f3f4f6',
    active: '#d1d5db'
  },
  warning: {
    text: '#000',
    border: '#eab308',
    background: '#fef9c3',
    active: '#fde047'
  },
  danger: {
    text: '#000',
    border: '#ef4444',
    background: '#fee2e2',
    active: '#fca5a5'
  },
  notification: {
    text: '#000',
    border: '#f3f3f6',
    background: '#f3f3f6',
    active: '#eee'
  }
}

// 文字として読めるとみなすコントラスト比
const READABLE_TEXT = 3
// ボタンの塗りが地の色から区別できるとみなすコントラスト比
const DISTINGUISHABLE_FILL = 1.3

// 旧形式のボタン色を、枠線なしの塗りボタンの色に読み替える。
// 旧形式では「淡い背景 + 濃い枠線」でボタンを目立たせていることが多いので、
// 背景が地の色と見分けにくいときは枠線の色で塗る。
const convertLegacyButton = (
  legacy: LegacyTypeTheme,
  pageBackground: string
): ButtonTheme => {
  const fillIsVisible =
    contrastRatio(legacy.background, pageBackground) >= DISTINGUISHABLE_FILL
  const background = fillIsVisible ? legacy.background : legacy.border
  const hover =
    fillIsVisible && legacy.active.toLowerCase() !== background.toLowerCase()
      ? legacy.active
      : darken(background, 0.12)
  return {
    text: readableOr(legacy.text, background, READABLE_TEXT),
    background,
    hover
  }
}

export const convertLegacyTheme = (legacy: LegacyTheme): Theme => {
  const pageBackground = legacy.base.background
  const text = legacy.base.text
  // 今まで日時などの薄い文字はキャンセル系ボタンの文字色で表示していた
  const mutedText =
    contrastRatio(legacy.secondary.text, pageBackground) >= READABLE_TEXT
      ? legacy.secondary.text
      : mix(text, pageBackground, 0.65)
  // 今までパネル見出しはキャンセル系ボタンの背景色、文字は本文色だった
  const headingBackground = legacy.secondary.background
  // 今まで選択中のラジオボタンなどは決定系ボタンのアクティブ色、文字は本文色だった
  const accentBackground = legacy.primary.active
  const alertText =
    [legacy.danger.border, legacy.danger.background, '#ef4444'].find(
      (c) => contrastRatio(c, pageBackground) >= READABLE_TEXT
    ) ?? text

  return {
    version: 2,
    base: {
      text,
      mutedText,
      link: legacy.base.link,
      background: pageBackground,
      border: legacy.base.border
    },
    heading: {
      text: readableOr(text, headingBackground, READABLE_TEXT),
      background: headingBackground
    },
    sidebar: { ...legacy.sidebar },
    accent: {
      color: legacy.primary.border,
      background: accentBackground,
      text: readableOr(text, accentBackground, READABLE_TEXT)
    },
    primary: convertLegacyButton(legacy.primary, pageBackground),
    secondary: convertLegacyButton(legacy.secondary, pageBackground),
    warning: convertLegacyButton(legacy.warning, pageBackground),
    danger: convertLegacyButton(legacy.danger, pageBackground),
    alert: {
      text: alertText,
      border: legacy.danger.border,
      // 今まで注意書きは破壊系ボタンの背景色に本文色だった
      background: legacy.danger.background,
      boxText: readableOr(text, legacy.danger.background, READABLE_TEXT)
    },
    notification: {
      text: legacy.notification.text,
      background: legacy.notification.background,
      border: legacy.notification.border
    }
  }
}

// ---------------------------------------------------------------------------
// CSS
// ---------------------------------------------------------------------------

const toKebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)

export const themeCssVariableName = (group: string, key: string) =>
  `--crp-${toKebab(group)}-${toKebab(key)}`

// テーマを CSS 変数の一覧にする (React の style にも渡せる)
export const themeToCssVariables = (theme: Theme): Record<string, string> => {
  const vars: Record<string, string> = {}
  for (const [group, colors] of Object.entries(themeGroups(theme))) {
    for (const [key, color] of Object.entries(colors)) {
      vars[themeCssVariableName(group, key)] = color
    }
  }
  return vars
}

const toDeclarations = (theme: Theme) =>
  Object.entries(themeToCssVariables(theme))
    .map(([name, color]) => `${name}: ${color};`)
    .join('\n')

export const getThemeCSS = (themeName: string = 'light'): string => {
  const theme = themeMap.get(themeName) ?? lightTheme
  return `:root {\n${toDeclarations(theme)}\n}`
}

// ゲーム画面用。:root の既定 (ライト) より優先されるよう body に出す。
export const convertThemeToCSS = (theme: Theme): string => {
  return `body {\n${toDeclarations(theme)}\n}`
}
