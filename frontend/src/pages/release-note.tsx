import PageHeader from '@/components/pages/page-header'
import Head from 'next/head'
import Link from 'next/link'

export default function CreateGame() {
  return (
    <main className='w-full lg:flex lg:justify-center'>
      <Head>
        <title>ロールをプレイ！ | 更新履歴</title>
      </Head>
      <article className='min-h-screen w-full text-center lg:w-[960px] lg:justify-center lg:border-x lg:border-gray-300'>
        <PageHeader href='/' header='更新履歴' />
        <div className='p-4'>
          <div className='my-4 bg-red-200 px-4 py-2'>
            <div className='flex border-b border-gray-500'>
              <p className='font-bold'>既知の不具合</p>
              <p className='ml-auto mt-auto text-xs text-gray-500'>
                2023/09/11
              </p>
            </div>
            <ul className='list-inside list-disc py-2 text-left text-xs'>
              <li>なし</li>
            </ul>
          </div>

          <hr />

          <ReleaseContent label='機能拡張' date='2026/12/13'>
            <li>
              追加:
              通常発言にカットイン画像を付けられるようにしました。発言欄の横幅いっぱいに表示されます。横長の画像のみで、自動で
              WebP
              に変換して500KB以内に縮小します。ゲームごとに24時間で2枚まで使えます（キャラチップで参加している場合は使えません）。表示順を降順にしている場合は本文の下に表示します
            </li>
            <li>
              改善:
              ボタンを角を丸めた塗りのデザインに変更。ライト・ダークテーマの配色も見直しました
            </li>
            <li>
              改善:
              オリジナルテーマで設定できる色を「どこに使う色か」で分け直し、見出し・薄い文字・選択中の項目・注意書きなどの色も設定できるよう変更。テーマ編集画面に配色のプレビューを追加しました。設定済みのテーマは、これまでの見た目に近い配色に自動で読み替えます（ボタンの文字が背景色で読みにくい場合などは、読みやすい色に変わります）
            </li>
          </ReleaseContent>

          <ReleaseContent label='機能拡張' date='2026/12/12'>
            <li>
              改善:
              ログインの有効期限が切れたとき、いきなりログイン画面へ移動せず、案内ダイアログを表示するよう変更。再ログインするか、ログアウトした状態で閲覧を続けるかを選べます
            </li>
          </ReleaseContent>

          <ReleaseContent label='機能拡張' date='2026/09/01'>
            <li>
              改善: 年齢制限が R18 / R18G のゲームでは広告を表示しないよう変更
            </li>
          </ReleaseContent>

          <ReleaseContent label='機能拡張' date='2026/05/14'>
            <li>
              改善:
              ゲーム画面のメッセージ下に「参加登録」パネルを追加（未参加かつ参加可能なステータスの場合のみ表示）。未ログインの場合はログイン案内を表示。左メニューの参加登録ボタンは廃止
            </li>
          </ReleaseContent>

          <ReleaseContent label='機能拡張' date='2026/05/13'>
            <li>
              追加: ゲームの公開設定（公開/非公開）を追加。非公開設定の
              ゲームは終了/中止になるまでトップページや一覧に表示されません（URL
              直リンクは引き続き閲覧可能）
            </li>
            <li>
              追加: ゲーム設定に「GMの発言閲覧範囲」を追加。「全て閲覧可」に
              すると GM は他参加者の独り言・秘話・自分が属していないグループの
              DM
              を含む全ての発言を閲覧できます（ゲーム概要にも表示され参加者にも分かります）
            </li>
          </ReleaseContent>

          <ReleaseContent label='性能改善' date='2026/05/12'>
            <li>
              改善:
              画面遷移やタブ切り替え時にキャッシュから即座に表示し、背景で最新化するよう変更（メッセージ系は従来どおり都度取得）
            </li>
            <li>
              修正:
              キャラチップを選択して参加登録した際に、通常画像のアイコンが自動でプロフィールアイコンに設定されるよう変更
            </li>
          </ReleaseContent>

          <ReleaseContent label='不具合修正' date='2026/05/11'>
            <li>
              修正:
              プロフィール画像/ゲームキャッチ画像の削除ボタンを押して更新しても画像が消えない不具合を修正
            </li>
            <li>
              変更:
              発言抽出のリセットボタンで、条件クリアと同時に再抽出も実行するよう変更
            </li>
            <li>
              修正:
              ダイレクトメッセージの発言パネルを下部固定にすると左右が見切れる不具合を修正
            </li>
            <li>
              変更: 発言パネル下部固定時の高さをスマホ 30vh / PC 35vh に調整（PC
              は従来上限なしのため大きく占有していた）
            </li>
            <li>
              修正: 投げ銭モーダルの Amazon アソシエイトを iframe
              からテキストリンクに変更（iframe 形式が Amazon
              側で非対応となったため）
            </li>
            <li>
              修正:
              スマホでアイコン並び替え時に上下方向への入れ替えができない不具合を修正
            </li>
          </ReleaseContent>

          <ReleaseContent label='メンテナンス' date='2026/05/09'>
            <li>今後の変更に向けて大リファクタリング大会を実施中</li>
          </ReleaseContent>

          <ReleaseContent label='UI改修/機能拡張' date='2024/03/05'>
            <li>UI変更: 会話ツリー閲覧機能を追加</li>
            <li>
              仕様変更:
              最初のアイコンアップロードを自動的にプロフィールアイコンとして登録するよう変更
            </li>
          </ReleaseContent>

          <ReleaseContent label='UI改修/機能拡張' date='2024/02/29'>
            <li>UI変更: 各種発言欄をメッセージ下部に変更</li>
            <li>
              UI変更:
              タブをホーム/フォロー中/検索/DMからホーム/自分宛/DMに変更（検索はホームとDMの最上部最下部ボタンの横に変更）
            </li>
            <li>UI変更: 発言プレビューをマンション風に変更</li>
            <li>UI変更: プロフィールを別タブで開くよう変更</li>
            <li>機能拡張: 発言抽出の入力補助</li>
            <li>機能拡張: 発言抽出を別タブで開けるよう機能追加</li>
          </ReleaseContent>

          <ReleaseContent label='不具合修正' date='2024/01/13'>
            <li>
              修正:
              時間切れでログアウト状態になっている際、ログイン状態のような挙動になっている不具合を修正
            </li>
            <li>
              修正:
              時間経過でエピローグに遷移したあと開催中に戻すと期間が無限増殖する不具合を修正
            </li>
          </ReleaseContent>

          <ReleaseContent label='機能追加' date='2024/01/13'>
            <li>追加: 発言検索条件に「宛先」を追加</li>
          </ReleaseContent>

          <ReleaseContent label='機能追加' date='2024/01/12'>
            <li>変更: アイコンアップロードを複数枚選択できるよう変更</li>
            <li>
              追加:
              アイコンを1.5倍/2倍の大きさで表示できるようユーザー設定を追加
            </li>
          </ReleaseContent>

          <ReleaseContent label='機能追加' date='2024/01/11'>
            <li>変更: 発言欄を最下部固定</li>
          </ReleaseContent>

          <ReleaseContent label='機能追加' date='2024/01/04'>
            <li>追加: 最上部へ、最下部へボタンを追加</li>
          </ReleaseContent>

          <ReleaseContent label='機能追加' date='2023/11/29'>
            <li>追加: ゲームのキャッチ画像、紹介文を追加</li>
          </ReleaseContent>

          <ReleaseContent label='機能追加' date='2023/10/03'>
            <li>追加: 期間削除機能を追加</li>
            <li>追加: 発言種別に秘話を追加</li>
          </ReleaseContent>

          <ReleaseContent label='機能追加' date='2023/09/25'>
            <li>
              追加: ユーザープロフィール設定に「プレイヤー情報を公開する」を追加
            </li>
          </ReleaseContent>

          <ReleaseContent label='機能追加' date='2023/09/20'>
            <li>追加: ゲーム設定にゲームオリジナルテーマ設定を追加</li>
          </ReleaseContent>

          <ReleaseContent label='機能追加' date='2023/09/17'>
            <li>追加: ユーザー設定にテーマ変更機能を追加（ライト、ダーク）</li>
          </ReleaseContent>

          <ReleaseContent label='不具合修正' date='2023/09/16'>
            <li>
              不具合修正: ブラウザを閉じるとユーザー設定が初期化される不具合修正
            </li>
            <li>
              不具合修正:
              キーワード通知でキーワードが含まれていなくても通知される不具合修正
            </li>
            <li>
              不具合修正: 昇順指定のとき時系列順に表示されていない不具合を修正
            </li>
          </ReleaseContent>

          <ReleaseContent label='機能追加' date='2023/09/15'>
            <li>
              追加:
              （参加者限定）ユーザー設定にゲーム開始Discord通知、リプライ通知、DM通知、キーワード通知設定を追加
            </li>
          </ReleaseContent>

          <ReleaseContent label='仕様変更' date='2023/09/14'>
            <li>仕様変更: 自分以外のフォロー/フォロワーが見えないように変更</li>
          </ReleaseContent>

          <ReleaseContent label='機能追加' date='2023/09/13'>
            <li>追加: ユーザー設定に1ページあたりの表示件数と昇順降順を追加</li>
          </ReleaseContent>

          <ReleaseContent label='機能追加' date='2023/09/12'>
            <li>追加: 募集範囲、年齢制限ラベルを追加</li>
          </ReleaseContent>

          <ReleaseContent label='機能追加' date='2023/08/27'>
            <li>追加: 退出機能を追加</li>
          </ReleaseContent>

          <ReleaseContent label='機能追加' date='2023/08/25'>
            <li>追加: 返信機能を追加</li>
          </ReleaseContent>

          <ReleaseContent label='機能追加' date='2023/08/24'>
            <li>追加: ランダムキーワードを追加</li>
          </ReleaseContent>

          <ReleaseContent label='機能追加' date='2023/08/18'>
            <li>追加: 発言種別にト書きを追加</li>
          </ReleaseContent>

          <ReleaseContent label='機能追加' date='2023/08/17'>
            <li>追加: エピローグの概念を追加</li>
            <li>追加: 発言種別に独り言を追加</li>
          </ReleaseContent>

          <ReleaseContent label='機能追加' date='2023/08/16'>
            <li>追加: キャラチップ利用</li>
          </ReleaseContent>

          <ReleaseContent label='修正・機能追加' date='2023/08/13'>
            <li>
              不具合修正:
              Safariでサイト越えトラッキングを許可していない場合、リロードするとログアウト状態になる問題に対応
            </li>
            <li>
              不具合修正:
              期間の「分」を設定して保存し再度ゲーム設定画面を開くと「時間」に小数で表示される不具合を修正
            </li>
            <li>追加: GM機能「ステータス・期間変更」追加</li>
          </ReleaseContent>

          <ReleaseContent label='修正・機能追加' date='2023/08/12'>
            <li>
              不具合修正:
              5ページを超えるとページングの動作がおかしくなっていたのを修正
            </li>
            <li>
              追加:{' '}
              <Link className='text-blue-500' href='/rules'>
                ルール
              </Link>
              に「ゲーム作成ルール」を追加
            </li>
            <li>
              追加:
              ホームまたはフォロー中に未読マークがついた状態で切り替えたらすぐに発言取得
            </li>
            <li>追加: GM発言後、ホームタブですぐに発言取得</li>
          </ReleaseContent>

          <ReleaseContent label='機能追加' date='2023/08/11'>
            <li>追加: GMプレイヤー名をゲーム設定一覧に表示</li>
            <li>追加: 参加パスワードを実装</li>
          </ReleaseContent>

          <ReleaseContent label='公開' date='2023/08/10'>
            <li>公開してみました。</li>
          </ReleaseContent>

          <hr />

          <div className='my-4 bg-gray-200 px-4 py-2'>
            <div className='flex border-b border-gray-500'>
              <p className='font-bold'>未実装なものたち</p>
            </div>
            <ul className='list-inside list-disc py-2 text-left text-xs'>
              <li>エラーハンドリングもろもろ</li>
              <li>FAQ</li>
              <li>プレイヤープロフィール（参加履歴的な）</li>
              <li>
                ゲーム内機能
                <ul className='list-inside list-disc pl-4 text-left text-xs'>
                  <li>
                    ゲーム設定
                    <ul className='list-inside list-disc pl-4 text-left text-xs'>
                      <li>終了後DM公開</li>
                    </ul>
                  </li>
                  <li>
                    GM機能
                    <ul className='list-inside list-disc pl-4 text-left text-xs'>
                      <li>kick</li>
                    </ul>
                  </li>

                  <li>
                    発言まわり
                    <ul className='list-inside list-disc pl-8 text-left text-xs'>
                      <li>PL発言（PL発言タイムライン）</li>
                      <li>カットイン</li>
                      <li>
                        ユーザー定義ランダム（ゲームごとに追加削除、diceなど全体で使えるものも）
                      </li>
                      <li>
                        チャットルーム
                        <ul className='list-inside list-disc pl-4 text-left text-xs'>
                          <li>イメージはdiscord</li>
                          <li>GMのみ、誰でも追加可能、発言可能などの設定</li>
                        </ul>
                      </li>
                      <li>DM未読通知・管理</li>
                    </ul>
                  </li>
                  <li>
                    発言抽出
                    <ul className='list-inside list-disc pl-8 text-left text-xs'>
                      <li>ふぁぼった発言</li>
                    </ul>
                  </li>
                  <li>日記</li>
                  <li>
                    ユーザー設定
                    <ul className='list-inside list-disc pl-8 text-left text-xs'>
                      <li>ミュート</li>
                      <li>文字の大きさ2倍</li>
                    </ul>
                  </li>
                  <li>
                    プロフィール
                    <ul className='list-inside list-disc pl-8 text-left text-xs'>
                      <li>ひとことメモ</li>
                      <li>フォローフリーとか連れ出し歓迎とかのタグ機能</li>
                    </ul>
                  </li>
                </ul>
              </li>
            </ul>
          </div>
        </div>
      </article>
    </main>
  )
}

type ReleaseContentProps = {
  date: string
  label: string
  children: React.ReactNode
}
const ReleaseContent = (props: ReleaseContentProps) => {
  return (
    <div className='my-4 bg-gray-200 px-4 py-2'>
      <div className='flex border-b border-gray-500'>
        <p className='font-bold'>{props.label}</p>
        <p className='ml-auto mt-auto text-xs text-gray-500'>{props.date}</p>
      </div>
      <ul className='list-inside list-disc py-2 text-left text-xs'>
        {props.children}
      </ul>
    </div>
  )
}
