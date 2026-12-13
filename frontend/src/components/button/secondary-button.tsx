type Props = {
  click: () => void
  children: React.ReactNode
  className?: string
}

export default function SecondaryButton({ click, children, className }: Props) {
  return (
    <button
      type='button'
      className={`${className ?? ''} secondary-button rounded-md px-4 py-[5px]`}
      onClick={() => click()}
    >
      {children}
    </button>
  )
}
