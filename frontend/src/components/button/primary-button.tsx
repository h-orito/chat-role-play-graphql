type Props = {
  click?: () => void
  disabled?: boolean
  children: React.ReactNode
  className?: string
}

export default function PrimaryButton({
  click,
  disabled,
  children,
  className
}: Props) {
  return (
    <button
      type='button'
      className={`${className ?? ''} primary-button rounded-md px-4 py-[5px]`}
      onClick={() => click?.()}
      disabled={disabled}
    >
      {children}
    </button>
  )
}
