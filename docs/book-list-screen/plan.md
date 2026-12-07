# ホーム画面（書籍一覧）

## 概要

ホーム画面として書籍一覧を作る。あわせて、全画面の土台になる色のトークンと、テーマカラー（6色）を切り替えられる CSS を入れる。

- 対象はフロントエンドのみ。新しい API・DB の変更はない
- 色・形・書体の値は `docs/design-tone/plan.md`、API の仕様は `docs/book-list/plan.md` を正とし、本書には書き写さない
- 使う API: `GET /api/v1/books`（一覧）、`GET /api/v1/book-tags`（絞り込みの候補。2026-12-06 に `/tags` から移した。`docs/book-create/plan.md` の「タグの候補の一覧（追加）」）

## 決定事項

### ユーザー決定事項（2026-12-05）

- U1: CSS 変数で色を切り替える仕組みと、コンポーネント・フックの分け方・Suspense の使い方は踏襲元に合わせる
- U2: 一括選択は今回出さない（書籍の一括削除 API がないため。API を設計してから追加する）
- U3: テーマカラーの選択は今回作らない。当時は更新 API がなかったため、DB 保存（`docs/design-tone/plan.md` の U8）とあわせて後で作る。更新 API は 2026-12-05 に実装済み（当初は localStorage に保存する選択ダイアログを先に作る予定だったが、ユーザー指示で変更）
- U4: 書籍関連テーブルのマイグレーションは、画面の実装より先に行う（当初は画面の実装後の予定だったが変更。2026-12-05 に生成し、ローカルに適用済み）。マスタデータ（シード）は未投入
- U5: 先に一覧画面だけを作る。カードを押すと `/books/:bookId` へ移動し、書籍詳細を作るまでは NotFound が表示される
- U6: 検索条件のクリアは、モックと同じにする
- U7: 見た目はモックのとおりにする。モックにないもの（スマホ、並び替え・絞り込みを開いた状態、ボタンのホバー）は踏襲元に合わせる。値は `docs/design-tone/plan.md` に書く
- U8: Web フォントは使わず、端末の標準フォントで表示する。`index.html` は `lang="ja"` にする
- U9: タブレットの縦置き・横置きも考慮し、カードを小さくして2列にする。値は `docs/design-tone/plan.md` の「タブレット」に書く
- U10: テーマカラーの選択は、書籍一覧を作った後に、ヘッダーのユーザーメニューから開く形で作る（U3 の「後で作る」の時期と置き場所）
- U11: 余白とボタンの大きさは、U7 の例外としてモックではなく踏襲元に合わせる。形と色、カードの中の値と列の切り替えは変えない（2026-12-07 決定。値は `docs/design-tone/plan.md` の U16）
- U12: 検索の行の「検索」の左に「クリア」を置く。押すと入力中の値・検索条件・並び順・ページをすべて初期状態に戻し、すぐに反映する。キーワード・絞り込み・並び順がすべて初期状態のときは押せない。大きさは「検索」と同じで、副ボタンにする（2026-12-07 決定。P4 のうち「検索の行にクリアを置かない」を取り消す）

### Claudeの提案をユーザーが承認したもの（2026-12-05）

- P1: URL は `/books` とし、`/` からは `/books` へ転送する。書籍詳細は `/books/:bookId` にする
- P2: テンプレート由来の画面（`features/home`・`features/mypage`）と、そこでだけ使う画像は削除する
- P3: サイドバーの項目は「ホーム」だけにする。「書籍登録」「ゴミ箱」は、それぞれの画面を作るときに追加する
- P4: モックにあるクリアは、タグのダイアログの「クリア」だけのため、検索の行と絞り込みのパネルにはクリアを置かない。日付は日付欄の × で消す（検索の行は U12 で取り消し。絞り込みのパネルには置かないまま）
- P5: 並び替え・絞り込みのパネルは、検索の行の下に開く。並び替えは並び順のボタンを並べ（スマホは3列）、絞り込みは登録日・更新日・タグの順に並べる（スマホは項目名の下に入力欄を置く）。並び順のボタンの色と角丸は、選択できるタグと同じにする

## 設計

### テーマカラー

- `<html data-accent="indigo">` の属性で切り替える。値は `indigo`（藍・既定）・`green`（深緑）・`teal`（青碧）・`wine`（えんじ）・`plum`（葡萄）・`gold`（金茶）
- ライト / ダークは今の `<html class="dark">` のまま。共通の色は `:root` と `.dark` に1回だけ書き、テーマカラーごとには sidebar・accent-surface・accent・tint だけを書く。例外は深緑のライトで、共通の5色も上書きする（`:root:not(.dark)[data-accent="green"]` のように、ダークには適用しない）
- 属性がないときは藍になるよう、藍の値を `:root` と `.dark` に書く。属性を付ける処理は、選択機能とあわせて後で作る（それまでは常に藍で表示される）
- 色を塗る箇所は accent-surface、文字は accent を使う（ダークの accent は明るく、白文字が読めないため）

### 書籍一覧

- `BookListContainer` が `Suspense` で囲み、中の `BookListContent` が `useBookList` を呼んで `BookList`（表示だけ）に渡す
- 一覧は `useSuspenseQuery`、タグの候補は一覧の表示を待たせないため `useQuery` で取得する
- 検索条件・並び順・ページは URL のクエリパラメータに持つ。検索条件は検索ボタンか Enter で反映し、並び順は選んだ時点で反映する。どちらも1ページ目に戻す
- 検索中は前の一覧を残し、一定時間を超えたらオーバーレイを出す（`useTransitionSearchParams`・`useDelayedFlag`）
- 日付は、URL には利用者の時間の `yyyy-MM-dd` で持ち、API には UTC の日時に変換して送る（終了日は翌日 0:00）。URL の日付が不正なら条件から外す
- アイコンが null なら 📖 を表示する。読書状況の表示名が null なら表示しない
- 「読書中」の強調は、読書状況 ID（2）で判定する。表示名では判定しない
- 選べるタグは20個まで

