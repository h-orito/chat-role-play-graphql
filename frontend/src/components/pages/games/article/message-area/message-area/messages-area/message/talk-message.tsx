import {
  GameMessageDocument,
  GameMessageQuery,
  GameMessageQueryVariables,
  Message,
  MessageRecipient,
  MessageRepliesDocument,
  MessageRepliesQuery,
  MessageRepliesQueryVariables,
  MessageType
} from '@/lib/generated/graphql'
import Image from 'next/image'
import { ChatBubbleOvalLeftEllipsisIcon } from '@heroicons/react/24/outline'
import { iso2display } from '@/components/util/datetime/datetime'
import { useLazyQuery } from '@apollo/client'
import { memo, useEffect, useState } from 'react'
import FavoriteButton from './favorite-button'
import MessageComponent from './message'
import MessageText from '../../../message-text/message-text'
import {
  useGameValue,
  useMyselfValue,
  useUserDisplaySettingsValue
} from '@/components/pages/games/game-hook'
import Link from 'next/link'
import { base64ToId } from '@/components/graphql/convert'
import { SenderName } from './sender-name'
import { useUserPagingSettings } from '@/components/pages/games/user-settings'

type MessageProps = {
  message: Message
  handleReply: (message: Message) => void
  preview?: boolean
  shouldDisplayReplyTo?: boolean
  // プレビュー時のカットイン画像 (登録前は URL が無いため)
  cutinPreviewUrl?: string
}

export default memo(function TalkMessage({
  message,
  handleReply,
  preview = false,
  shouldDisplayReplyTo = false,
  cutinPreviewUrl
}: MessageProps) {
  const [showReplies, setShowReplies] = useState<boolean>(false)
  const [replies, setReplies] = useState<Message[]>([])
  const messageClass =
    message.content.type === 'TalkNormal'
      ? 'talk-normal'
      : message.content.type === 'Monologue'
      ? 'talk-monologue'
      : message.content.type === 'Description'
      ? 'description'
      : message.content.type === 'Secret'
      ? 'talk-secret'
      : ''
  const imageSizeRatio = useUserDisplaySettingsValue().iconSizeRatio ?? 1
  // 降順表示では下から上へ読むため、カットインを本文の下に置いて昇順と読む順序を揃える
  const [{ isDesc }] = useUserPagingSettings()

  return (
    <div>
      <div className='w-full px-4 py-2'>
        {shouldDisplayReplyTo && message.replyTo && (
          <ReplyToMessage message={message} />
        )}
        {message.sender && (
          <div className='flex text-xs'>
            <p className='muted-text'>#{message.content.number}</p>
            &nbsp;
            <SenderName message={message} preview={preview} />
            <ReceiverName message={message} preview={preview} />
            <p className='muted-text ml-auto'>
              {iso2display(message.time.sendAt)}
            </p>
          </div>
        )}
        {!isDesc && <Cutin message={message} previewUrl={cutinPreviewUrl} />}
        <div className='flex'>
          <div>
            <SenderIcon
              message={message}
              preview={preview}
              imageSizeRatio={imageSizeRatio}
            />
          </div>
          <div className='ml-2 flex-1 text-sm'>
            <div
              className={`message ${messageClass}`}
              style={{
                minHeight: `${message.sender!.icon!.height * imageSizeRatio}px`
              }}
            >
              <MessageText
                rawText={message.content.text}
                isConvertDisabled={message.content.isConvertDisabled}
              />
            </div>
            <div className='flex justify-end pt-1'>
              <div className='flex'>
                <ReplyButton
                  message={message}
                  showReplies={showReplies}
                  setShowReplies={setShowReplies}
                  replies={replies}
                  setReplies={setReplies}
                  handleReply={handleReply}
                  preview={preview}
                />
              </div>
              <div className='ml-8 flex'>
                <FavoriteButton message={message} />
              </div>
            </div>
          </div>
        </div>
        {isDesc && <Cutin message={message} previewUrl={cutinPreviewUrl} />}
      </div>
      {showReplies && <Replies replies={replies} handleReply={handleReply} />}
    </div>
  )
})

// カットイン画像は発言欄の横幅いっぱいに、アイコン・本文とは別の段に表示する。
// 元画像より大きくは引き伸ばさない (PC など広い画面ではぼやけて場所を取りすぎるため中央寄せにする)
const Cutin = ({
  message,
  previewUrl
}: {
  message: Message
  previewUrl?: string
}) => {
  const url = message.cutin?.url ?? previewUrl
  if (message.cutin == null || url == null) return <></>
  return (
    <div className='-mx-4 my-2'>
      <img
        className='mx-auto block h-auto w-full'
        style={{ maxWidth: `${message.cutin.width}px` }}
        src={url}
        width={message.cutin.width}
        height={message.cutin.height}
        alt='カットイン'
        loading='lazy'
      />
    </div>
  )
}

const ReceiverName = ({
  message,
  preview
}: {
  message: Message
  preview: boolean
}) => {
  const game = useGameValue()
  if (!message.receiver || message.content.type !== 'Secret') return <></>
  const name = (
    <p className='link-hover'>
      ENo.{message.receiver!.entryNumber}&nbsp;
      {message.receiver!.name}
    </p>
  )
  if (preview) {
    return (
      <>
        &nbsp;→&nbsp;
        {name}
      </>
    )
  }
  return (
    <>
      &nbsp;→&nbsp;
      <Link
        href={`/games/${base64ToId(game.id)}/profile/${base64ToId(
          message.receiver!.participantId
        )}`}
        target='_blank'
        rel='noreferrer'
      >
        {name}
      </Link>
    </>
  )
}

