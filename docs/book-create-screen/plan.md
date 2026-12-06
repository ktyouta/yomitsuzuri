# 書籍登録画面（フロントエンド）

## 概要

書籍を1件登録する画面を作る。対象はフロントエンドのみで、バックエンドの変更はない。

- 使う API: `POST /api/v1/books`（登録）、`GET /api/v1/icons`（アイコンの候補）、`GET /api/v1/tags`（タグの候補。ユーザーのすべてのタグ）
- API の仕様は `docs/book-create/plan.md`、色・形の値は `docs/design-tone/plan.md` を正とし、本書には書き写さない
- 画面・コンポーネント・フックの構成は、踏襲元の作成画面に合わせる

## 決定事項

### ユーザー決定事項（2026-12-06）

- U1: 踏襲元の作成画面を土台にした独立したページにする。URL は `/book-create`
- U2: 著者は並び替えられるようにする。操作（つまみのドラッグ・上下ボタン・削除）は踏襲元と同じにする。見た目は枠のカードではなく1行の行（つまみ・名前の入力欄・上下・削除）とし、PC でも幅を絞る（横いっぱいに広げない）
- U3: 並び替えのドラッグのため `@dnd-kit` を追加する（書籍詳細の編集で作品の並び替えにも使う前提）
- U4: 登録後は書籍一覧へ移動する
- U5: 現在のページを入力欄に置く。クリアボタン（確認ダイアログ付き）を置く
- U6: タグの数の上限は付けるが、後でユーザーが実装する（今回の範囲外）
- U7: タグの設定は踏襲元と同じく、タグのアイコンのボタン（選択数のバッジ付き）から開くダイアログで行う。設定中のタグは × で外す（`TagChip` に外すボタンを追加する）
- U8: 出版日は、年（入力欄）・月（選択。空可）・日（選択。空可）の3つの欄にする（「とりあえずそれでいい」）
- U9: 共通化・並び替え・エラー表示・画面での検証・置き場所は踏襲元に合わせる（2026-12-06。下記「踏襲元に合わせる点」）

### Claudeの提案（未承認の前提を含む）

- 選択中のタグは `{ id?: string; name: string }` で持つ（API が既存のタグは ID、新しいタグは名前で受け取るため）。新しく入力した名前が候補のタグと同じなら、そのタグ（ID あり）として付ける（`EXISTING_TAG_NAME` を避けるため）
- テンプレートから作成・公開設定は作らない（書籍にない機能のため）
- 並び順: アイコン＋見出し → タイトル（横にタグのボタン。スマホは見出しの横）→ 著者 → 出版日｜現在のページ（PC は横並び、スマホは縦）→ メモ → クリア・登録
- 著者は初期1行・最少1行（踏襲元の項目の扱いに合わせる。空欄の行はバックエンドが省く）
- 書籍一覧・絞り込みのタグのクエリキーは `features/book/api/query-key.ts` から import する（features をまたぐ依存。`bookKeys.list` が `features/book/api/get-books` の型を使うため `app/api` へは移せない）。`features/create-book/api/query-key.ts` は持つキーがないため置かない
- Container の中に `Suspense` を置き、hook を呼ぶ中身を分ける（書籍一覧と同じ形。踏襲元は Suspense を置かず画面全体のフォールバックに任せているが、ダッシュボードの枠ごと消えるため）
- 出版日: 既存の `Select` は placeholder を選べない option にしているため、月・日には空の値の option を先頭に足して空に戻せるようにする。zod で「年は4桁の数字」「月には年、日には月が必要」を検証する。月・年を変えて日がその月にない日になったら、日を空に戻す
- `TagChip` は「選べるタグ（`onClick`・`isSelected`）」と「外せるタグ（`onRemove`）」のユニオン型にする（既存の絞り込みのダイアログはそのまま動く）。外せるタグの見た目は design-tone の選択できるタグの値に合わせる
- タグ設定のダイアログの上限（`maxTagCount`）は省略できる props にし、ないときは「n/上限」を出さない（U6）。ダイアログはタグ名（`string[]`）で受け、名前と ID の対応は hook で持つ（将来の編集画面でも使えるようにするため）
- リクエストのキー名はバックエンドのスキーマ（`iconId`・`authorNames: { name }[]`・`tags: { id?, name }[]`）を正とする（`docs/book-create/plan.md` の「設計」のリクエストの記載は古い）。アイコン・タグの一覧は `data.list` から取る。現在のページはフォームでは文字列で持ち、送るときに空なら null、それ以外は数値にする
- ページの移動は `useAppNavigation().appNavigate`、ボタンは既存の `Button` を使う。`ScrollToTopButton` を置く。サイドバーのアイコンは `HiOutlinePlusCircle`（`docs/design-tone/plan.md`）
- フォームの値から送信値への変換（純粋な関数）はテストを書く（ユーザー指示により実行はしない）

## 踏襲元に合わせる点

