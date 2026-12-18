# ゴミ箱画面（フロントエンド）

## 概要

論理削除済みの書籍（ゴミ箱の書籍）の一覧・詳細画面を作り、詳細から復元・完全削除できるようにする。対象はフロントエンドのみで、バックエンドは変更しない（API は `docs/trash-list/plan.md`・`docs/trash-detail/plan.md` で実装済み）。削除・復元の方針は `docs/delete-restore/plan.md` を参照。

## 決定事項

### 既決事項（他の plan.md でユーザーが決定済み）

- 詳細画面は、書籍の情報と作品名の一覧だけを読み取り専用で表示し、操作は［復元］［完全に削除］だけ。作品以下の画面には遷移しない（trash-list U1）
- ゴミ箱の検索条件の型・タグの処理は、書籍一覧と共有せず独立させる（trash-list U12・U16）
- 画面は `features/trash/` に置く（U10）
- サイドバーの「ゴミ箱」はこの画面を作るときに追加する（book-list-screen P3）。アイコンは `HiOutlineTrash`（design-tone）

### ユーザー決定事項（2026-12-18）

- U1: ゴミ箱は書籍一覧と別の概念として扱い、hook・部品・型・定数を書籍一覧と共有しない（Claude は検索条件の hook の共通化、次に検索バー・タグの絞り込みダイアログ・書籍カードとその props の型の流用を推奨したが、どちらもユーザーが「書籍とゴミ箱は別の概念」として否定した。trash-list U12・U16 の独立の方針とも一致する）
  - `src/components/` の汎用部品（Button・Textbox・DatePicker・TagChip・Dialog 等。書籍の概念を持たないもの）は使う（Claude の判断）
- U2: 並び替え・絞り込みの表記は「更新日」のままにする（「削除日」にしない）
- U3: 以下の Claude の推奨を、ユーザーが「推奨でいい」と承認した（個別の項目ごとの明示的な承認ではない）
  - URL は一覧 `/trash`、詳細 `/trash/:bookId`（詳細は別ページ）
  - 一覧は書籍一覧と同じ検索条件（キーワード・並び順・登録日/更新日・タグ・ページ）をすべて出す
  - 詳細には、アイコン・タイトル・「削除済み」の札・更新日・著者・出版日・読書状況・現在のページ・メモを出す。作品はアイコンと名前だけを押せない行で並べ、作品のメモは出さない（API の返却項目はそのまま）
  - 復元・完全削除のどちらも、成功後はゴミ箱一覧へ戻る
  - 409（CONFLICT_BOOK）・404 は、エラーメッセージを出すだけにする（作品詳細と同じ扱い）
  - 0件のときは「ゴミ箱に書籍はありません」と出す
  - 一覧の見出し「ゴミ箱」は、実装後にユーザーの指示で外した（2026-12-18。書籍一覧と同じく見出しを置かない）
  - `formatPublishedDate` を `utils/` に切り出す（U10 で `features/book/utils/` から移動）
  - 既存の書籍削除に、ゴミ箱側のキャッシュの無効化を追加する
- U4: テストは書くが、実行しない（ユーザー指示）
- U5: 書籍一覧専用ではなく、書籍の機能全体で使っている部品・定数（`UpdatedDateBadge`・`InfoLabel`・`EMPTY_VALUE`・`READING_STATUS_ID`・`formatPublishedDate`）は、ゴミ箱でも使う
- U6: 詳細にタグを出す（書籍詳細と同じ形）
- U7: 一覧の0件の表示は3種類に分ける（書籍がない「ゴミ箱に書籍はありません」・条件に合う書籍がない・ページが範囲外（1ページ目へ戻るボタン））。API の件数（total）と URL の検索条件から、フロントエンドで出し分ける
- U8: 詳細のメモは、書籍詳細と同じくボタンからダイアログで開く
- U9: 書籍の削除でゴミ箱側のキャッシュを無効化する変更（#5）に、テストを追加する
- U10: ゴミ箱は書籍とは別の概念のため、`features/trash/` に置く。feature 同士の import は禁止とし、両方で使うものは共通の場所に置く（無効化に使うクエリキーは `app/api/query-key.ts`、U5 の部品は `components/ui/`、定数は `constants/`、`formatPublishedDate` は `utils/`）。当初は work-detail-screen U4 に従い `features/book/` に置いていたが、ユーザーの指摘で変更した。あわせて、書籍登録（`features/create-book`）が `features/book` のクエリキーを import していた違反も直した

