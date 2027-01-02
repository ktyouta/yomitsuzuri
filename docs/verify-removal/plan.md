# verify API の廃止（refresh への統合）

## 概要

`GET /api/v1/verify` を廃止し、起動時のログイン状態の確認を `POST /api/v1/refresh` に統合する。

- 対象はバックエンドの refresh・verify・login・signup（ユーザー登録）・update-user（ユーザー情報の更新）と、フロントエンドの起動処理・トークンの更新処理
- Phase 1〜3 は実装済み（テストと動作確認は未実施）

現状の問題：

- verify と refresh は検証の手順（署名・ユーザーの存在・ログインからの絶対期限）が同じで、認証のルールを2か所で管理している
- verify はアクセストークンを返すが、フロントエンドは保存していない。そのため、認証が必要な画面をリロードすると、最初の認証付き API が 401 になり、refresh と再送が発生する
- 未ログインで起動すると、verify と refresh の両方が 401 になる
- `handleRefresh` は失敗の理由を区別せず、通信エラーや 500 でもログイン情報を消してログイン画面へ移動する（リフレッシュトークンの Cookie は有効なまま残る）

## 決定事項

### ユーザー決定事項

- U1: verify を廃止し、refresh がユーザー情報も返す（refresh と `GET /me` に分ける案は見送り）
- U2: `fetchWithRefresh` では、`handleRefresh` の結果を変数で受け取ってから `accessToken` を取り出す（`(await handleRefresh()).accessToken` のように1行にまとめない）
- U3: トークンを返す応答に `Cache-Control: no-store` を付ける（付ける API の範囲は A5）

### Claudeの提案をユーザーが承認したもの

- A1: API ファイルは `app/api/refresh.ts`（`useRefresh`）、コンポーネントは `session-loader.tsx`（`SessionLoader`）とする
- A2: refresh の失敗を 401 とそれ以外で分ける。ログイン情報を消してログイン画面へ移動するのは、401 のときだけにする
- A3: 自動リフレッシュなしの RPC クライアントは `lib/refresh-client.ts` とする
- A4: リフレッシュトークンのローテーション（DB に有効なトークンを記録し、古いトークンを無効にする）は、今回の対象に含めない
- A5: `no-store` は、アクセストークンまたはリフレッシュトークン（Cookie）を返す login・signup・refresh の3つに付ける（update-user は、A11 でトークンを返さなくなったため外した）
- A6: 起動処理のクエリは `staleTime: Infinity` にする（通信の復帰のたびに走る不要な refresh を省くため）
- A7: 起動時の refresh に失敗した場合は、失敗の種類で画面を分ける（当初は通信エラーでもログイン画面を出す方針だったが、ログアウトしたように見えるため変更した）
  - 401: ログイン画面（保護ページの場合）
  - サーバーに接続できない: 専用の通信エラー画面（再試行ボタン付き・全画面）
  - 500 などのエラー応答・その他の不具合: 既存の `Errors` 画面
  - 起動後のデータ取得が通信エラーになった場合（今は `Errors` 画面が出る）は対象外とする
- A8: `app.tsx` の `AppErrorBoundary` を `LoginUserProvider` の内側に移す。Not Found の表示で `LoginUserProvider` が取り外され、戻ったときに起動時の（古い）ユーザー情報に戻る問題を防ぐ。元からの問題だが、A6 により繰り返し起きやすくなるため、あわせて直す
- A9: 一番外側の `ErrorBoundary` の `onReset` で `useRefresh` のキャッシュを削除する。エラー画面の「ホームに戻る」で、起動時の（古い）ユーザー情報が使われるのを防ぎ、refresh で取得し直す
- A10: refresh でリフレッシュトークンを再発行しない（Cookie も更新しない）。再発行してもログインからの絶対期限（`REFRESH_TOKEN_EXPIRES`）で切れるためログイン期間は延びず、古いトークンも無効にならないため、効果がなかった
  - ログインから7日で切れる動作は変わらない
  - 絶対期限の確認（`isAbsoluteExpired`）も削除する。再発行しなければ `exp` がログインから7日のまま変わらず、`exp` の検証だけで足りるため（再発行済みのトークンは `exp` が延びているが、利用者が本人だけのため考慮しない）
  - A4 のローテーションを導入する場合は、DB との照合を含めて再発行を作り直す