- 置き場所: 作成は `features/create-book/` に置く（踏襲元は作成を一覧・詳細とは別の feature にしている）。アイコン選択・タグ設定のダイアログは `components/layouts/`、アイコン・タグの取得は `app/api/` に置く（作成と、将来の編集で使うため）
- 共通化しない: 作成の入力欄・行の部品は `features/create-book/` の中で完結させる。編集画面を作るときに改めて検討する
- 並び替え: ページの中に `DndContext`・`SortableContext` を直接書き、行の部品で `useSortable` を使う。上下の移動・ドラッグの終了・センサーはページの hook に置く
- エラー: 422 の違反と、422 以外のメッセージは上部の `ErrorAlert` に出す。項目の下には画面の zod の検証の結果だけを出す。失敗したら先頭へスクロールする
- 画面での検証: zod（v4）で必須・文字数・形式を検証する。値はバックエンドの値オブジェクト（タイトル 100・著者名 100・タグ名 30・メモ 2000・ページ 0 以上の整数・タグ名にカンマ不可）に合わせる
- mutation: 422 は `res.status` で絞り込み、違反の一覧を持つ専用のエラーにする（違反の型は `InferResponseType` から取る）
- 成功時: トーストを出し、書籍一覧・絞り込みのタグ・すべてのタグのクエリを無効化して一覧へ移動する
- アイコンの初期値は定数 `DEFAULT_ICON_ID`（1。seed の 📖）
- アイコンの一覧は Suspense で、タグの一覧も踏襲元と同じく Suspense で取得する

## 踏襲元と違う点

- タグを `{ id?, name }` で持つ（API の形のため）
- 出版日を3つの欄にする（U8）
- 著者は1行の行にする（U2。踏襲元の項目はカード）
- テンプレートから作成・公開設定は作らない

## タスク

| # | タスク | ファイル（`frontend/` 配下） | 前提 |
|---|--------|----------|------|
| 1 | [x] `@dnd-kit/core`・`@dnd-kit/sortable`・`@dnd-kit/utilities` を追加する | `package.json`・`package-lock.json` | ― |
| 2 | [x] パス `bookCreate`（`/book-create`）を追加する | `src/config/paths.ts` | ― |
| 3 | [x] タグ名の区切り文字を共通の定数に移す（書籍一覧と作成で使うため） | `src/constants/tag-name.ts`（新規）・`src/features/book/constants/book-query-params.ts`・`src/features/book/hooks/use-book-list.ts` | ― |
| 4 | [x] アイコンの初期値の定数 | `src/constants/icon.ts`（新規） | ― |
| 5 | [x] アイコン・すべてのタグの取得とクエリキー | `src/app/api/get-icons.ts`・`src/app/api/get-tags.ts`（新規）・`src/app/api/query-key.ts` | ― |
| 6 | [x] `TagChip` に外すボタン（`onRemove`）を追加する | `src/components/ui/tag-chip/tag-chip.tsx`・`tag-chip.stories.tsx` | ― |
| 7 | [x] アイコン選択・タグ設定のダイアログ | `src/components/layouts/icon-select-dialog/icon-select-dialog.tsx`・`src/components/layouts/tag-select-dialog/tag-select-dialog.tsx` | #6 |
| 8 | [x] 登録の mutation | `src/features/create-book/api/create-book.ts` | ― |
| 9 | [x?] フォームの値の型・zod・送信値への変換 + テスト（テストは未実行） | `src/features/create-book/types/create-book-request-type.ts`・`create-book-request-type.test.ts` | #3 |
| 10 | [x] フォームの hook・ページの hook（著者の行の操作・並び替え・ダイアログ・タグ・クリア・送信） | `src/features/create-book/hooks/use-create-book.form.ts`・`use-create-book.ts` | #1, #4, #5, #8, #9 |
| 11 | [x] 著者の行・タグのボタン・出版日の欄・ページ（表示だけ）・Container | `src/features/create-book/components/`（`author-row.tsx`・`tag-setting-button.tsx`・`published-date-field.tsx`・`create-book.tsx`・`create-book-container.tsx`） | #1, #7, #10 |
| 11b | [x] ページの stories | `src/features/create-book/components/create-book.stories.tsx` | #11 |
| 12 | [x] ルートの登録、サイドバーに「書籍登録」を追加する | `src/app/components/router.tsx`・`src/app/components/dashboard-container.tsx` | #2, #11 |
| 13 | [x] 型チェック・ESLint（テストはユーザー指示により実行しない） | ― | #1〜#12 |

### スコープ外

- タグの数の上限（U6。ユーザーが実装する）
- 書籍詳細・編集画面（入力欄の共通化もそのときに検討する）
- テストの実行・実データでの動作確認

## 破綻ケース

- 書籍詳細の編集画面を作る場合: 作成と同じ入力欄・行の部品を `features/book` 側にもう一度書くことになる（踏襲元と同じ重複）。重複を許すか、共通にするかをそのとき決める
- 作品の並び替えを作る場合: 並び替えの処理（上下・ドラッグ・センサー）を編集の hook にもう一度書くことになる
- バックエンドの値の制約（文字数等）を変えた場合: 画面の zod の値も合わせて直す必要がある（2か所で管理しているため）
- アイコン ID 1 を論理削除した場合: 初期値のまま登録すると `INVALID_ICON` になる

## 実装時の補足（2026-12-06）

- レビュー（frontend-review・hooks のレビュー）の指摘で次を直した
  - 項目のエラーの文字を `text-base` にした
  - アイコンとタグの取得が順番待ちにならないよう、タグの取得を先行して始める（`usePrefetchQuery`）
  - 出版日の日の選択肢はフォームの hook で1回だけ計算する。登録を押したら前回の登録のエラーを消す
- 型チェック・ESLint はエラー 0 件。テストはユーザー指示により実行していない。画面での動作は未確認
