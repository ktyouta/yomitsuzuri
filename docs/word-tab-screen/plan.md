# 作品詳細の気になるワードタブ

## 概要

作品詳細のワードタブ（`/works/:workId/words`）に、気になるワードの一覧・追加・編集・削除・復元・完全削除を作る。あわせて、編集ダイアログでメモを扱うため、気になるワードの1件取得 API（`GET /api/v1/words/:wordId`）を新設する。

ワードの API（一覧・登録・更新・削除・復元・完全削除）は実装済み（`docs/word-list`・`word-create`・`word-update`・`word-delete`・`delete-restore` の各 plan.md）。削除・復元の方針は `docs/delete-restore/plan.md` を参照。

## 決定事項

### ユーザー決定事項

- U1: 一覧 API はメモを返さない（一覧に表示しないため。既存の word-list の決定を維持）。編集ダイアログのメモは、1件取得 API を新設して、ダイアログを開くときに取得する（2026-12-14。Claude が示した案A（一覧にメモを返して表示）・案A'（返すが表示しない）・案B（1件取得 API）から、ユーザーが案B を選択）
  - 見送った案: 一覧にメモを表示する（情報量が増えすぎる）、一覧でメモを返すが表示しない（表示しないものを返す意味がない）
- U2: テストは書くが実行しない（2026-12-14。ユーザー指示）
- U3: ワードのカードを押すと、人物と同じくワード詳細ページへ移るイメージ（2026-12-14。ユーザーの想定。戻るリンクに作品名を出すため、1件取得 API で作品名を返す）
  - これに伴い、1件取得 API を人物詳細の取得 API と同じ形に直した（2026-12-14。ユーザーの「バックエンドを直して（作品名を返す）」の指示による）。返却項目は `{ id, workId, workTitle, text, memo, page, updatedAt, deleteFlg }`。削除済みのワードも `deleteFlg` 付きで返し、ワードが削除済みであることでは 404 にしない（削除済みの詳細画面から復元・完全削除するため）
  - 作品名以外の変更（updatedAt・deleteFlg・削除済みを返す）は、Claude が詳細ページ案の一部として提案したもので、ユーザーの個別の承認は未確認
  - P1 の返却項目・404 条件・「削除済みは返さない」は、この変更で置き換えた
- 未決定（再設計が必要）: 画面構成。ワード詳細ページ（`/words/:wordId`。人物詳細と同じ形）・追加画面（`/works/:workId/word-create`）を作る案を Claude が提案中。採用する場合、P3（⋯メニュー）・P4（追加・編集ダイアログ）・P8・P9 は取り下げる

### Claudeの提案をユーザーが承認したもの（2026-12-14。設計確認で「よい」とまとめて承認）

- P1: 1件取得 API `GET /api/v1/words/:wordId`
  - URL は定義済みの定数 `WORDS_ID`（更新・削除と同じリソース）
  - 返却項目は `{ id, workId, text, memo, page }`
  - 404 の条件は更新 API と同じ（ワードが存在しない・他ユーザーの書籍のワード・ワード、作品または書籍が論理削除済み）。文言も同じ「気になるワードが見つかりませんでした。」
  - 削除済みのワードは返さない（編集にだけ使い、削除済みは編集できないため）
- P2: 一覧の並びの先頭に `deleteFlg` の昇順を足し、削除済みを末尾にする（delete-restore U12。人物・関係の一覧と同じ）
- P3: 画面は関係タブ（`docs/character-relation-screen/plan.md`）と同じ形にする
  - 一覧の上の右に［＋ワードを追加］。行は「ワード・p.42（ページが未入力なら出さない）」と行末の `⋯` メニュー
  - メニューは、削除されていないワードが［編集］［削除］、削除済みが［復元］［完全に削除］。削除済みは末尾に薄く表示し「削除済み」の札を付ける
  - `work-detail-screen/plan.md` の仮の画面イメージにあった［編集］［削除］の常時表示は、`⋯` メニューに置き換える
  - 0件のときは「まだワードが登録されていません。」