- A11: update-user でもリフレッシュトークンを発行しない。発行するのは login・signup だけにする
  - トークンが持つユーザーの情報は ID だけで、名前・生年月日を変えても発行し直す必要がない
  - 更新のたびに期限が延び、アクセストークンだけで新しいリフレッシュトークンを得られる状態だった


## 設計

### バックエンド

#### refresh の応答

| 項目 | 変更前 | 変更後 |
|---|---|---|
| `data`（200） | アクセストークンの文字列 | `{ accessToken, user: { id, name, birthday, darkMode, themeColor } }` |
| `Cache-Control`（200） | なし | `no-store` |

- 応答の形は login・signup（`{ accessToken, user }`）に揃える
- ユーザー情報は、検証のために取得済みの `UserProfile` を使う（DB への問い合わせは増えない）
- 検証の手順・エラーの種類・401 の応答・Cookie の更新と削除は変えない

#### ファイル一覧（`backend/src/`）

| ファイル | 操作 | 内容 |
|---|---|---|
| `application/user/dto/refresh-result/refresh-result.dto.ts` | 変更 | `user` を追加 |
| `application/user/usecase/refresh/refresh.usecase.ts` | 変更 | DTO に `userInfo` を渡す |
| `presentation/user/controller/refresh/refresh.controller.ts` | 変更 | 応答の変更、`no-store` |
| `presentation/user/controller/user-login/user-login.controller.ts` | 変更 | `no-store` |
| `presentation/user/controller/create-user/create-user.controller.ts` | 変更 | `no-store` |
| `presentation/user/controller/update-user/update-user.controller.ts` | 変更 | リフレッシュトークンの発行をやめる（A11） |
| `presentation/user/controller/verify/` | 削除 | テストを含む |
| `application/user/usecase/verify/` | 削除 | テストを含む |
| `application/user/dto/verify-result/` | 削除 | |
| `presentation/user/controller/user/user.controller.ts` | 変更 | verify のルートを削除 |
| 上記3階層の `index.ts` | 変更 | verify の export を削除 |
| `constant/api-endpoint/api-endpoint.const.ts` | 変更 | `VERIFY` を削除 |

### フロントエンド

#### refresh の結果ごとの動作（`handleRefresh`・`fetchWithRefresh`）

| refresh の結果 | ログイン情報 | 待機中の呼び出し | `fetchWithRefresh` が返すもの |
|---|---|---|---|
| 成功 | アクセストークンを更新 | 新しい結果を渡す | 再送した API の応答 |
| 401 | 消してログイン画面へ移動 | 失敗を伝える | 元の 401 |
| それ以外（通信エラー・500 など） | 残す | 失敗を伝える | 既存の通信エラー（503） |

- `handleRefresh` は、401（`RefreshUnauthorizedError`）・サーバーに接続できない（`ConnectionError`）・それ以外を、呼び出し元が見分けられるエラーを投げる
- 通信エラーの後の自動の再試行は行わない。次の操作で 401 → refresh がもう一度走る
- 起動時はログイン画面へ移動する処理が未登録のため、401 でも移動の処理は動かず、`user` が `null` になる（今と同じ）

`fetchWithRefresh` のリフレッシュ部分：

```ts
// 401: リフレッシュ後にリトライ
let refreshResult: RefreshResultType;
try {
  refreshResult = await handleRefresh();
} catch (error) {
  // トークンが無効な場合は元の401レスポンスを、それ以外（通信エラー等）は通信エラーを返す
  return error instanceof RefreshUnauthorizedError ? response : createConnectionErrorResponse();
}

const newAccessToken = refreshResult.accessToken;
headers.set('Authorization', `Bearer ${newAccessToken}`);
return fetchOrConnectionError(input, { ...init, headers });
```

`RefreshResultType` は手書きせず、RPC の応答から推論する。

#### 起動処理（`useRefresh`）

- `handleRefresh` を呼ぶ（同時に呼ばれても通信が1回になる既存の仕組みを使うため）
- キャッシュするのは `user` だけにする。このキャッシュはログアウト後も消さないため、アクセストークンを残さない
- 401 の場合は `null` を返し、それ以外の失敗はエラーをそのまま投げる。一番外側の `ErrorBoundary` が、`ConnectionError` なら `ConnectionErrorScreen`、それ以外なら `Errors` を表示する
- 再試行ボタンは `ErrorBoundary` をリセットする。`onReset`（A9）でキャッシュが消え、URL を変えずに refresh をやり直す
- `networkMode: 'always'` にする。既定のままだと、オフラインの間は refresh が保留され、読み込み中の表示のままになる
- `staleTime: Infinity` にする。既定のままだと約1秒で古い扱いになり、通信が復帰するたびに refresh が走る
  - これは無駄な refresh を省くためのもの。復帰時にほかの API が取り直され、アクセストークンが切れていれば refresh は走るため、ログイン画面へ飛ばされる問題への対策は A2 が担う

