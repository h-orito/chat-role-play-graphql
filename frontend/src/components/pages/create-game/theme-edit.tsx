import { Dispatch, SetStateAction } from 'react'
import Modal from '@/components/modal/modal'
import { useModal } from '@/components/hooks/use-modal'
import { ChromePicker, ColorResult } from 'react-color'
import {
  Theme,
  ThemeGroupName,
  parseGameTheme,
  themeToCssVariables
} from '@/components/theme/theme'

type Props = {
  theme: string | null
  setTheme: Dispatch<SetStateAction<string | null>>
}

type GroupDefinition = {
  name: ThemeGroupName
  label: string
  description: string
  items: Array<{ key: string; label: string }>
}

const buttonItems = [
  { key: 'text', label: '文字' },
  { key: 'background', label: '背景' },
  { key: 'hover', label: 'ホバー時の背景' }
]

const groupDefinitions: GroupDefinition[] = [
  {
    name: 'base',
    label: '通常',
    description: '画面の背景と本文、リンク、枠線や区切り線。',
    items: [
      { key: 'text', label: '文字' },
      { key: 'mutedText', label: '薄い文字' },
      { key: 'link', label: 'リンク' },
      { key: 'background', label: '背景' },
      { key: 'border', label: '枠線' }
    ]
  },
  {
    name: 'heading',
    label: '見出し',
    description: 'パネル（発言欄など）や表の見出し。',
    items: [
      { key: 'text', label: '文字' },
      { key: 'background', label: '背景' }
    ]
  },
  {
    name: 'sidebar',
    label: 'メニュー',
    description: 'サイドバー、上下のメニュー。',
    items: [
      { key: 'text', label: '文字' },
      { key: 'background', label: '背景' },
      { key: 'hover', label: 'ホバー時の背景' }
    ]
  },
  {
    name: 'accent',
    label: '強調',
    description:
      '線は選択中のタブの下線や発言欄の枠、背景と文字は選択中の選択肢やページ番号に使われます。',
    items: [
      { key: 'color', label: '線' },
      { key: 'background', label: '選択中の背景' },
      { key: 'text', label: '選択中の文字' }
    ]
  },
  {
    name: 'primary',
    label: '決定ボタン',
    description: '「発言する」「保存する」など、操作を進めるボタン。',
    items: buttonItems
  },
  {
    name: 'secondary',
    label: 'キャンセルボタン',
    description: '「閉じる」など、操作をやめるボタン。',
    items: buttonItems
  },
  {
    name: 'warning',
    label: '警告ボタン',
    description: '注意して押してほしいボタン。',
    items: buttonItems
  },
  {
    name: 'danger',
    label: '削除ボタン',
    description: '削除や退出など、元に戻せない操作のボタン。',
    items: buttonItems
  },
  {
    name: 'alert',
    label: 'エラー・注意',
    description:
      '文字と枠線は入力エラー、注意書きは参加登録時などに出る注意事項に使われます。',
    items: [
      { key: 'text', label: '文字' },
      { key: 'border', label: '枠線' },
      { key: 'background', label: '注意書きの背景' },
      { key: 'boxText', label: '注意書きの文字' }
    ]
  },
  {
    name: 'notification',
    label: '説明',
    description: 'お知らせや入力欄の説明。',
    items: [
      { key: 'text', label: '文字' },
      { key: 'background', label: '背景' },
      { key: 'border', label: '枠線' }
    ]
  }
]