- P4: 追加・編集は同じダイアログ（ワード・ページ・メモの3項目）
  - 編集ダイアログは、開いている間だけ Container をマウントして1件取得し、専用の Suspense で包む（取得中は読み込み中を表示する）
  - 画面での検証: ワードが空・100 文字を超える、メモが 2000 文字を超える、ページが1未満の整数でない場合は止める（上限は `constants/word-field-limit.ts`）
  - API のエラー（409 の重複・422 の項目エラー）は、ダイアログの中に表示する。保存中は保存ボタンを押せなくする
- P5: 削除・復元・完全削除は確認ダイアログを出してから実行する（文言は関係と同じ形：「このワードを削除しますか？」など）。失敗したときは一覧の上にメッセージを出す。成功したら一覧を取り直す
- P6: 確認ダイアログの共通部品化は今回の範囲外とする（作品・人物・関係に続く4つ目の重複になる。原則に沿わない妥協案・技術的負債として残し、別の作業として提案する）
- P7: 一覧の取得が 404 のときは `NotFoundError` を投げる（人物タブ・関係タブと同じ）
- P8: 編集の保存に成功したら、そのワードの1件取得のキャッシュを消す（取り直しでは足りない。キャッシュがあると、開き直したときに保存前の値がフォームの初期値になるため。人物詳細の前例と同じ）
- P9: 編集ダイアログの1件取得は Suspense を使わない通常の取得にし、取得中はダイアログの中に読み込み中を、404 などの失敗はダイアログの中にメッセージを表示する（Suspense の前例のままだと、別のタブで削除済みだった場合などに、画面全体が NotFound になるため）

## タスク

### バックエンド

| # | タスク | ファイル | 前提 |
|---|--------|----------|------|
| 1 | [ ] 一覧の並びの先頭に `deleteFlg` の昇順を足す（interface の JSDoc も直す） | `backend/src/infrastructure/book/repository/get-list-word/get-list-word.repository.ts`・`backend/src/domain/book/repository/get-list-word/get-list-word.repository.interface.ts` | ― |
| 2 | [ ] Repository interface `IGetWordRepository` | `backend/src/domain/book/repository/get-word/`（`get-word.repository.interface.ts`・`index.ts`）・`domain/book/repository/index.ts` | ― |
| 3 | [ ] DTO `GetWordResultDto` + テスト | `backend/src/application/book/dto/get-word-result/`（`get-word-result.dto.ts`・`.test.ts`・`index.ts`）・`dto/index.ts` | ― |
| 4 | [ ] Usecase `GetWordUsecase` の契約テスト（実装前） | `backend/src/application/book/usecase/get-word/get-word.usecase.test.ts` | #2, #3 |
| 5 | [ ] Usecase `GetWordUsecase` 実装 | `backend/src/application/book/usecase/get-word/`（`get-word.usecase.ts`・`index.ts`）・`usecase/index.ts` | #4 |
| 6 | [ ] Repository 実装 `GetWordRepository` | `backend/src/infrastructure/book/repository/get-word/`（`get-word.repository.ts`・`index.ts`）・`repository/index.ts` | #2 |
| 7 | [ ] Controller `getWord`（`WORDS_ID` の GET）と集約ルーターへの登録 | `backend/src/presentation/book/controller/get-word/`（`get-word.controller.ts`・`index.ts`）・`controller/index.ts`・`controller/book/book.controller.ts` | #5, #6 |

### フロントエンド

