# 作品追加画面（フロントエンド）

## 概要

書籍に作品を1件追加する画面を作る。対象はフロントエンドのみで、バックエンドの変更はない。

- 使う API: `POST /api/v1/books/:bookId/works`（作品追加）、`GET /api/v1/books/:bookId`（見出しの下に出す書籍名）、`GET /api/v1/icons`（アイコンの候補）
- 入力: 作品名（必須・100文字以内）・メモ（2000文字以内）・アイコン。値の上限はバックエンドの値オブジェクト（`WorkTitle`・`WorkMemo`）に合わせる
- 色・形の値は `docs/design-tone/plan.md`、画面の形は書籍登録画面（`docs/book-create-screen/plan.md`）を正とする

## 決定事項

### ユーザー決定事項（2026-12-09）

- U1: 専用ページにし、書籍登録画面と同じ構成にする（アイコン選択ボタン＋見出し「作品を追加」＋見出しの下に書籍名 → 作品名（必須・下線の入力欄）→ メモ → クリア・追加）
- U2: 追加後は書籍詳細に戻る
- U3: URL は `/books/:bookId/work-create`
- U4: 削除済みの作品と名前が重複する場合（409）は、エラーメッセージを出すだけにし、復元の導線は付けない
- U5: 追加後・「書籍に戻る」は、前の画面に戻る（`appGoBack`。履歴がなければ書籍詳細）
- U6: 409（削除済みと重複）のバックエンドの文言（「復元するか、別のタイトルにしてください」）はそのままにする
- U7: メモの文字数は、バックエンドと同じく前後の空白を除いて判定する
- U8: 作品追加・作品更新のアイコンが無効なとき（INVALID_ICON）の 422 を、書籍登録と同じ `{ message: "入力エラー", data: [{ field: "iconId", message }] }` に揃える（実装中に、422 の形が混在して違反の一覧を型で取り出せないことが分かったため。バックエンドの変更はこの2件だけ）
- U9: 置き場所は `features/book/`（2026-12-09。サイドメニューにない書籍詳細からの画面で、書籍の取得・クエリキーを使い、結果も書籍詳細に出るため。書籍詳細以外にも入口ができたら `features/work/` への移動を検討する）

### Claudeの提案（未承認の前提を含む）

- 入口は書籍詳細の「作品を追加」ボタン（`use-book-detail-view.ts` の `addWork`）。画面の左上に「書籍に戻る」を置き、書籍詳細へ戻す
- 書籍名は `features/book/api/get-book.ts` の `useBook`（Suspense）で取得する。書籍が存在しない（他ユーザー・削除済みを含む）場合は既存と同じく NotFound を表示する
- エラーの出し方・mutation の形・クリア確認ダイアログ・`ScrollToTopButton`・アイコンの初期値（`DEFAULT_ICON_ID`）は書籍登録画面と同じにする（422 の違反と 422 以外のメッセージは上部の `ErrorAlert`、項目の下は画面の zod の検証結果だけ）
- 成功時はトーストを出し、`bookKeys.detail(bookId)`（収録作品の一覧）と `bookKeys.lists()`（書籍一覧の作品数）を無効化して、前の画面に戻る（U5）
- 書籍名（`useBook`）とアイコン（`useIcons`）はどちらも Suspense のため、`useBook` より前に `usePrefetchQuery(iconsQueryOptions)` を置き、取得を同時に始める
- 追加時の 404（画面を開いた後に書籍が削除された等）は、他のエラーと同じく上部の `ErrorAlert` に出す
- 書籍登録の入力欄・部品とは共通化しない（項目が違い、共通化すると片方の変更がもう片方に波及するため）
- フォームの値から送信値への変換（純粋な関数）はテストを書く（ユーザー指示により実行はしない）

## タスク

### バックエンド

- [x] B1: `create-work.controller.ts`・`update-work.controller.ts` の INVALID_ICON の 422 を、違反の一覧（`field: "iconId"`）の形にする（U8）

### フロントエンド

- [x] F1: `config/paths.ts` に `workCreate`（`/books/:bookId/work-create`）を追加する（前提: なし）
- [x] F2: `features/book/api/create-work.ts` に作品追加の mutation を作る（422 は違反の一覧を持つ専用のエラー。型は `InferRequestType` / `InferResponseType` から取る）（前提: なし）
- [x] F3: `features/book/types/create-work-request-type.ts` に zod スキーマ（作品名 必須・100文字、メモ 2000文字、アイコン ID）と送信値への変換を作り、変換のテストを書く（前提: F2）
- [x] F4: `features/book/hooks/use-create-work.form.ts` にフォーム（初期値・クリアで戻す先）を作る（前提: F3）
- [x] F5: `features/book/hooks/use-create-work.ts` に画面の状態と操作（書籍名・アイコン・追加・クリア・戻る）をまとめる（前提: F1, F2, F4）
- [x] F6: `features/book/components/create-work.tsx`（Presentational）と Storybook を作る（前提: F5 の返り値の型）
- [x] F7: `features/book/components/create-work-container.tsx` を作る（Suspense の中で hook を呼ぶ）（前提: F5, F6）
- [x] F8: `app/components/router.tsx` に作品追加画面のルートを追加する（前提: F1, F7）
- [x] F9: `features/book/hooks/use-book-detail-view.ts` の `addWork` で作品追加画面へ移動する（前提: F1）
