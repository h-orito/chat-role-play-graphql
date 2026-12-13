type Props = {
  click: () => void
  children: React.ReactNode
  className?: string
  disabled?: boolean
}

export default function DangerButton({
  click,
  children,
  className,
  disabled
}: Props) {
  return (
    <button
      type='button'
      className={`${className ?? ''} danger-button rounded-md px-4 py-[5px]`}
      onClick={() => click()}
      disabled={disabled}
    >
      {children}
    </button>
  )
}