### Claudeの提案（ユーザーの明示的な承認なし）

- P1: U1 により、ゴミ箱用に次を新設する。見た目は書籍一覧と並べて ui-consistency-review でそろえる
  - 部品: `trash-search-bar.tsx`（検索の行・並び替え・絞り込みのパネル）・`trash-tag-filter-dialog.tsx`・`trash-card.tsx`
  - 型: `types/trash-search-filter.ts`（検索条件・日付の項目・初期値・タグの上限）
  - 定数: `constants/trash-query-params.ts`（URL のクエリパラメータ名）・`constants/trash-sort-options.ts`（並び順の選択肢・既定値）
- P2: API のクエリの型は、ゴミ箱一覧 API から `InferRequestType` で推論した型を使う
- P3: クエリキーは `deletedBookKeys`（`['deleted-book', 'list' | 'detail', ...]`）・`deletedBookTagKeys`（`['deleted-book-tag', 'list']`）を新設する（既存と同じく入れ子にしない）
- P4: キャッシュの無効化

| 操作 | 無効化 | 画面を離れた後に削除（removeQueries） |
|---|---|---|
| 書籍の削除（既存を変更） | 既存に `deletedBookKeys.lists`・`deletedBookTagKeys.lists` を追加 | ― |
| 復元 | `deletedBookKeys.lists`・`deletedBookTagKeys.lists`・`bookKeys.lists`・`bookTagKeys.lists`・`bookKeys.detail(id)` | `deletedBookKeys.detail(id)` |
| 完全削除 | `deletedBookKeys.lists`・`deletedBookTagKeys.lists`・`tagKeys.all`（紐づけが0件になったタグが物理削除されるため） | `deletedBookKeys.detail(id)`・`bookKeys.detail(id)` |

  - 詳細のキャッシュは、成功時ではなく画面を離れた後に削除する（成功時に削除すると、表示中の画面が再取得して 404 になり、NotFound が一瞬出るため。作品詳細と同じ）
- P5: 復元・完全削除の確認ダイアログの文言
  - 復元: 「この書籍を復元します。作品・登場人物などの記録も、あわせて復元されます。」
  - 完全削除: 「この書籍を完全に削除します。作品・登場人物などの記録も、あわせて削除されます。削除後は元に戻せません。」
- P7: 詳細の取得で 404（存在しない・削除されていない書籍）の場合は、書籍詳細（`get-book.ts`）と同じく NotFoundError を投げて NotFound 画面を出す（U3 の「404 はメッセージだけ」は復元・完全削除のエラーの扱い）
- P8: タグ候補は一覧の取得と同時に取得を始める（書籍一覧と同じ）。そのため `get-deleted-book-tags.ts` は queryOptions を export する
- P9: 詳細には一覧へ戻るリンクを置く（`appGoBack(paths.trash.path)`）
- P10: 並び順の値は API のスキーマ（`sort: z.string()`）から型を推論できないため、API と同じ値を定数に書き、その旨をコメントに書く
- P11: 画面用の型（一覧の1件・0件の種類・作品の行）は、`use-trash-list.ts`・`use-trash-detail.ts` で定義する（書籍一覧・書籍詳細の型を使わない）
- P12: 復元・完全削除の後のキャッシュ削除は、`use-work-detail.ts` と同じく useRef と useEffect の cleanup で行う。`tagKeys` は `@/app/api/query-key` から使う
- P6: サイドバーの NavLink は `end` を指定しないため、`/trash/:bookId` でも「ゴミ箱」が選択状態になる（`activePaths` の追加は不要）

## タスク

### フロントエンド

