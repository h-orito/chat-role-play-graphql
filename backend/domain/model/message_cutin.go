package model

import (
	"bytes"
	"fmt"
	"image"
	_ "image/gif"
	_ "image/jpeg"
	_ "image/png"
	"time"

	_ "golang.org/x/image/webp"
)

// MessageCutin は発言と一緒に表示するカットイン画像。
type MessageCutin struct {
	// 登録前 (プレビュー) は空文字
	ImageURL string
	Width    uint32
	Height   uint32
}

const (
	// MessageCutinMaxBytes はカットイン画像 1 枚あたりのファイルサイズ上限。
	MessageCutinMaxBytes = 500 * 1024
	// MessageCutinLimitPerWindow は 1 参加者が MessageCutinWindow の間に使えるカットインの枚数。
	MessageCutinLimitPerWindow = 2
	// MessageCutinMaxPixels はカットイン画像の幅・高さの上限 (ファイルサイズが小さくても巨大な画像を表示させないため)。
	MessageCutinMaxPixels = 4096
	// MessageCutinWindow は回数制限を数える期間。
	MessageCutinWindow = 24 * time.Hour
)

// MessageCutinImage は投稿時に受け取ったカットイン画像ファイル。
type MessageCutinImage struct {
	Data   []byte
	Width  uint32
	Height uint32
}

// NewMessageCutinImage は画像ファイルを検証して MessageCutinImage を作る。
// 500KB 以下・幅高さ 4096px 以下で、横長 (幅 > 高さ) の png / jpeg / gif / webp だけを受け付ける。
func NewMessageCutinImage(data []byte) (*MessageCutinImage, error) {
	if len(data) == 0 {
		return nil, NewErrBusiness("カットイン画像が空です")
	}
	if len(data) > MessageCutinMaxBytes {
		return nil, NewErrBusiness(fmt.Sprintf("カットイン画像は%dKB以下にしてください", MessageCutinMaxBytes/1024))
	}
	cfg, _, err := image.DecodeConfig(bytes.NewReader(data))
	if err != nil {
		return nil, NewErrBusiness("カットイン画像は png / jpeg / gif / webp のいずれかにしてください")
	}
	if cfg.Width > MessageCutinMaxPixels || cfg.Height > MessageCutinMaxPixels {
		return nil, NewErrBusiness(fmt.Sprintf("カットイン画像の幅・高さは%dpx以下にしてください", MessageCutinMaxPixels))
	}
	if cfg.Width <= cfg.Height {
		return nil, NewErrBusiness("カットイン画像は横長の画像にしてください")
	}
	return &MessageCutinImage{
		Data:   data,
		Width:  uint32(cfg.Width),
		Height: uint32(cfg.Height),
	}, nil
}

// MessageCutinQuota は参加者がカットインをあと何枚使えるか。
type MessageCutinQuota struct {
	Remaining uint32
	Limit     uint32
	// Remaining が 0 のとき、次に使えるようになる日時
	NextAvailableAt *time.Time
}

// NewMessageCutinQuota は直近の使用日時 (MessageCutinWindow 内、古い順) から残り枚数を計算する。
func NewMessageCutinQuota(usedAtsInWindow []time.Time) MessageCutinQuota {
	used := uint32(len(usedAtsInWindow))
	if used < MessageCutinLimitPerWindow {
		return MessageCutinQuota{
			Remaining: MessageCutinLimitPerWindow - used,
			Limit:     MessageCutinLimitPerWindow,
		}
	}
	// 上限まで使っているときは、上限を下回るのに必要な分だけ古いものが期間外に出る時刻
	next := usedAtsInWindow[used-MessageCutinLimitPerWindow].Add(MessageCutinWindow)
	return MessageCutinQuota{
		Remaining:       0,
		Limit:           MessageCutinLimitPerWindow,
		NextAvailableAt: &next,
	}
}
