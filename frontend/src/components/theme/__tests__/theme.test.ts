import { describe, expect, it } from 'vitest'
import {
  LegacyTheme,
  convertLegacyTheme,
  convertThemeToCSS,
  darkTheme,
  legacyLightTheme,
  lightTheme,
  parseGameTheme,
  themeToCssVariables
} from '../theme'
import { contrastRatio } from '../color'

// 2026-12 より前のダークテーマ (オリジナルテーマの流用元として多く使われている)
const legacyDarkTheme: LegacyTheme = {
  base: {
    text: '#fff',
    link: '#14b4ff',
    background: '#222222',
    border: '#464545'
  },
  sidebar: { text: '#fff', background: '#363636', hover: '#222222' },
  primary: {
    text: '#fff',
    border: '#3b82f6',
    background: '#3991f4',
    active: '#3b82f6'
  },
  secondary: {
    text: '#aaa',
    border: '#6b7280',
    background: '#777',
    active: '#d1d5db'
  },
  warning: {
    text: '#000',
    border: '#eab308',
    background: '#fef9c3',
    active: '#fde047'
  },
  danger: {
    text: '#fff',
    border: '#ef4444',
    background: '#f87171',
    active: '#ef4444'
  },
  notification: {
    text: '#eee',
    border: '#777',
    background: '#777',
    active: '#eee'
  }
}

describe('parseGameTheme', () => {
  it('未指定ならライトテーマ', () => {
    expect(parseGameTheme(null)).toEqual(lightTheme)
    expect(parseGameTheme('')).toEqual(lightTheme)
  })

  it('画面で作られたテーマはそのまま使う', () => {
    const theme = {
      ...darkTheme,
      base: { ...darkTheme.base, text: '#123456' }
    }
    expect(parseGameTheme(JSON.stringify(theme))).toEqual(theme)
  })

  it('JSON でなければライトテーマ', () => {
    expect(parseGameTheme('{')).toEqual(lightTheme)
    expect(parseGameTheme('null')).toEqual(lightTheme)
  })

  it('足りない項目はライトテーマの色で補う', () => {
    const theme = parseGameTheme(
      JSON.stringify({ version: 2, base: { text: '#fff' } })
    )
    expect(theme.base).toEqual({ ...lightTheme.base, text: '#fff' })
    expect(theme.notification).toEqual(lightTheme.notification)
  })

  it('色でない値があればテーマ全体をライトテーマにする', () => {
    for (const version of [undefined, 2]) {
      for (const value of [
        'red}body{display:none',
        'url(https://example.com)',
        1
      ]) {
        const theme = parseGameTheme(
          JSON.stringify({ version, base: { text: '#fff', background: value } })
        )
        expect(theme).toEqual(lightTheme)
        const css = convertThemeToCSS(theme)
        expect(css).not.toContain('display:none')
        expect(css).not.toContain('url(')
      }
    }
  })

  it('グループがオブジェクトでなければライトテーマ', () => {
    expect(parseGameTheme(JSON.stringify({ base: '#fff' }))).toEqual(lightTheme)
    expect(
      parseGameTheme(JSON.stringify({ version: 2, base: '#fff' }))
    ).toEqual(lightTheme)
    expect(parseGameTheme(JSON.stringify([1]))).toEqual(lightTheme)
  })

  it('知らない項目は無視する', () => {
    const theme = parseGameTheme(
      JSON.stringify({
        version: 2,
        base: { text: '#fff', font: 'x' },
        extra: { a: 'b' }
      })
    )
    expect(theme.base).toEqual({ ...lightTheme.base, text: '#fff' })
    expect(theme).not.toHaveProperty('extra')
  })

  it('version のないテーマは以前の形式として読み替える', () => {
    const theme = parseGameTheme(JSON.stringify(legacyDarkTheme))
    expect(theme).toEqual(convertLegacyTheme(legacyDarkTheme))
  })

  it('以前の形式で足りない項目は、当時のライトテーマの色で補ってから読み替える', () => {
    const theme = parseGameTheme(JSON.stringify({ base: { text: '#111111' } }))
    expect(theme).toEqual(
      convertLegacyTheme({
        ...legacyLightTheme,
        base: { ...legacyLightTheme.base, text: '#111111' }
      })
    )
  })
})

describe('convertLegacyTheme', () => {
  it('作者が設定していた地の色・メニュー・説明はそのまま使う', () => {
    const theme = convertLegacyTheme(legacyDarkTheme)
    expect(theme.base).toMatchObject(legacyDarkTheme.base)
    expect(theme.sidebar).toEqual(legacyDarkTheme.sidebar)
    expect(theme.notification).toEqual({
      text: '#eee',
      background: '#777',
      border: '#777'
    })
  })

  it('ボタンの背景が地の色と見分けられれば、背景・文字・アクティブ色をそのまま使う', () => {
    expect(convertLegacyTheme(legacyDarkTheme).primary).toEqual({
      text: '#fff',
      background: '#3991f4',
      hover: '#3b82f6'
    })
  })

  it('淡い背景と枠線で目立たせていたボタンは、枠線の色で塗る', () => {
    const primary = convertLegacyTheme(legacyLightTheme).primary
    expect(primary.background).toBe('#3b82f6')
    // 塗りが濃くなるので、読めない文字色は白か黒にする
    expect(contrastRatio(primary.text, primary.background)).toBeGreaterThan(3)
    expect(primary.hover).not.toBe(primary.background)
  })

  it('背景とアクティブ色が同じボタンは、ホバー色を少し暗くする', () => {
    const theme = convertLegacyTheme({
      ...legacyDarkTheme,
      primary: {
        text: '#fff',
        border: '#f48f2b',
        background: '#f48f2b',
        active: '#f48f2b'
      }
    })
    expect(theme.primary.background).toBe('#f48f2b')
    expect(theme.primary.hover).not.toBe('#f48f2b')
  })

  it('薄い文字はキャンセル系ボタンの文字色。地の色で読めなければ本文色を薄めた色', () => {
    expect(convertLegacyTheme(legacyDarkTheme).base.mutedText).toBe('#aaa')
    const unreadable = convertLegacyTheme({
      ...legacyDarkTheme,
      secondary: { ...legacyDarkTheme.secondary, text: '#0d562e' }
    })
    expect(contrastRatio(unreadable.base.mutedText, '#222222')).toBeGreaterThan(
      3
    )
  })

  it('見出しはキャンセル系ボタンの背景色、選択中は決定系ボタンのアクティブ色', () => {
    const theme = convertLegacyTheme(legacyDarkTheme)
    expect(theme.heading.background).toBe('#777')
    expect(theme.accent).toEqual({
      color: '#3b82f6',
      background: '#3b82f6',
      text: '#fff'
    })
  })

  it('エラーの文字は破壊系ボタンの枠線色。地の色で読めなければ別の色にする', () => {
    expect(convertLegacyTheme(legacyDarkTheme).alert.text).toBe('#ef4444')
    const theme = convertLegacyTheme({
      ...legacyDarkTheme,
      danger: { ...legacyDarkTheme.danger, border: '#4440aa' }
    })
    expect(contrastRatio(theme.alert.text, '#222222')).toBeGreaterThan(3)
  })
})

describe('themeToCssVariables', () => {
  it('グループと項目から CSS 変数名を作る', () => {
    const vars = themeToCssVariables(lightTheme)
    expect(vars['--crp-base-muted-text']).toBe(lightTheme.base.mutedText)
    expect(vars['--crp-primary-hover']).toBe(lightTheme.primary.hover)
    expect(vars).not.toHaveProperty('--crp-version')
  })
})
