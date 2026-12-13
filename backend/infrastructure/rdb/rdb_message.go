package db

import (
	"chat-role-play/domain/model"
	"time"
)

type Message struct {
	ID                        uint64
	GameID                    uint32
	GamePeriodID              uint32
	SenderGameParticipantID   *uint32
	SenderIconID              *uint32
	SenderName                *string
	SenderEntryNumber         *uint32
	ReceiverGameParticipantID *uint32
	ReceiverName              *string
	ReceiverEntryNumber       *uint32
	ReplyToMessageID          *uint64
	ReplyToGameParticipantID  *uint32
	MessageTypeCode           string
	MessageNumber             uint32
	MessageContent            string
	SendAt                    time.Time
	SendUnixtimeMilli         uint64
	IsConvertDisabled         bool
	ReplyCount                uint32
	FavoriteCount             uint32
	CreatedAt                 time.Time
	UpdatedAt                 time.Time
}

func (m Message) ToModel(favParticipantIDs []uint32, cutin *MessageCutin) *model.Message {
	var sender *model.MessageSender
	if m.SenderGameParticipantID != nil {
		sender = &model.MessageSender{
			GameParticipantID: *m.SenderGameParticipantID,
			SenderIconID:      m.SenderIconID,
			SenderName:        *m.SenderName,
			SenderEntryNumber: *m.SenderEntryNumber,
		}
	}
	var receiver *model.MessageReceiver
	if m.ReceiverGameParticipantID != nil {
		receiver = &model.MessageReceiver{
			GameParticipantID:   *m.ReceiverGameParticipantID,
			ReceiverName:        *m.ReceiverName,
			ReceiverEntryNumber: *m.ReceiverEntryNumber,
		}
	}
	var replyTo *model.MessageReplyTo
	if m.ReplyToMessageID != nil {
		replyTo = &model.MessageReplyTo{
			MessageID:         *m.ReplyToMessageID,
			GameParticipantID: *m.ReplyToGameParticipantID,
		}
	}
	var mc *model.MessageCutin
	if cutin != nil {
		mc = cutin.ToModel()
	}
	return &model.Message{
		ID:           m.ID,
		Cutin:        mc,
		GamePeriodID: m.GamePeriodID,
		Type:         *model.MessageTypeValueOf(m.MessageTypeCode),
		Sender:       sender,
		Receiver:     receiver,
		ReplyTo:      replyTo,
		Content: model.MessageContent{
			Number:            m.MessageNumber,
			Text:              m.MessageContent,
			IsConvertDisabled: m.IsConvertDisabled,
		},
		Time: model.MessageTime{
			SendAt:        m.SendAt,
			UnixtimeMilli: m.SendUnixtimeMilli,
		},
		Reactions: model.MessageReactions{
			ReplyCount:             m.ReplyCount,
			FavoriteCount:          m.FavoriteCount,
			FavoriteParticipantIDs: favParticipantIDs,
		},
	}
}

type MessageReply struct {
	ID             uint64
	GameID         uint32
	MessageID      uint64
	ReplyMessageID uint64
	CreatedAt      time.Time
	UpdatedAt      time.Time
}

func (MessageReply) TableName() string {
	return "message_replies"
}

type MessageFavorite struct {
	ID                uint64
	GameID            uint32
	MessageID         uint64
	GameParticipantID uint32
	CreatedAt         time.Time
	UpdatedAt         time.Time
}

type DirectMessage struct {
	ID                      uint64
	GameID                  uint32
	GameParticipantGroupID  uint32
	GamePeriodID            uint32
	SenderGameParticipantID *uint32
	SenderIconID            *uint32
	SenderName              *string
	SenderEntryNumber       *uint32
	MessageTypeCode         string
	MessageNumber           uint32
	MessageContent          string
	SendAt                  time.Time
	SendUnixtimeMilli       uint64
	IsConvertDisabled       bool
	FavoriteCount           uint32
	CreatedAt               time.Time
	UpdatedAt               time.Time
}

func (m DirectMessage) ToModel(favParticipantIDs []uint32) *model.DirectMessage {
	var sender *model.MessageSender
	if m.SenderGameParticipantID != nil {
		sender = &model.MessageSender{
			GameParticipantID: *m.SenderGameParticipantID,
			SenderIconID:      m.SenderIconID,
			SenderName:        *m.SenderName,
			SenderEntryNumber: *m.SenderEntryNumber,
		}
	}
	return &model.DirectMessage{
		ID:                     m.ID,
		GameParticipantGroupID: m.GameParticipantGroupID,
		GamePeriodID:           m.GamePeriodID,
		Type:                   *model.MessageTypeValueOf(m.MessageTypeCode),
		Sender:                 sender,
		Content: model.MessageContent{
			Number:            m.MessageNumber,
			Text:              m.MessageContent,
			IsConvertDisabled: m.IsConvertDisabled,
		},
		Time: model.MessageTime{
			SendAt:        m.SendAt,
			UnixtimeMilli: m.SendUnixtimeMilli,
		},
		Reactions: model.DirectMessageReactions{
			FavoriteCount:          m.FavoriteCount,
			FavoriteParticipantIDs: favParticipantIDs,
		},
	}
}

type DirectMessageFavorite struct {
	ID                uint64
	GameID            uint32
	DirectMessageID   uint64
	GameParticipantID uint32
	CreatedAt         time.Time
	UpdatedAt         time.Time
}

type GameParticipantGroup struct {
	ID                       uint32
	GameID                   uint32
	GameParticipantGroupName string
	CreatedAt                time.Time
	UpdatedAt                time.Time
}

func (g GameParticipantGroup) ToModel(
	gameParticipantIDs []uint32,
	latestUnixTimeMilli uint64,
) *model.GameParticipantGroup {
	return &model.GameParticipantGroup{
		ID:                  g.ID,
		Name:                g.GameParticipantGroupName,
		MemberIDs:           gameParticipantIDs,
		LatestUnixTimeMilli: latestUnixTimeMilli,
	}
}

type GameParticipantGroupMember struct {
	ID                     uint32
	GameParticipantGroupID uint32
	GameParticipantID      uint32
	CreatedAt              time.Time
	UpdatedAt              time.Time
}

type MessageCutin struct {
	ID                uint64
	GameID            uint32
	MessageID         uint64
	GameParticipantID uint32
	CutinImageURL     string
	Width             uint32
	Height            uint32
	CreatedAt         time.Time
	UpdatedAt         time.Time
}

func (c MessageCutin) ToModel() *model.MessageCutin {
	return &model.MessageCutin{
		ImageURL: c.CutinImageURL,
		Width:    c.Width,
		Height:   c.Height,
	}
}
