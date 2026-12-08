# 書籍詳細画面（フロントエンド）

## 概要

書籍1件の詳細を表示し、編集できる画面を作る。閲覧モードと編集モードを持つ。URL は `/books/:bookId`（`docs/book-list-screen/plan.md` の P1）。

- 使う API: `GET /api/v1/books/:bookId`（詳細）、`PUT /api/v1/books/:bookId`（書籍の項目・作品の並び順）、`DELETE /api/v1/books/:bookId`（書籍の削除）、`GET /api/v1/icons`・`GET /api/v1/tags`・`GET /api/v1/reading-statuses`（編集の選択肢）
- API の仕様は `docs/book-detail/plan.md` ほか各 API の設計書、削除の方針は `docs/delete-restore/plan.md`、色・形の値は `docs/design-tone/plan.md` を正とし、本書には書き写さない
- バックエンドの変更はない

## 決定事項

### ユーザー決定事項（2026-12-07）

- U1: 閲覧モードと編集モードを持つ。スタイルは基本的に踏襲元の詳細画面を踏襲する（形と色は `docs/design-tone/plan.md`）
- U2: 編集モードで変えられるのは、書籍の更新 API（`PUT /books/:bookId`）で変えられる範囲だけにする。作品について行えるのは並び替えだけ（書籍の更新は作品の表示順だけを変える）。作品名の変更・作品の追加・作品の削除はこの画面では行わない（当初は作品ごとの API を組み合わせる設計だったが、ユーザーの指摘で取り消し）
- U3: 削除済みの作品は、作品一覧の末尾に薄く表示する（閲覧・編集とも。`docs/delete-restore/plan.md` の U4・U12）
- U4: 閲覧モードに書籍の削除ボタン（確認ダイアログ付き）を置く
- U5: メモ・タグは、踏襲元と同じくボタンから開くダイアログで表示する
- U6: 書籍登録画面とは部品を共通化しない（踏襲元も作成と詳細の編集で共通化していない）
- U7: バックエンドは変更しない（作品の更新日時を詳細の取得 API に足す変更は取り消した）

### Claudeの提案（個別の明示的な承認なし）

- P5: モードは画面内の状態（`useState`）で持つ（踏襲元と同じ。URL は分けない）
- P6: 閲覧モードの作品のカードを押すと `/works/:workId`（作品詳細。未実装のため NotFound）へ移動する。削除済みの作品も同じ（`docs/delete-restore/plan.md` の U4・P9）
- P8: 置き場所は `features/book/`（踏襲元も詳細を一覧と同じ feature に置いている）。メモ・タグの表示ダイアログは `components/layouts/`、読書状況の取得は `app/api/` に置く
- P11: 編集モードのタグ設定のボタンは、踏襲元と同じく編集の画面に直接書く（別の部品にしない）
- P12: 編集モードでは、削除済みの作品は並び替えの行の下に薄く表示するだけにする（並び替えの対象外のため）
- P14: 詳細の取得が 404 のときは `NotFoundError` を投げ、既存の `AppErrorBoundary` で NotFound を表示する
- P15: 書籍の更新の 422 は、RPC の型が `{ message }` だけになる（`INVALID_ICON` だけ違反の一覧 `data` を返さず、型が `data` のない形にまとまるため）。そのため画面はメッセージだけを表示する（違反の一覧は出せない）
- P16: メモ・タグの表示ダイアログのタグは押せないため、選べるタグの部品は使わず、外せるタグと同じ見た目で × を出さずに並べる

## 制約（この設計で達成できないこと）

- 書籍の更新の入力エラー（422）は、違反の内容（項目ごとのメッセージ）を表示できない（P15。バックエンドの `INVALID_ICON` に `data` を付ければ表示できる）
- 論理削除された読書状況・アイコンを参照している書籍は、選択肢に今の値がないため、そのままでは保存できない（書籍登録と同じ既存の問題。スコープ外）

## タスク

### フロントエンド

| # | タスク | ファイル（`frontend/src/` 配下） | 前提 |
|---|--------|----------|------|
| 2 | [x?] 作品詳細のパス（`/works/:workId`）を足す | `config/paths.ts` | ― |
| 3 | [x?] 読書状況の取得とクエリキー | `app/api/get-reading-statuses.ts`（新規）・`app/api/query-key.ts` | ― |
| 4 | [x?] メモ・タグの表示ダイアログ | `components/layouts/memo-view-dialog/`・`components/layouts/tag-view-dialog/`（新規） | ― |
| 5 | [x?] 詳細の取得・書籍の更新・削除の API とクエリキー | `features/book/api/`（`get-book.ts`・`update-book.ts`・`delete-book.ts`・`query-key.ts`） | ― |
| 6 | [x?] 編集のフォームの値の型・zod・送信値への変換 + テスト | `features/book/types/update-book-request-type.ts`・`.test.ts` | #5 |
| 7 | [x?] モードの切り替え・閲覧・編集の hook | `features/book/hooks/`（`use-book-detail.ts`・`use-book-detail-view.ts`・`use-book-detail-edit.ts`・`use-book-detail-edit.form.ts`） | #2, #3, #5, #6 |
| 8 | [x?] 閲覧・編集の画面（表示だけ）・Container・作品のカード・並び替えの行・著者の行・出版日の欄 + stories | `features/book/components/` | #4, #7 |
| 9 | [x?] ルートの登録 | `app/components/router.tsx` | #8 |
| 10 | [x?] 型チェック・ESLint・テスト | ― | #2〜#9 |

### スコープ外

- 作品詳細画面（作品名・メモ・アイコンの変更、削除・復元・完全削除）
- 作品の追加をどの画面に置くか（未決定）
- 実データでの動作確認

## 破綻ケース

- 書籍詳細から作品の追加・削除・作品名の変更をしたくなった場合: 作品ごとの API を組み合わせるか、書籍の更新 API を広げるかを決め直す必要がある
- 書籍登録と編集で入力の制約（文字数等）を変える場合: 2か所を直す必要がある（U6 で共通化しないため）
- 削除済みの作品がたまった場合: 一覧が長くなり、「削除済みを表示」の切り替えが必要になる
