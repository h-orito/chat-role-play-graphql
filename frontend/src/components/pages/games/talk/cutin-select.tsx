import { useRef, useState } from 'react'
import PrimaryButton from '@/components/button/primary-button'
import DangerButton from '@/components/button/danger-button'
import { iso2display } from '@/components/util/datetime/datetime'
import { MessageCutinQuota } from '@/lib/generated/graphql'

// サーバー側の上限 (MessageCutinMaxBytes) と同じ
export const CUTIN_MAX_KBYTE = 500

const allowImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']

export type CutinImage = {
  file: File
  url: string
}

type Props = {
  cutin: CutinImage | null
  setCutin: (cutin: CutinImage | null) => void
  quota: MessageCutinQuota | null
  disabledReason: string | null
  disabled: boolean
}

const loadImageSize = (url: string): Promise<{ w: number; h: number }> =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight })
    img.onerror = reject
    img.src = url
  })

export default function CutinSelect({
  cutin,
  setCutin,
  quota,
  disabledReason,
  disabled
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null!)
  const [errorMessage, setErrorMessage] = useState('')
  const isUsedUp = quota != null && quota.remaining <= 0

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files == null || event.target.files.length === 0) return
    const file = event.target.files[0]
    // 同じファイルを選び直しても onChange が発火するようにする
    event.target.value = ''
    setErrorMessage('')

    if (!allowImageTypes.includes(file.type)) {
      setErrorMessage('png, jpeg, gif, webp のファイルを選択してください')
      return
    }
    if (file.size > CUTIN_MAX_KBYTE * 1024) {
      setErrorMessage(
        `${CUTIN_MAX_KBYTE}KB以下のファイルを選択してください（${Math.ceil(
          file.size / 1024
        )}KB）`
      )
      return
    }
    const url = URL.createObjectURL(file)
    try {
      const { w, h } = await loadImageSize(url)
      if (w <= h) {
        URL.revokeObjectURL(url)
        setErrorMessage('横長の画像を選択してください')
        return
      }
    } catch {
      URL.revokeObjectURL(url)
      setErrorMessage('画像を読み込めませんでした')
      return
    }
    setCutin({ file, url })
  }

  if (disabledReason != null) {
    return (
      <div className='mb-2'>
        <p className='text-xs font-bold'>カットイン</p>
        <p className='muted-text text-xs'>{disabledReason}</p>
      </div>
    )
  }

  return (
    <div className='mb-2'>
      <p className='text-xs font-bold'>カットイン</p>
      {cutin && (
        <img
          className='mb-1 w-full max-w-md rounded-sm'
          src={cutin.url}
          alt='カットイン画像'
        />
      )}
      <input
        type='file'
        accept='image/png,image/jpeg,image/gif,image/webp'
        ref={inputRef}
        onChange={handleFile}
        hidden
      />
      <div className='flex items-center'>
        <PrimaryButton
          className='text-xs'
          click={() => inputRef.current.click()}
          disabled={disabled || isUsedUp}
        >
          {cutin ? '画像を変更' : 'カットイン画像を選択'}
        </PrimaryButton>
        {cutin && (
          <DangerButton
            className='ml-2 text-xs'
            click={() => {
              setErrorMessage('')
              setCutin(null)
            }}
            disabled={disabled}
          >
            外す
          </DangerButton>
        )}
      </div>
      <p className='muted-text mt-1 text-xs'>
        横長の画像のみ・{CUTIN_MAX_KBYTE}KBまで
        {quota && `／24時間であと${quota.remaining}枚（${quota.limit}枚まで）`}
      </p>
      {isUsedUp && quota?.nextAvailableAt && (
        <p className='alert-text text-xs'>
          {iso2display(quota.nextAvailableAt)} から使えます
        </p>
      )}
      {errorMessage && <p className='alert-text text-xs'>{errorMessage}</p>}
    </div>
  )
}
