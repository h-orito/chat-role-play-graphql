package model

import (
	"bytes"
	"image"
	"image/png"
	"testing"
	"time"
)

func encodePNG(t *testing.T, w, h int) []byte {
	t.Helper()
	var buf bytes.Buffer
	if err := png.Encode(&buf, image.NewRGBA(image.Rect(0, 0, w, h))); err != nil {
		t.Fatal(err)
	}
	return buf.Bytes()
}

func TestNewMessageCutinImage(t *testing.T) {
	cases := []struct {
		name    string
		data    []byte
		wantErr bool
	}{
		{"横長は使える", encodePNG(t, 800, 300), false},
		{"正方形は使えない", encodePNG(t, 300, 300), true},
		{"縦長は使えない", encodePNG(t, 300, 800), true},
		{"画像でないものは使えない", []byte("not an image"), true},
		{"空は使えない", []byte{}, true},
		{"幅が上限を超えるものは使えない", encodePNG(t, MessageCutinMaxPixels+1, 10), true},
		{"上限を超えるものは使えない", append(encodePNG(t, 800, 300), make([]byte, MessageCutinMaxBytes)...), true},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			got, err := NewMessageCutinImage(c.data)
			if c.wantErr {
				if err == nil {
					t.Fatalf("expected error")
				}
				if _, ok := err.(*ErrBusiness); !ok {
					t.Fatalf("expected business error, got %T", err)
				}
				return
			}
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if got.Width != 800 || got.Height != 300 {
				t.Fatalf("unexpected size: %dx%d", got.Width, got.Height)
			}
		})
	}
}

func TestNewMessageCutinQuota(t *testing.T) {
	base := time.Date(2026, 12, 13, 10, 0, 0, 0, time.UTC)
	t.Run("未使用なら上限まで使える", func(t *testing.T) {
		q := NewMessageCutinQuota(nil)
		if q.Remaining != MessageCutinLimitPerWindow || q.NextAvailableAt != nil {
			t.Fatalf("unexpected quota: %+v", q)
		}
	})
	t.Run("1 枚使ったら残り 1 枚", func(t *testing.T) {
		q := NewMessageCutinQuota([]time.Time{base})
		if q.Remaining != 1 || q.NextAvailableAt != nil {
			t.Fatalf("unexpected quota: %+v", q)
		}
	})
	t.Run("上限まで使ったら最も古い使用の 24 時間後から使える", func(t *testing.T) {
		q := NewMessageCutinQuota([]time.Time{base, base.Add(time.Hour)})
		if q.Remaining != 0 || q.NextAvailableAt == nil || !q.NextAvailableAt.Equal(base.Add(24*time.Hour)) {
			t.Fatalf("unexpected quota: %+v", q)
		}
	})
}
