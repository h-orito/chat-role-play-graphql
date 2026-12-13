package dom_service

import (
	"chat-role-play/domain/model"
	"testing"
)

func TestAssertRegisterMessageCutin(t *testing.T) {
	s := NewMessageDomainService(NewGameMasterDomainService())
	charaID := uint32(1)
	original := model.GameParticipant{ID: 1}
	charachip := model.GameParticipant{ID: 2, CharaID: &charaID}
	available := model.MessageCutinQuota{Remaining: 1, Limit: model.MessageCutinLimitPerWindow}
	exhausted := model.MessageCutinQuota{Remaining: 0, Limit: model.MessageCutinLimitPerWindow}

	cases := []struct {
		name        string
		myself      model.GameParticipant
		messageType model.MessageType
		quota       model.MessageCutinQuota
		wantErr     bool
	}{
		{"通常発言は使える", original, model.MessageTypeTalkNormal, available, false},
		{"独り言は使えない", original, model.MessageTypeMonologue, available, true},
		{"秘話は使えない", original, model.MessageTypeSecret, available, true},
		{"ト書きは使えない", original, model.MessageTypeDescription, available, true},
		{"キャラチップ参加は使えない", charachip, model.MessageTypeTalkNormal, available, true},
		{"回数を使い切ったら使えない", original, model.MessageTypeTalkNormal, exhausted, true},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			err := s.AssertRegisterMessageCutin(c.myself, c.messageType, c.quota)
			if (err != nil) != c.wantErr {
				t.Fatalf("wantErr=%v, got %v", c.wantErr, err)
			}
		})
	}
}
