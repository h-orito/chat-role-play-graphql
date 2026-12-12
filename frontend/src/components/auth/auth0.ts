// トークンを更新できない（ログインセッション切れ）ときに返るエラーコード
const SESSION_EXPIRED_ERRORS = [
  'login_required',
  'missing_refresh_token',
  'invalid_grant'
]

export const getAccessToken = async (
  isAuthenticated: boolean,
  getAccessTokenSilently: () => Promise<string>,
  onSessionExpired: () => void
) => {
  if (!isAuthenticated) return null

  try {
    return await getAccessTokenSilently()
  } catch (error: unknown) {
    const authError = error as { error?: string }
    if (authError.error && SESSION_EXPIRED_ERRORS.includes(authError.error)) {
      // いきなり Auth0 の画面へ遷移すると利用者を驚かせるため、
      // ここでは通知だけして未ログインとしてリクエストを続ける。
      // 再ログインするかどうかは案内ダイアログで利用者に選んでもらう
      onSessionExpired()
      return null
    }
    throw error
  }
}
