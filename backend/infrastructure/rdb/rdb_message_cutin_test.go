package db_test

import (
	"chat-role-play/domain/model"
	db "chat-role-play/infrastructure/rdb"
	"context"
	"testing"
	"time"
)

func TestMessageCutin(t *testing.T) {
	runInRollbackTx(t, func(ctx context.Context, database db.DB) {
		f := newFixture(ctx, t, database)
		repo := db.NewMessageRepository(&database)
		since := time.Now().Add(-time.Minute)

		register := func(p *model.GameParticipant, cutin *model.MessageCutin) {
			t.Helper()
			if err := repo.RegisterMessage(ctx, f.game.ID, model.Message{
				GamePeriodID: f.game.Periods[0].ID,
				Type:         model.MessageTypeTalkNormal,
				Sender:       &model.MessageSender{GameParticipantID: p.ID, SenderName: p.Name},
				Content:      model.MessageContent{Text: "test"},
				Cutin:        cutin,
			}); err != nil {
				t.Fatalf("failed to register message: %v", err)
			}
		}
		register(f.participant, &model.MessageCutin{ImageURL: "https://example.com/a.png", Width: 800, Height: 300})
		register(f.participant, nil)
		register(f.participant2, &model.MessageCutin{ImageURL: "https://example.com/b.png", Width: 640, Height: 360})

		messages, err := repo.FindMessages(ctx, f.game.ID, model.MessagesQuery{}, nil)
		if err != nil || len(messages.List) != 3 {
			t.Fatalf("failed to find messages: %v %d", err, len(messages.List))
		}
		first := messages.List[0]
		if first.Cutin == nil || first.Cutin.ImageURL != "https://example.com/a.png" || first.Cutin.Width != 800 || first.Cutin.Height != 300 {
			t.Fatalf("unexpected cutin: %+v", first.Cutin)
		}
		if messages.List[1].Cutin != nil {
			t.Fatalf("message without cutin has cutin: %+v", messages.List[1].Cutin)
		}

		single, err := repo.FindMessage(ctx, f.game.ID, messages.List[2].ID)
		if err != nil || single == nil || single.Cutin == nil || single.Cutin.ImageURL != "https://example.com/b.png" {
			t.Fatalf("unexpected single message cutin: %v %+v", err, single)
		}

		usedAts, err := repo.FindMessageCutinUsedAtsSince(ctx, f.participant.ID, since)
		if err != nil || len(usedAts) != 1 {
			t.Fatalf("unexpected used ats: %v %v", err, usedAts)
		}
		usedAts, err = repo.FindMessageCutinUsedAtsSince(ctx, f.participant.ID, usedAts[0])
		if err != nil || len(usedAts) != 0 {
			t.Fatalf("used at equal to since should be excluded: %v %v", err, usedAts)
		}
		usedAts, err = repo.FindMessageCutinUsedAtsSince(ctx, f.participant.ID, time.Now().Add(time.Minute))
		if err != nil || len(usedAts) != 0 {
			t.Fatalf("used ats before since should be excluded: %v %v", err, usedAts)
		}
	})
}
