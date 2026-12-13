package db_test

import (
	"chat-role-play/application/app_service"
	"chat-role-play/application/usecase"
	"chat-role-play/domain/dom_service"
	"chat-role-play/domain/model"
	db "chat-role-play/infrastructure/rdb"
	"context"
	"testing"
)

// DM グループのメンバーが、自分のグループの DM を実 DB から取得できることを確認する。
// グループ検索で ID とメンバーを同時に指定すると列名が曖昧になり SQL エラーになっていたため (#52 で混入)、
// fake ではなく実 DB の repository を通して確認する。
func TestFindDirectMessagesByGroupMember(t *testing.T) {
	runInRollbackTx(t, func(ctx context.Context, database db.DB) {
		userRepo := db.NewUserRepository(&database)
		playerRepo := db.NewPlayerRepository(&database)
		signup := func(name string) (*model.User, *model.Player) {
			username := uniqueName(name)
			if _, err := userRepo.Signup(ctx, username); err != nil {
				t.Fatalf("failed to signup: %v", err)
			}
			player, err := playerRepo.FindByUserName(ctx, username)
			if err != nil || player == nil {
				t.Fatalf("failed to find player: %v", err)
			}
			return &model.User{UserName: username}, player
		}
		gmUser, gmPlayer := signup("gm")
		user1, player1 := signup("member1")
		user2, player2 := signup("member2")
		user3, player3 := signup("non-member")

		gameRepo := db.NewGameRepository(&database)
		game, err := gameRepo.RegisterGame(ctx, newGameForFixture(gmPlayer.ID))
		if err != nil || game == nil {
			t.Fatalf("failed to register game: %v", err)
		}
		p1 := registerParticipant(ctx, t, database, game.ID, player1)
		p2 := registerParticipant(ctx, t, database, game.ID, player2)
		registerParticipant(ctx, t, database, game.ID, player3)

		messageRepo := db.NewMessageRepository(&database)
		group, err := messageRepo.RegisterGameParticipantGroup(ctx, game.ID, model.GameParticipantGroup{
			Name:      "group",
			MemberIDs: []uint32{p1.ID, p2.ID},
		})
		if err != nil || group == nil {
			t.Fatalf("failed to register group: %v", err)
		}
		iconID := uint32(1)
		if err := messageRepo.RegisterDirectMessage(ctx, game.ID, model.DirectMessage{
			GameParticipantGroupID: group.ID,
			GamePeriodID:           game.Periods[0].ID,
			Type:                   model.MessageTypeTalkNormal,
			Sender: &model.MessageSender{
				GameParticipantID: p1.ID,
				SenderIconID:      &iconID,
				SenderName:        "member1",
				SenderEntryNumber: p1.EntryNumber,
			},
			Content: model.MessageContent{Text: "hello"},
		}); err != nil {
			t.Fatalf("failed to register direct message: %v", err)
		}

		gmDomainService := dom_service.NewGameMasterDomainService()
		u := usecase.NewMessageUsecase(
			app_service.NewMessageService(messageRepo, nil, nil),
			app_service.NewGameService(gameRepo, db.NewGameParticipantRepository(&database), nil),
			app_service.NewPlayerService(playerRepo, userRepo),
			dom_service.NewMessageDomainService(gmDomainService),
			gmDomainService,
			nil,
			nil,
		)
		query := model.DirectMessagesQuery{
			GameParticipantGroupID: &group.ID,
			Paging:                 &model.PagingQuery{PageSize: 10, PageNumber: 1, Latest: true},
		}

		// メンバーは送信者・受信者とも見られる
		for name, user := range map[string]*model.User{"送信者": user1, "受信者": user2} {
			dms, err := u.FindDirectMessages(ctx, game.ID, query, user)
			if err != nil {
				t.Fatalf("%s: failed to find direct messages: %v", name, err)
			}
			if len(dms.List) != 1 || dms.List[0].Content.Text != "hello" {
				t.Errorf("%s: want 1 DM, got %+v", name, dms.List)
			}
			latest, err := u.FindDirectMessagesLatestUnixTimeMilli(ctx, game.ID, query, user)
			if err != nil {
				t.Fatalf("%s: failed to find latest: %v", name, err)
			}
			if latest == 0 {
				t.Errorf("%s: want latest unixtime > 0", name)
			}
			dm, err := u.FindDirectMessage(ctx, game.ID, dms.List[0].ID, user)
			if err != nil || dm == nil {
				t.Errorf("%s: failed to find direct message: %v", name, err)
			}
		}

		// メンバー以外の参加者・GM 全発言閲覧 OFF の GM は見られない
		for name, user := range map[string]*model.User{"非メンバー": user3, "GM": gmUser} {
			if _, err := u.FindDirectMessages(ctx, game.ID, query, user); err == nil {
				t.Errorf("%s: want forbidden error, got nil", name)
			}
		}
	})
}