#### ファイル一覧（`frontend/src/`）

| ファイル | 操作 | 内容 |
|---|---|---|
| `lib/refresh-client.ts` | 新規 | 自動リフレッシュなしの RPC クライアント。`rpc-client.ts` → `refresh-handler.ts` → `rpc-client.ts` の循環参照を避けるため分ける |
| `lib/refresh-handler.ts` | 変更 | Axios をやめて `refresh-client.ts` を使う。`{ accessToken, user }` を返す。失敗を 401 とそれ以外で分ける |
| `lib/errors.ts` | 変更 | refresh の 401 を表すエラーを追加 |
| `lib/rpc-client.ts` | 変更 | 上記のとおり |
| `lib/api-client.ts` | 変更 | `handleRefresh` の戻り値の変更に合わせる |
| `app/api/verify.ts` → `app/api/refresh.ts` | 改名・変更 | `useRefresh`・`LoginUserType` |
| `app/components/verify-app.tsx` → `session-loader.tsx` | 改名・変更 | `SessionLoader` |
| `app/components/app.tsx` | 変更 | コンポーネント名、`AppErrorBoundary` の位置（A8）、`ErrorBoundary` の `onReset`（A9） |
| `app/api/query-key.ts`・`hooks/use-clear-session-cache.ts` | 変更 | `verifyKeys` を `refreshKeys` に改名 |
| `app/components/login-user-provider.tsx`・`components/layouts/dashboard/dashboard.tsx`・`features/updateuser/hooks/use-update-user.form.ts` | 変更 | `LoginUserType` の import 元 |
| `config/api-paths.ts` | 削除 | refresh のパスだけを持ち、不要になるため |

### ドキュメント・スキル

現在の「`lib/api-client.ts` はリフレッシュトークン専用」という記述は、今の実装とも合っていない（`api-client.ts` を使うのは `hooks/use-upload-file.ts` だけで、refresh は `refresh-handler.ts` 内の Axios を使っている）。実装後の形に合わせて更新する。

- `CLAUDE.md`（API クライアントの使い分け）
- `README.md`（API クライアントの使い分け）
- `.claude/skills/rpc-review/SKILL.md`・`.claude/agents/rpc-validator.md`（例外の記述）

### テスト

| 対象 | 内容 |
|---|---|
| backend: refresh の Usecase | 成功時に新しいトークンと `user` を返す。既存の失敗のテストは維持する |
| backend: refresh の Controller | 200 で `accessToken`・`user`・`no-store` を返す。既存の 401・DB 障害のテストは維持する |
| backend: login・signup の Controller | 成功時に `no-store` が付く（signup の Controller のテストは新規） |
| backend: update-user の Usecase・Controller | 更新後のユーザーを返し、リフレッシュトークンの Cookie を発行しない |
| frontend: `refresh-handler`（新規） | 成功時にトークンを保存する。401 ならログイン情報を消す。通信エラー・500 なら残す。同時に呼ばれても通信は1回で、成功・失敗が全員に伝わる |
| frontend: `useRefresh`（新規） | 成功なら `user`、401 なら `null`、それ以外の失敗はエラーを投げる。オフラインでも実行する。通信の復帰時に再実行しない |
| frontend: `App`（新規） | 起動時の通信エラーなら通信エラー画面、それ以外の失敗なら `Errors` を表示する。再試行に成功すると、元の URL のまま画面を表示する |
| frontend: `rpc-client`（既存） | verify を使っている箇所を別の API に置き換える。refresh が 401 なら元の 401、それ以外の失敗なら 503 を返す |
| frontend: `use-clear-session-cache`（既存） | クエリキーの改名に合わせる |

### 注意点

- refresh の応答の変更とフロントエンドの対応は、同じ Phase で行う。今のフロントエンドは refresh を Axios で呼んでおり、応答の形が変わっても型チェックで検出できない
- 本番へは、バックエンドとフロントエンドを同時にデプロイする。古いフロントエンドは新しい応答を扱えない

### 破綻ケース

- 起動時に返す情報が増えて重くなる、または画面の表示中にユーザー情報だけを取得し直したくなる
  - refresh をトークン専用に戻し、ユーザー情報は `GET /me` のような API に分ける
