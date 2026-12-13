import {
  Message,
  NewMessage,
  TalkDocument,
  TalkMutation,
  TalkMutationVariables
} from '@/lib/generated/graphql'
import { useMutation } from '@apollo/client'
import { useEffect, useState } from 'react'
import TalkMessage from '@/components/pages/games/article/message-area/message-area/messages-area/message/talk-message'
import SecondaryButton from '@/components/button/secondary-button'
import PrimaryButton from '@/components/button/primary-button'
import Portal from '@/components/modal/portal'
import { useUserPagingSettings } from '../user-settings'

type Props = {
  preview: Message | null
  dryRunMessage: NewMessage | null
  // 登録前はカットイン画像の URL が無いので、選択中のファイルの blob URL を表示に使う
  cutinPreviewUrl?: string
  talkAreaId: string
  handleCompleted: () => void
  handleCanceled: () => void
}

export default function TalkPreview({
  preview,
  dryRunMessage,
  cutinPreviewUrl,
  talkAreaId,
  handleCompleted,
  handleCanceled
}: Props) {
  const [userPagingSettings] = useUserPagingSettings()
  const previewAreaId = `${talkAreaId}-${
    userPagingSettings.isDesc ? 'top' : 'bottom'
  }-preview`
  useEffect(() => {
    if (userPagingSettings.isDesc) {
      document.querySelector(`#${talkAreaId}-top`)!.scrollIntoView({
        behavior: 'smooth'
      })
    } else {
      document.querySelector(`#${talkAreaId}-bottom`)!.scrollIntoView({
        behavior: 'smooth',
        block: 'end'
      })
    }
    // mount 時のみスクロール（isDesc / talkAreaId の変化には追従しない）
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [talk, { loading }] = useMutation<TalkMutation, TalkMutationVariables>(
    TalkDocument
  )
  const [errorMessage, setErrorMessage] = useState('')
  const doTalk = async () => {
    setErrorMessage('')
    const { errors } = await talk({
      variables: {
        input: dryRunMessage!
      }
    })
    // 失敗したときは入力内容を残したままにする (カットイン画像の回数制限など)
    if (errors != null && errors.length > 0) {
      setErrorMessage(errors[0].message)
      return
    }
    handleCompleted()
  }

  return (
    <Portal target={`#${previewAreaId}`}>
      <div className='accent-border m-4 rounded-md border p-2'>
        <p className='text-xs'>
          以下の内容で発言してよろしいですか？（まだ発言されていません）
        </p>
        <div className='mt-2'>
          <TalkMessage
            message={preview!}
            handleReply={() => {}}
            preview={true}
            cutinPreviewUrl={cutinPreviewUrl}
          />
        </div>
        <div className='mt-4 flex justify-end'>
          <PrimaryButton click={doTalk} disabled={loading}>
            発言する
          </PrimaryButton>
          <SecondaryButton className='ml-2' click={() => handleCanceled()}>
            キャンセル
          </SecondaryButton>
        </div>
        {errorMessage && (
          <p className='alert-text mt-1 text-right text-xs'>{errorMessage}</p>
        )}
      </div>
    </Portal>
  )
}