| # | タスク | ファイル | 前提 |
|---|--------|----------|------|
| 8 | [ ] ワードの API（一覧・1件・登録・更新・削除・復元・完全削除）とクエリキー（`wordKeys`: list・detail） | `frontend/src/features/book/api/`（`get-words.ts`・`get-word.ts`・`create-word.ts`・`update-word.ts`・`delete-word.ts`・`restore-word.ts`・`hard-delete-word.ts`・`query-key.ts`） | #7 |
| 9 | [ ] 項目の上限・フォームの型・zod・送信値への変換 + テスト | `frontend/src/features/book/constants/word-field-limit.ts`・`frontend/src/features/book/types/word-request-type.ts`・`.test.ts` | #8 |
| 10 | [ ] hook（追加・編集ダイアログ、ワードタブ） | `frontend/src/features/book/hooks/`（`use-word-dialog.ts`・`use-word-dialog.form.ts`・`use-work-words.ts`） | #8, #9 |
| 11 | [ ] 部品（ワードの行・追加・編集ダイアログとその Container・確認ダイアログ）+ stories | `frontend/src/features/book/components/`（`word-row.tsx`・`word-dialog.tsx`・`word-dialog-container.tsx`・`word-dialog.stories.tsx`・`word-confirm-dialog.tsx`） | #10 |
| 12 | [ ] ワードタブ（一覧・操作）・Container + stories | `frontend/src/features/book/components/`（`work-words.tsx`・`work-words-container.tsx`・`work-words.stories.tsx`） | #10, #11 |
| 13 | [ ] ルートの登録（作品詳細の子） | `frontend/src/app/components/router.tsx` | #12 |
| 14 | [ ] 型チェック・ESLint | ― | #1〜#13 |
| 15 | [ ] コミット（ユーザーが行う） | ― | #14 |

## 画面イメージ

### ワードタブ

```
                                          [＋ワードを追加]
┌──────────────────────────────────────────────────┐
│ 赤い封筒                     p.42             [⋯] │
│ 時計が遅れていた             p.88             [⋯] │ ─→ 編集／削除
│ 黒い手袋                                      [⋯] │  （ページ未入力）
│ 古い鍵  （削除済み・薄く）                    [⋯] │ ─→ 復元／完全に削除
└──────────────────────────────────────────────────┘
```

### 追加・編集ダイアログ

```
┌ ワードを編集 ───────────────────────────┐
│ ワード  [赤い封筒                    ]  │
│ ページ  [42    ]                        │
│ メモ    [犯人の手がかり？           ]   │
│         [                           ]   │
│ ※ エラー（重複など）                     │
│                    [キャンセル] [保存]  │
└─────────────────────────────────────────┘
```

## 破綻ケース

- 一覧にメモ（またはその一部）を表示したくなった場合: 一覧 API の返却項目にメモを足す必要がある（word-list の破綻ケースと同じ）
- ワードが数百件になる場合: ページングや検索が必要になる
- 出来事タブなど、同じ形のタブがさらに増える場合: 確認ダイアログ・行の操作の重複が増え、共通化が必要になる（P6）
- 章や％など、ページ以外の位置を持つ場合・手動で並べ替える場合: ページの順では並べられない

## クラス仕様（契約）

### GetWordUsecase（Usecase）

- **不変条件**: なし（状態を持たない）

| メソッド | 事前条件（違反時の例外） | 事後条件 | 決定的でない処理 |
|---|---|---|---|
| execute({ userId, wordId }) | wordId が空でない（違反時は `WordId.of` が「気になるワードIDが設定されていません。」を投げ、ワードを問い合わせない） | ワードが取得できない場合（存在しない・他ユーザーの書籍のワード・作品または書籍が論理削除済み）は `NOT_FOUND`。取得できた場合は、論理削除済みのワードを含め、その内容の `GetWordResultDto` を返す | なし |

- **テストケース**: 取得したワードをそのまま返す / memo・page が null のワードも null のまま返す / 論理削除済みのワードもそのまま返す / 取得できない場合は NOT_FOUND / findWord に userId・wordId が渡る / wordId が空なら例外になり、問い合わせない

### GetWordResultDto（DTO）

- **不変条件**: value は生成後に変わらない

| メソッド | 事前条件（違反時の例外） | 事後条件 | 決定的でない処理 |
|---|---|---|---|
| constructor(word) | なし | value は id・workId・workTitle・text・memo・page・updatedAt・deleteFlg を入力のまま保持する（null は null のまま） | なし |

- **テストケース**: ワードから生成でき全項目が一致する / memo・page が null の場合は null のまま / 削除フラグが true の場合は true のまま
