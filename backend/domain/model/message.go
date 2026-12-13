package model

import (
	"chat-role-play/util/array"
	"context"
	"fmt"
	"time"
	"unicode/utf8"
)

type Messages struct {
	List                []Message
	AllPageCount        uint32
	HasPrePage          bool
	HasNextPage         bool
	CurrentPageNumber   *uint32
	IsDesc              bool
	IsLatest            bool
	LatestUnixTimeMilli uint64
}

type Message struct {
	ID           uint64
	GamePeriodID uint32
	Type         MessageType
	Sender       *MessageSender
	Receiver     *MessageReceiver
	ReplyTo      *MessageReplyTo
	Content      MessageContent
	Time         MessageTime
	Reactions    MessageReactions
	Cutin        *MessageCutin
}

type MessageType int

const (
	MessageTypeTalkNormal MessageType = iota
	MessageTypeMonologue
	MessageTypeSecret
	MessageTypeDescription
	MessageTypeSystemPublic
	MessageTypeSystemPrivate
)

func (mt MessageType) String() string {
	switch mt {
	case MessageTypeTalkNormal:
		return "TalkNormal"
	case MessageTypeMonologue:
		return "Monologue"
	case MessageTypeSecret:
		return "Secret"
	case MessageTypeDescription:
		return "Description"
	case MessageTypeSystemPublic:
		return "SystemPublic"
	case MessageTypeSystemPrivate:
		return "SystemPrivate"
	default:
		return ""
	}
}

func (mt MessageType) IsTalk() bool {
	switch mt {
	case MessageTypeTalkNormal:
		return true
	case MessageTypeMonologue:
		return true
	case MessageTypeSecret:
		return true
	default:
		return false
	}
}
func (mt MessageType) IsSystem() bool {
	switch mt {
	case MessageTypeSystemPublic:
		return true
	case MessageTypeSystemPrivate:
		return true
	default:
		return false
	}
}

func MessageTypeValues() []MessageType {
	return []MessageType{
		MessageTypeTalkNormal,
		MessageTypeMonologue,
		MessageTypeSecret,
		MessageTypeDescription,
		MessageTypeSystemPublic,
		MessageTypeSystemPrivate,
	}
}

// IsEveryoneViewable は、ゲームの状態や閲覧者に関わらず誰でも見られる種別か
func (mt MessageType) IsEveryoneViewable() bool {
	for _, t := range MesssageTypeEveryoneViewableValues() {
		if t == mt {
			return true
		}
	}
	return false
}

func MesssageTypeEveryoneViewableValues() []MessageType {
	return []MessageType{
		MessageTypeTalkNormal,
		MessageTypeDescription,
		MessageTypeSystemPublic,
	}
}

func MessageTypeValueOf(s string) *MessageType {
	return array.Find(MessageTypeValues(), func(mt MessageType) bool {
		return mt.String() == s
	})
}

type MessageSender struct {
	GameParticipantID uint32
	SenderIconID      *uint32
	SenderName        string
	SenderEntryNumber uint32
}

type MessageReceiver struct {
	GameParticipantID   uint32
	ReceiverName        string
	ReceiverEntryNumber uint32
}

type MessageReplyTo struct {
	MessageID         uint64
	GameParticipantID uint32
}

// MessageTextMaxLength は発言本文の上限 (文字数)。画面の入力欄の上限と同じ。
const MessageTextMaxLength = 1000

func AssertMessageText(text string) error {
	if utf8.RuneCountInString(text) > MessageTextMaxLength {
		return NewErrBusiness(fmt.Sprintf("本文は%d文字以内で入力してください", MessageTextMaxLength))
	}
	return nil
}

type MessageContent struct {
	Number            uint32
	Text              string
	IsConvertDisabled bool
}

type MessageTime struct {
	SendAt        time.Time
	UnixtimeMilli uint64
}

type MessageReactions struct {
	ReplyCount             uint32
	FavoriteCount          uint32
	FavoriteParticipantIDs []uint32
}

type MessagesQuery struct {
	IDs                 *[]uint64
	GamePeriodID        *uint32
	Types               *[]MessageType
	SenderIDs           *[]uint32
	RecipientIDs        *[]uint32
	ReplyToMessageID    *uint64
	Keywords            *[]string
	SinceAt             *time.Time
	UntilAt             *time.Time
	OffsetUnixtimeMilli *uint64
	Paging              *PagingQuery
	IncludeMonologue    *bool // 後から埋める
	IncludeSecret       *bool // 後から埋める
}