export default function ThemeEdit({ theme, setTheme }: Props) {
  const currentTheme = parseGameTheme(theme)

  const setColor = (group: ThemeGroupName, key: string, color: string) => {
    const newTheme: Theme = {
      ...currentTheme,
      [group]: { ...currentTheme[group], [key]: color }
    }
    setTheme(JSON.stringify(newTheme))
  }

  return (
    <div className='my-4'>
      <div className='sticky top-0 z-10 py-2'>
        <ThemePreview theme={currentTheme} />
      </div>
      {groupDefinitions.map((group) => (
        <div key={group.name} className='base-border my-4 border-b pb-4'>
          <strong>{group.label}</strong>
          <p className='muted-text text-xs'>{group.description}</p>
          <div className='mt-2 flex flex-wrap justify-center gap-x-4 gap-y-2'>
            {group.items.map((item) => {
              const colors = currentTheme[group.name] as Record<string, string>
              return (
                <div key={item.key} className='flex items-center'>
                  {item.label}:&nbsp;
                  <ColorPicker
                    label={`${group.label}の${item.label}`}
                    color={colors[item.key]}
                    setColor={(c) => setColor(group.name, item.key, c)}
                  />
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

// テーマの色を CSS 変数としてこの中だけに適用し、実際の部品で見た目を確認する
const ThemePreview = ({ theme }: { theme: Theme }) => {
  const stop = (e: React.MouseEvent) => e.preventDefault()
  return (
    <div
      style={themeToCssVariables(theme) as React.CSSProperties}
      className='base-border overflow-hidden rounded-md border text-sm'
    >
      <div className='flex'>
        <div className='sidebar-background sidebar-text w-28 shrink-0 p-2 text-xs'>
          <p className='sidebar-hover rounded-md p-1'>メニュー</p>
          <p className='sidebar-hover rounded-md p-1'>ゲーム設定</p>
        </div>
        <div className='base-background base-text flex-1 space-y-2 p-2'>
          <div className='base-border flex border-b text-xs'>
            <span className='accent-border border-b-2 px-2 py-1'>ホーム</span>
            <span className='px-2 py-1'>自分宛</span>
          </div>
          <div className='base-border overflow-hidden rounded-md border'>
            <div className='heading base-border border-b px-2 py-1'>見出し</div>
            <div className='space-y-1 p-2'>
              <p>
                本文の文字です。<span className='base-link'>リンク</span>
                <span className='muted-text ml-2 text-xs'>
                  #1 2026/12/12 21:00
                </span>
              </p>
              <div className='flex text-xs'>
                <span className='accent-border accent-selected rounded-l-md border px-2 py-1'>
                  選択中
                </span>
                <span className='accent-border rounded-r-md border-y border-r px-2 py-1'>
                  未選択
                </span>
              </div>
              <div className='flex flex-wrap gap-2'>
                <button
                  className='primary-button rounded-md px-3 py-[3px]'
                  onClick={stop}
                >
                  決定
                </button>
                <button
                  className='secondary-button rounded-md px-3 py-[3px]'
                  onClick={stop}
                >
                  キャンセル
                </button>
                <button
                  className='warning-button rounded-md px-3 py-[3px]'
                  onClick={stop}
                >
                  警告
                </button>
                <button
                  className='danger-button rounded-md px-3 py-[3px]'
                  onClick={stop}
                >
                  削除
                </button>
              </div>
              <div className='alert-border rounded-md border px-2 py-1'>
                入力エラーの枠
              </div>
              <p className='alert-text text-xs'>入力エラーの文字</p>
              <p className='alert-background rounded-md p-1 text-xs'>
                注意書き
              </p>
              <p className='notification-background notification-text notification-border rounded-md border p-1 text-xs'>
                説明やお知らせ
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const ColorPicker = ({
  label,
  color,
  setColor
}: {
  label: string
  color: string
  setColor: (c: string) => void
}) => {
  const pickerModal = useModal()
  const handleOpen = (e: React.MouseEvent) => {
    e.preventDefault()
    pickerModal.open()
  }
  return (
    <>
      <button
        className='base-border border bg-white p-0.5'
        onClick={handleOpen}
        aria-label={`${label}を選ぶ`}
      >
        <p className='h-3 w-6' style={{ backgroundColor: color }}></p>
      </button>
      {pickerModal.isOpen && (
        <Modal close={pickerModal.close} hideFooter>
          <PickerArea
            color={color}
            handleChange={(c: ColorResult) => setColor(c.hex)}
          />
        </Modal>
      )}
    </>
  )
}

const PickerArea = ({
  color,
  handleChange
}: {
  color: string
  handleChange: (c: ColorResult) => void
}) => {
  return (
    <div className='flex justify-center'>
      <ChromePicker color={color} onChange={handleChange} />
    </div>
  )
}