### 踏襲元から変える点

- 戻る・進むで URL の検索条件が変わったら、入力欄もそれに合わせる（踏襲元では入力欄だけ前の値が残る）。並び順・ページだけが変わったときは、入力中の値を残す
- 日本語変換の確定の Enter では検索しない
- 0件のとき、「書籍が未登録」「条件に合う書籍がない」「ページが範囲外」を分けて表示する（範囲外は、書籍が消えたように読めないようにするため）。文言は「書籍が存在しません」「条件に合う書籍がありません」「このページには書籍がありません」。範囲外のときは、一覧の外に出る手段がないため「1ページ目へ」ボタンを置く（2026-12-05 ユーザー承認）
- タグで絞り込むダイアログの「クリア」は、タグを1つも選んでいないときは押せなくする（Claudeの提案・未承認）
- 絞り込みの候補のタグは、書籍一覧の取得と同時に取得を始める（書籍一覧の取得中は描画が中断されるため、そのままでは一覧の取得が終わるまで始まらない。踏襲元も同じ順番待ちになっている）
- クエリキーは入れ子にせず平らな配列にする（前方一致でまとめて無効化できるようにするため）
- 更新日は「◯日前」ではなく `2026/12/03` の形で表示する（モックに合わせる）

## タスク

### 土台（色・共通部品）

| # | タスク | ファイル（`frontend/` 配下） | 前提 |
|---|--------|----------|------|
| 1 | [x] 色の値の差し替え、トークンの追加、`lang="ja"` への変更 | `src/index.css`・`tailwind.config.js`・`index.html` | ― |
| 2 | [x] ボタンを主・副・削除の3種類にする | `src/components/ui/button/button.tsx`・`button.stories.tsx` | #1 |
| 3 | [x] ダイアログのヘッダー・見出し・余白 | `src/components/ui/dialog/dialog.tsx` | #1 |
| 4 | [x] 塗りを accent-surface に変える | `src/components/ui/pagination/pagination.tsx`・`src/components/ui/scroll-to-top-button/scroll-to-top-button.tsx` | #1 |
| 5 | [x] 選択できるタグの部品 | `src/components/ui/tag-chip/tag-chip.tsx`・`tag-chip.stories.tsx`・`src/components/index.ts` | #1 |
| 6 | [x] 既存の認証・ユーザー画面の塗り・エラーの色・角丸・影 | `src/features/{login,signup,updateuser,updatepassword}/components/` の各画面 | #1 |

### 画面の骨組み

| # | タスク | ファイル（`frontend/src/` 配下） | 前提 |
|---|--------|----------|------|
| 7 | [x] サイドバー・ヘッダーの見た目 | `components/layouts/dashboard/dashboard.tsx`・`dashboard.stories.tsx` | #1 |

### 書籍一覧

| # | タスク | ファイル（`frontend/src/` 配下） | 前提 |
|---|--------|----------|------|
| 8 | [x] パスの追加（`book`・`bookDetail`。一覧の名前はユーザーが `book` にした） | `config/paths.ts` | ― |
| 9 | [x] 日付から UTC の日時への変換 + テスト | `utils/date-util.ts`・`date-util.test.ts` | ― |
| 10 | [x] 一覧・タグの取得、クエリキー | `features/book/api/`（`get-books.ts`・`get-tags.ts`・`query-key.ts`） | ― |
| 11 | [x] クエリパラメータ名・並び順・読書状況 ID・検索条件の型 | `features/book/constants/`（`book-query-params.ts`・`book-sort-options.ts`・`reading-status.ts`）・`features/book/types/book-search-filter.ts` | ― |
| 12 | [x] 一覧の状態を組み立てるフック + テスト | `features/book/hooks/use-book-list.ts`・`use-book-list.test.tsx` | #8〜#11 |
| 13 | [x] カード・検索の行・タグの絞り込みダイアログ・一覧（表示だけ）と stories | `features/book/components/`（`book-card.tsx`・`book-search-bar.tsx`・`tag-filter-dialog.tsx`・`book-list.tsx`・`book-list.stories.tsx`） | #2〜#5, #11 |
| 14 | [x] Container（Suspense） | `features/book/components/book-list-container.tsx` | #12, #13 |
| 15 | [x] ルートの登録、テンプレート由来の画面の削除 | `app/components/router.tsx`・`app/components/dashboard-container.tsx`・`config/paths.ts`・`features/home/`・`features/mypage/`・`assets/react.svg` | #7, #14 |
| 16 | [x] 型チェック・ESLint・テスト（テストはレビュー後の修正の前に実行。修正後は未実行） | ― | #1〜#15 |

推奨着手順: #1〜#6 → #7 → #8〜#16。この3つの区切りごとに確認を受ける。

### スコープ外

- 一括選択・一括削除（U2）
- テーマカラーの選択・保存（U3）
- 実データでの動作確認
- 書籍登録・書籍詳細・ゴミ箱の画面

## 破綻ケース

- 読書状況のマスタで ID の意味が変わった場合: 「読書中」の強調が別の状況に付く
- 同じ形の一覧（ゴミ箱など）を作る場合: 検索の行・タグの絞り込みダイアログを `features/book` から共通の置き場所へ移すかを検討する