type DirectMessages struct {
	List                []DirectMessage
	AllPageCount        uint32
	HasPrePage          bool
	HasNextPage         bool
	CurrentPageNumber   *uint32
	IsDesc              bool
	IsLatest            bool
	LatestUnixTimeMilli uint64
}

type DirectMessage struct {
	ID                     uint64
	GameParticipantGroupID uint32
	GamePeriodID           uint32
	Type                   MessageType
	Sender                 *MessageSender
	Content                MessageContent
	Time                   MessageTime
	Reactions              DirectMessageReactions
}

type GameParticipantGroup struct {
	ID                  uint32
	Name                string
	MemberIDs           []uint32
	LatestUnixTimeMilli uint64
}

type GameParticipantGroupsQuery struct {
	GameID                   uint32
	IDs                      *[]uint32
	MemberGroupParticipantID *uint32
}

type DirectMessageReactions struct {
	FavoriteCount          uint32
	FavoriteParticipantIDs []uint32
}

type DirectMessagesQuery struct {
	IDs                    *[]uint64
	GameParticipantGroupID *uint32
	GamePeriodID           *uint32
	Types                  *[]MessageType
	SenderIDs              *[]uint32
	Keywords               *[]string
	SinceAt                *time.Time
	UntilAt                *time.Time
	OffsetUnixtimeMilli    *uint64
	Paging                 *PagingQuery
}

type MessageRepository interface {
	// message
	FindMessages(ctx context.Context, gameID uint32, query MessagesQuery, myself *GameParticipant) (Messages, error)
	FindMessagesLatestUnixTimeMilli(ctx context.Context, gameID uint32, query MessagesQuery, myself *GameParticipant) (uint64, error)
	FindMessage(ctx context.Context, gameID uint32, ID uint64) (*Message, error)
	FindMessageReplies(ctx context.Context, gameID uint32, messageID uint64, myself *GameParticipant) ([]Message, error)
	FindThreadMessages(ctx context.Context, gameID uint32, messageID uint64, myself *GameParticipant) ([]Message, error)
	FindMessageFavoriteGameParticipants(ctx context.Context, gameID uint32, messageID uint64) (GameParticipants, error)
	RegisterMessage(ctx context.Context, gameID uint32, message Message) error
	// FindMessageCutinUsedAtsSince は参加者が since より後にカットインを使った日時を古い順に返す。
	// トランザクション内で呼ぶと、同じ参加者の同時投稿で回数制限をすり抜けないよう参加者の行をロックする。
	FindMessageCutinUsedAtsSince(ctx context.Context, gameParticipantID uint32, since time.Time) ([]time.Time, error)
	RegisterMessageFavorite(ctx context.Context, gameID uint32, messageID uint64, gameParticipantID uint32) error
	DeleteMessageFavorite(ctx context.Context, gameID uint32, messageID uint64, gameParticipantID uint32) error
	// participant group
	FindGameParticipantGroups(ctx context.Context, query GameParticipantGroupsQuery) ([]GameParticipantGroup, error)
	RegisterGameParticipantGroup(ctx context.Context, gameID uint32, group GameParticipantGroup) (*GameParticipantGroup, error)
	UpdateGameParticipantGroup(ctx context.Context, gameID uint32, group GameParticipantGroup) error
	// direct message
	FindDirectMessages(ctx context.Context, gameID uint32, query DirectMessagesQuery) (DirectMessages, error)
	FindDirectMessagesLatestUnixTimeMilli(ctx context.Context, gameID uint32, query DirectMessagesQuery) (uint64, error)
	FindDirectMessage(ctx context.Context, gameID uint32, ID uint64) (*DirectMessage, error)
	FindDirectMessageFavoriteGameParticipants(ctx context.Context, gameID uint32, directMessageID uint64) (GameParticipants, error)
	RegisterDirectMessage(ctx context.Context, gameID uint32, message DirectMessage) error
	RegisterDirectMessageFavorite(ctx context.Context, gameID uint32, directMessageID uint64, gameParticipantID uint32) error
	DeleteDirectMessageFavorite(ctx context.Context, gameID uint32, directMessageID uint64, gameParticipantID uint32) error
}
