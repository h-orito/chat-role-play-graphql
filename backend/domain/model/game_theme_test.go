package model_test

import (
	"chat-role-play/domain/model"
	"testing"
)

func TestAssertGameTheme(t *testing.T) {
	// 2026-12 より前のテーマ編集で作られていた形 (当時の lightTheme を JSON にしたもの)
	legacy := `{"base":{"text":"#374151","link":"#3b82f6","background":"#fff","border":"#d1d5db"},` +
		`"sidebar":{"text":"#374151","background":"#fff","hover":"#e2e8f0"},` +
		`"primary":{"text":"#374151","border":"#3b82f6","background":"#dbeafe","active":"#93c5fd"},` +
		`"secondary":{"text":"#6b7280","border":"#6b7280","background":"#f3f4f6","active":"#d1d5db"},` +
		`"warning":{"text":"#000","border":"#eab308","background":"#fef9c3","active":"#fde047"},` +
		`"danger":{"text":"#000","border":"#ef4444","background":"#fee2e2","active":"#fca5a5"},` +
		`"notification":{"text":"#000","border":"#f3f3f6","background":"#f3f3f6","active":"#eee"}}`
	// 画面のテーマ編集で作られる形 (lightTheme を JSON にしたもの)
	light := `{"version":2,"base":{"text":"#374151","mutedText":"#6b7280","link":"#2563eb","background":"#ffffff","border":"#d1d5db"},` +
		`"heading":{"text":"#374151","background":"#f3f4f6"},` +
		`"sidebar":{"text":"#374151","background":"#ffffff","hover":"#e2e8f0"},` +
		`"accent":{"color":"#3b82f6","background":"#3b82f6","text":"#ffffff"},` +
		`"primary":{"text":"#ffffff","background":"#3b82f6","hover":"#2563eb"},` +
		`"secondary":{"text":"#374151","background":"#e5e7eb","hover":"#d1d5db"},` +
		`"warning":{"text":"#422006","background":"#facc15","hover":"#eab308"},` +
		`"danger":{"text":"#ffffff","background":"#ef4444","hover":"#dc2626"},` +
		`"alert":{"text":"#dc2626","border":"#ef4444","background":"#fee2e2","boxText":"#7f1d1d"},` +
		`"notification":{"text":"#374151","background":"#f3f4f6","border":"#f3f4f6"}}`
	str := func(s string) *string { return &s }
	cases := []struct {
		name  string
		theme *string
		ok    bool
	}{
		{"未指定", nil, true},
		{"空文字", str(""), true},
		{"画面で作られるテーマ", str(light), true},
		{"以前の形式のテーマ", str(legacy), true},
		{"以前の形式に今の項目", str(`{"base":{"mutedText":"#fff"}}`), false},
		{"今の形式に以前の項目", str(`{"version":2,"primary":{"active":"#fff"}}`), false},
		{"今の形式の一部だけ", str(`{"version":2,"heading":{"text":"#fff"}}`), true},
		{"知らない version", str(`{"version":3,"base":{"text":"#fff"}}`), false},
		{"version が文字列", str(`{"version":"2","base":{"text":"#fff"}}`), false},
		{"null", str(`null`), false},
		{"グループが null", str(`{"base":null}`), false},
		{"一部の項目だけ", str(`{"base":{"text":"#FFFFFF"}}`), true},
		{"透明度つき", str(`{"base":{"text":"#ffffff80","link":"#fff8"}}`), true},
		{"JSON でない", str(`red`), false},
		{"色以外の値", str(`{"base":{"text":"red"}}`), false},
		{"CSS を閉じる値", str(`{"base":{"text":"red}body{display:none"}}`), false},
		{"末尾に余計な文字", str(`{"base":{"text":"#fff;"}}`), false},
		{"知らない項目", str(`{"base":{"font":"#fff"}}`), false},
		{"知らないグループ", str(`{"header":{"text":"#fff"}}`), false},
		{"値が文字列でない", str(`{"base":{"text":1}}`), false},
		{"グループがオブジェクトでない", str(`{"base":"#fff"}`), false},
	}
	for _, c := range cases {
		err := model.AssertGameTheme(c.theme)
		if c.ok && err != nil {
			t.Errorf("%s: unexpected error %v", c.name, err)
		}
		if !c.ok && err == nil {
			t.Errorf("%s: want error", c.name)
		}
	}
}
