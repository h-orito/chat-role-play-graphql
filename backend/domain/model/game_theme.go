package model

import (
	"chat-role-play/util/array"
	"encoding/json"
	"regexp"
)

// gameThemeKeys はゲームのテーマ (配色) に指定できる項目。画面の Theme 型 (frontend/src/components/theme/theme.ts) と同じ。
// "version": 2 を持つテーマはこの形で保存される。
var gameThemeKeys = map[string][]string{
	"base":         {"text", "mutedText", "link", "background", "border"},
	"heading":      {"text", "background"},
	"sidebar":      {"text", "background", "hover"},
	"accent":       {"color", "background", "text"},
	"primary":      {"text", "background", "hover"},
	"secondary":    {"text", "background", "hover"},
	"warning":      {"text", "background", "hover"},
	"danger":       {"text", "background", "hover"},
	"alert":        {"text", "border", "background", "boxText"},
	"notification": {"text", "background", "border"},
}

// legacyGameThemeKeys は version を持たない (2026-12 より前に保存された) テーマの項目。
// 画面では読み込むときに今の項目へ読み替える。
var legacyGameThemeKeys = map[string][]string{
	"base":         {"text", "link", "background", "border"},
	"sidebar":      {"text", "background", "hover"},
	"primary":      {"text", "border", "background", "active"},
	"secondary":    {"text", "border", "background", "active"},
	"warning":      {"text", "border", "background", "active"},
	"danger":       {"text", "border", "background", "active"},
	"notification": {"text", "border", "background", "active"},
}

const gameThemeVersion = 2

var themeColorRegex = regexp.MustCompile(`^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$`)

// AssertGameTheme はゲームのテーマが、決まった項目に色 (#rgb / #rrggbb など) だけを指定した JSON か確認する。
// 未指定 (nil・空文字) は既定のテーマを使うので問題ない。
func AssertGameTheme(theme *string) error {
	if theme == nil || *theme == "" {
		return nil
	}
	invalid := NewErrBusiness("テーマの指定が正しくありません")
	var raw map[string]json.RawMessage
	if err := json.Unmarshal([]byte(*theme), &raw); err != nil || raw == nil {
		return invalid
	}
	keys := legacyGameThemeKeys
	if v, ok := raw["version"]; ok {
		var version int
		if err := json.Unmarshal(v, &version); err != nil || version != gameThemeVersion {
			return invalid
		}
		keys = gameThemeKeys
		delete(raw, "version")
	}
	for groupName, groupJson := range raw {
		groupKeys, ok := keys[groupName]
		if !ok {
			return invalid
		}
		var colors map[string]string
		if err := json.Unmarshal(groupJson, &colors); err != nil || colors == nil {
			return invalid
		}
		for key, color := range colors {
			isKnownKey := array.Any(groupKeys, func(k string) bool { return k == key })
			if !isKnownKey || !themeColorRegex.MatchString(color) {
				return invalid
			}
		}
	}
	return nil
}