const SenderIcon = ({
  message,
  preview,
  imageSizeRatio
}: {
  message: Message
  preview: boolean
  imageSizeRatio: number
}) => {
  const game = useGameValue()
  const icon = (
    <Image
      src={message.sender!.icon!.url}
      width={message.sender!.icon!.width * imageSizeRatio}
      height={message.sender!.icon!.height * imageSizeRatio}
      alt='キャラアイコン'
    />
  )

  if (preview) {
    return icon
  }
  return (
    <Link
      href={`/games/${base64ToId(game.id)}/profile/${base64ToId(
        message.sender!.participantId
      )}`}
      target='_blank'
      rel='noreferrer'
    >
      {icon}
    </Link>
  )
}

type ReplyButtonProps = {
  message: Message
  showReplies: boolean
  setShowReplies: React.Dispatch<React.SetStateAction<boolean>>
  replies: Message[]
  setReplies: React.Dispatch<React.SetStateAction<Message[]>>
  handleReply: (message: Message) => void
  preview: boolean
}
const ReplyButton = ({
  message,
  showReplies,
  setShowReplies,
  replies,
  setReplies,
  handleReply,
  preview
}: ReplyButtonProps) => {
  const game = useGameValue()
  const myself = useMyselfValue()
  const [fetchReplies] = useLazyQuery<
    MessageRepliesQuery,
    MessageRepliesQueryVariables
  >(MessageRepliesDocument, { fetchPolicy: 'no-cache' })
  const toggleReplies = async () => {
    if (!showReplies && replies.length === 0) {
      const { data } = await fetchReplies({
        variables: {
          gameId: game.id,
          messageId: message.id
        }
      })
      if (data?.messageReplies == null) return
      setReplies(data.messageReplies as Message[])
    }
    setShowReplies(!showReplies)
  }

  const isDisabled =
    myself == null ||
    preview ||
    (message.content.type === MessageType.Secret &&
      message.sender?.participantId === myself.id)

  return (
    <>
      <button
        className='hover:font-bold'
        onClick={() => handleReply(message)}
        disabled={isDisabled}
      >
        <ChatBubbleOvalLeftEllipsisIcon className='muted-text h-4' />
      </button>
      {message.reactions.replyCount > 0 && (
        <button
          className='pr-2 hover:font-bold'
          onClick={() => toggleReplies()}
        >
          <p className='muted-text ml-1 self-center'>
            {message.reactions.replyCount}
          </p>
        </button>
      )}
    </>
  )
}

type RepliesProps = {
  replies: Message[]
  handleReply: (message: Message) => void
}

const Replies = ({ replies, handleReply }: RepliesProps) => {
  return (
    <div className='ml-8'>
      {replies.map((message: Message) => (
        <MessageComponent
          message={message}
          key={message.id}
          handleReply={handleReply}
          shouldDisplayReplyTo={false}
        />
      ))}
    </div>
  )
}

const ReplyToMessage = ({ message }: { message: Message }) => {
  const game = useGameValue()
  const [replyToMessage, setReplyToMessage] = useState<Message | null>(null)
  // 返信先が見られない発言 (他人の秘話・独り言など) の場合
  const [isReplyToUnavailable, setIsReplyToUnavailable] = useState(false)
  const senderName = game.participants.find(
    (p) => p.id === message.replyTo!.participantId
  )?.name

  const [fetchMessage] = useLazyQuery<
    GameMessageQuery,
    GameMessageQueryVariables
  >(GameMessageDocument, { fetchPolicy: 'no-cache' })
  useEffect(() => {
    const fetch = async () => {
      const { data } = await fetchMessage({
        variables: {
          gameId: game.id,
          messageId: message.replyTo!.messageId
        }
      })
      if (data?.message == null) {
        setIsReplyToUnavailable(true)
        return
      }
      setReplyToMessage(data.message as Message)
    }
    fetch()
    // mount 時のみ返信元メッセージを取得すれば十分なため、fetchMessage は依存に含めない
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (isReplyToUnavailable) {
    return (
      <div className='flex text-xs text-gray-500'>
        <p>返信先の発言は表示できません</p>
      </div>
    )
  }

  if (!replyToMessage) {
    return (
      <div className='flex text-xs text-gray-500'>
        <p>返信先を読み込み中...</p>
      </div>
    )
  }

  const text =
    replyToMessage.content.text.length > 20
      ? `${replyToMessage.content.text.slice(0, 20)}...`
      : replyToMessage.content.text

  return (
    <>
      <div className='flex text-xs text-gray-500'>
        <Link
          href={`/games/${base64ToId(game.id)}/thread/${base64ToId(
            message.id
          )}`}
          target='_blank'
          rel='noreferrer'
        >
          <p>
            →&nbsp;#{replyToMessage.content.number}&nbsp;
            {replyToMessage.sender ? replyToMessage.sender.name : senderName}
            &nbsp;
            {text}
          </p>
        </Link>
      </div>
    </>
  )
}
