import Modal from '../modal/modal'
import PrimaryButton from '../button/primary-button'
import SecondaryButton from '../button/secondary-button'

type Props = {
  login: () => void
  close: () => void
}

export default function SessionExpiredModal({ login, close }: Props) {
  return (
    <Modal
      header='ログインの有効期限切れ'
      close={close}
      hideFooter
      hideOnClickOutside={false}
    >
      <SessionExpiredContent login={login} close={close} />
    </Modal>
  )
}

const SessionExpiredContent = ({ login, close }: Props) => (
  <div>
    <p className='py-2'>
      ログインの有効期限が切れました。
      <br />
      ログインしたまま続けるには、もう一度ログインしてください。
    </p>
    <p className='py-2 text-xs'>
      「ログインする」を押すと、ログイン画面（Auth0）に移動します。ログイン後はこのページに戻ります。
      <br />
      「閉じる」を押すと、ログアウトした状態で閲覧を続けます。
    </p>
    <div className='base-border mt-2 flex justify-end gap-2 border-t pt-2'>
      <SecondaryButton click={close}>閉じる</SecondaryButton>
      <PrimaryButton click={login}>ログインする</PrimaryButton>
    </div>
  </div>
)
