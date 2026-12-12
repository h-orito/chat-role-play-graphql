import { ApolloProvider } from '@apollo/client'
import { useAuth0 } from '@auth0/auth0-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createClient } from './client'
import { getAccessToken } from '../auth/auth0'
import SessionExpiredModal from '../auth/session-expired-modal'

const GraphqlProvider = ({ children }: { children: React.ReactNode }) => {
  const {
    getAccessTokenSilently,
    isAuthenticated,
    isLoading,
    loginWithRedirect,
    logout
  } = useAuth0()
  const [client, setClient] = useState<any>(null)
  const [isSessionExpired, setIsSessionExpired] = useState(false)
  // 「閉じる」を選んだ後は、ログアウト前に作られたクライアントからの
  // リクエストが失敗してもダイアログを出し直さない。再ログインしたら戻す
  const isDismissedRef = useRef(false)
  useEffect(() => {
    if (isAuthenticated) isDismissedRef.current = false
  }, [isAuthenticated])
  const onSessionExpired = useCallback(() => {
    if (isDismissedRef.current) return
    setIsSessionExpired(true)
  }, [])

  useEffect(() => {
    const generateClient = async () => {
      if (isLoading) return
      const generatedClient = await createClient(
        isAuthenticated,
        getAccessTokenSilently,
        onSessionExpired,
        getAccessToken
      )
      setClient(generatedClient)
    }
    generateClient()
  }, [isLoading, isAuthenticated, getAccessTokenSilently, onSessionExpired])

  const relogin = useCallback(() => {
    loginWithRedirect({
      authorizationParams: { redirect_uri: window.location.href }
    })
  }, [loginWithRedirect])

  // ローカルのトークンだけ破棄して未ログイン状態にそろえる。
  // 期限切れのトークンを持ったままだと、リクエストのたびにダイアログが出てしまう
  const continueWithoutLogin = useCallback(async () => {
    isDismissedRef.current = true
    try {
      await logout({ openUrl: false })
    } finally {
      setIsSessionExpired(false)
    }
  }, [logout])

  if (isLoading || !client) return <>Loading...</>

  return (
    <ApolloProvider client={client}>
      {children}
      {isSessionExpired && (
        <SessionExpiredModal login={relogin} close={continueWithoutLogin} />
      )}
    </ApolloProvider>
  )
}

export default GraphqlProvider
