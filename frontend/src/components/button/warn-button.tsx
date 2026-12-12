type Props = {
  click: () => void
  children: React.ReactNode
}

export default function WarnButton({ click, children }: Props) {
  return (
    <button
      type='button'
      className='warning-button rounded-md px-4 py-[5px]'
      onClick={() => click()}
    >
      {children}
    </button>
  )
}