| # | タスク | ファイル | 前提 |
|---|--------|----------|------|
| 1 | [x] パス定義の追加（`trash`・`trashDetail`） | `frontend/src/config/paths.ts` | ― |
| 2 | [x] クエリキーの追加（`deletedBookKeys`・`deletedBookTagKeys`）と API 呼び出し（ゴミ箱一覧・タグ候補・詳細・復元・完全削除）。クエリキーが API の型を参照するため1つのタスクにする | `frontend/src/app/api/query-key.ts`・`frontend/src/features/trash/api/query-key.ts`（U10）、`frontend/src/features/trash/api/` の `get-deleted-books.ts`・`get-deleted-book-tags.ts`・`get-deleted-book.ts`・`restore-book.ts`・`hard-delete-book.ts` | ― |
| 4 | [x?] `formatPublishedDate` の切り出し + テスト | `frontend/src/utils/format-published-date.ts`（+ `.test.ts`）、`frontend/src/features/book/hooks/use-book-detail-view.ts` | ― |
| 5 | [x?] 書籍の削除でゴミ箱側のキャッシュを無効化 + テスト | `frontend/src/features/book/hooks/use-book-detail-view.ts`（+ `.test.tsx`） | #2 |
| 6a | [x] ゴミ箱一覧の型・定数 | `frontend/src/features/trash/types/trash-search-filter.ts`、`features/trash/constants/trash-query-params.ts`・`features/trash/constants/trash-sort-options.ts` | ― |
| 6 | [x?] ゴミ箱一覧の hook + テスト | `frontend/src/features/trash/hooks/use-trash-list.ts`（+ `.test.tsx`） | #1, #2, #6a |
| 7a | [x] ゴミ箱一覧の部品（検索の行・タグの絞り込みダイアログ・カード） | `frontend/src/features/trash/components/`（`trash-search-bar.tsx`・`trash-tag-filter-dialog.tsx`・`trash-card.tsx`） | #6a |
| 7 | [x] ゴミ箱一覧の Presentational + stories・Container | `frontend/src/features/trash/components/`（`trash-list.tsx`・`trash-list.stories.tsx`・`trash-list-container.tsx`） | #6, #7a |
| 8 | [x?] ゴミ箱詳細の hook + テスト | `frontend/src/features/trash/hooks/use-trash-detail.ts`（+ `.test.tsx`） | #1, #2, #4 |
| 9 | [x] ゴミ箱詳細の Presentational + stories・Container | `frontend/src/features/trash/components/`（`trash-work-item.tsx`・`trash-detail.tsx`・`trash-detail.stories.tsx`・`trash-detail-container.tsx`） | #8 |
| 10 | [x] ルート登録・サイドバーに「ゴミ箱」を追加 | `frontend/src/app/components/router.tsx`・`dashboard-container.tsx` | #1, #7, #9 |

[x?] はテストを書いたが実行していないもの（U4）

推奨着手順: #1 → #2 → #4 → #5 → #6a → #6 → #7a → #7 → #8 → #9 → #10

## 破綻ケース

- 書籍一覧とゴミ箱で、検索の挙動（IME の Enter、戻る・進むとの同期など）や見た目を必ず同じにしたい要件が出た場合: U1 で独立させたため、両方を直す必要がある（片方だけ直してもテスト・型チェックでは検出できない）。そろえる作業が頻繁になったら、書籍の概念を持たない汎用部品として `src/components/` に切り出すかを検討する
- 削除済みの書籍の `updatedAt` が削除後に書き換わる操作ができた場合（読書進捗の更新など）: 復元・完全削除が CONFLICT になりやすくなる（trash-list の破綻ケースと同じ）
- ゴミ箱に書籍以外を入れる要件が出た場合（delete-restore U2 の撤回）: `/trash/:bookId` と画面構成を作り直す
- 完全削除した書籍の作品詳細のキャッシュ（`workKeys.detail`）は消さない。ブラウザの戻るでそれらの URL を開くと、古いデータが表示される（対応するには、作品 ID の一覧を使って削除する必要がある）