- リフレッシュトークンのローテーションを導入する
  - 複数タブを同時にリロードすると、片方の refresh が失敗する。直前のトークンを短時間だけ認めるなどの対策が必要になる

## タスク

各 Phase の完了時に `npm run typecheck`・`npm run lint` と、対象のテストを通す。

### Phase 1: refresh の拡張とフロントエンドの切り替え

- [x?] refresh の Usecase・Controller のテストを変更する（ユーザーの指示でテストは未実行。失敗・通過とも未確認）
- [x?] refresh の DTO・Usecase・Controller を変更する
- [x?] login・signup・update-user に `no-store` を付け、テストを追加する
- [x?] `refresh-client.ts` と、refresh の 401 を表すエラーを追加する
- [x?] `refresh-handler.ts`・`rpc-client.ts`・`api-client.ts` を変更し、テストを追加・変更する
- [x?] `useRefresh`・`SessionLoader` に置き換え、参照元とテストを変更する
- [x?] `config/api-paths.ts` を削除する
- [x?] `AppErrorBoundary` を `LoginUserProvider` の内側に移す
- [x?] `ErrorBoundary` の `onReset` で `useRefresh` のキャッシュを削除する

### Phase 2: verify の削除

- [x] バックエンドの verify（Controller・Usecase・DTO・テスト・定数・export）を削除する
- [x] `verify` への参照が残っていないことを検索で確認する（パスワードの検証など、無関係なものは除く）

### Phase 3: ドキュメントの更新

- [x] `CLAUDE.md`・`README.md`・`rpc-review`・`rpc-validator` の記述を更新する

### Phase 4: 起動時の通信エラー画面

- [x?] `ConnectionError` を追加し、`refresh-handler.ts`・`refresh.ts` で失敗の種類を分ける（ユーザーの指示でテストは未実行）
- [x?] `ConnectionErrorScreen` を追加し、`app.tsx` で出し分ける
- [x?] `refresh-handler`・`useRefresh`・`App` のテストを変更・追加する
- [ ] コミット

### Phase 5: リフレッシュトークンの再発行の廃止

- [x?] refresh の Usecase・DTO・Controller から再発行を外す（ユーザーの指示でテストは未実行）
- [x?] `RefreshToken` の `refresh()`・`isAbsoluteExpired()` と、使われていない `sessionStartedAt` を削除する
- [x?] `RefreshToken`・Usecase・Controller のテストを変更する
- [ ] コミット

### Phase 6: ユーザー情報の更新時のリフレッシュトークン発行の廃止

- [x?] update-user の Usecase・DTO・Controller から発行と `no-store` を外し、テストを変更する（ユーザーの指示でテストは未実行）
- [ ] コミット

### 動作確認（dev サーバーの起動はユーザーの許可を得てから行う）

- [ ] ログイン済みでリロードすると、refresh が1回だけ走り、認証付き API が 401 にならない
- [ ] 未ログインで起動すると、ログイン画面が出る
- [ ] アクセストークンが切れた状態で通信エラーになっても、ログイン画面へ移動せず、通信エラーが表示される
- [ ] リフレッシュトークンが無効な場合は、ログイン画面へ移動する
- [ ] サーバー停止中・オフラインで起動すると通信エラー画面が出て、復旧後に［再試行］を押すと元の URL の画面が表示される（スマートフォン幅・PC 幅）
- [ ] 未ログインで起動してログインし、存在しない書籍の Not Found から「ホームに戻る」を押しても、ログインしたままになる
- [ ] 同じ状態で「エラーが発生しました」画面から「ホームに戻る」を押すと、refresh が走り、ログインしたままになる

## クラス仕様（契約）

| クラス・メソッド | 契約の種類 | 変更前 | 変更後 |
|---|---|---|---|
| `RefreshUsecase.execute` | 事後条件（成功時） | 新しいアクセストークンとリフレッシュトークンを返す | 新しいアクセストークンとユーザーのプロフィールを返す。リフレッシュトークンは再発行しない（A10） |
| `UpdateUserUsecase.execute` | 事後条件（成功時） | 更新後のユーザーとリフレッシュトークンを返す | 更新後のユーザーを返す（A11） |

`RefreshUsecase` の失敗時の事後条件は `INVALID_TOKEN`・`USER_NOT_FOUND` の2つとする。`EXPIRED` は削除し、ログインから7日を過ぎた場合は `INVALID_TOKEN` を返す（A10）。
