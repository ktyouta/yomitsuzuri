# 関係の操作（人物詳細の段階4・作品詳細の関係タブ）

## 概要

人物詳細（`/characters/:characterId`）の関係セクションで、関係を追加・編集・削除できるようにする（`docs/character-detail-screen/plan.md` の段階4）。あわせて、作品詳細の関係タブ（`/works/:workId/relations`）を作り、作品の関係の一覧・人物での絞り込み・追加・編集・削除・復元・完全削除を置く。

関係の方針は `docs/character-relation/plan.md`、削除・復元の方針は `docs/delete-restore/plan.md` を参照。API は実装済み（一覧・登録・更新・削除・復元・完全削除）。URL・返却項目・データモデルを新たに決めないため、design-architect は省略した。

## 決定事項

### ユーザー決定事項

- U1: 範囲は、人物詳細での関係の追加・編集・削除と、関係タブ（一覧・追加・編集・削除・復元・完全削除）とする（2026-12-13。Claude の推奨案をユーザーが選択）
  - 理由: 人物詳細の取得 API は削除済みの関係を返さないため、削除した関係を画面から戻すには関係タブが要る（delete-restore U9 は子データを一覧から復元する。U3 は画面上に復元の手段がない論理削除を採らない）
  - 見送った案: 人物詳細だけ（削除した関係を戻せない）、人物詳細で復元まで（人物詳細の API の返却項目を変える）
- U2: テストは実行しない（2026-12-13。ユーザー指示）
- 既存の決定（`docs/character-detail-screen/plan.md` U3）: 追加・編集ダイアログは内部に状態を持たない表示だけの部品にし、フォームの状態・送信は人物詳細と関係タブで共通の hook に置く
- 既存の決定（`docs/character-relation/plan.md` U15）: 関係の行の操作は、行末のメニュー（`⋯`）から選ぶ

### Claudeの提案をユーザーが承認したもの（2026-12-13。「お願い」とまとめて承認。共通 hook は既存の U3 のとおり）

#### 共通
- P1: 追加・編集は同じダイアログ（「[人物▼] は [相手▼] の [関係名]」）。人物・相手の候補は、同じ作品の削除されていない人物（人物・相手とも同じ候補）
  - 相手の候補から選択中の人物を除く形（character-relation の画面イメージの注記）は採らず、同じ人物を選んだ場合は画面の検証で止める（除く形は、人物を選び直したときに相手を空に戻す処理が要るため）
  - 候補は人物一覧 API（`GET /works/:workId/characters`）から取り、削除済みを除いて選択肢にする（`hooks/use-character-options.ts`。ダイアログと関係タブの絞り込みで使う）
  - ダイアログは開いている間だけ Container（`character-relation-dialog-container.tsx`）をマウントし、その中で共通 hook と人物一覧の取得を行い、専用の Suspense で包む（人物詳細全体が人物一覧の取得を待たないため。開くたびにフォームの初期値とエラーが作り直される）。人物詳細・関係タブでは、表示中に人物一覧の先行取得を始める（`charactersQueryOptions` を切り出す）
  - 選択欄の先頭は値が空の「選択してください」。未選択・人物と相手が同じ・関係名が空・関係名が 50 文字を超える場合は、画面で止める（関係名の上限は `constants/character-relation-field-limit.ts` に置く）
  - API のエラー（409 の重複・422 の項目エラー）は、ダイアログの中にメッセージと項目エラーを表示する（character-relation P2）。保存中は保存ボタンを押せなくする（ページの読み込み中の表示はダイアログの後ろに隠れるため）
  - 人物詳細で、人物と相手の両方を表示中の人物以外に変えて保存した場合、その関係は人物詳細の一覧から消える（入力どおりの結果として受け入れる）
- P2: 行末の `⋯` を押すと小さなメニューを出す。削除されていない関係は［編集］［削除］、削除済みの関係（関係タブだけ）は［復元］［完全に削除］
  - メニューは共通の部品 `components/ui/action-menu/` にする。開閉の状態は持たず、開いている関係の ID を hook が持つ（表示用の部品に状態を持たせないため）
- P3: 削除・復元・完全削除は、確認ダイアログを出してから実行する（人物の操作と同じ）
  - 削除:「この関係を削除しますか？」／復元:「この関係を復元しますか？」／完全削除:「この関係を完全に削除しますか？／完全に削除すると、元に戻せません。」
  - 失敗したときは、関係の一覧の上にメッセージを出す（人物詳細では、人物の操作のエラーとは別に持つ）
  - 確認ダイアログの対象は、種類（削除・復元・完全削除）と関係 ID を1つの状態で持つ。関係ごとに対象が変わるため、更新・削除・復元・完全削除の mutation は関係 ID を実行時の引数で受け取る
- P4: 成功したら、表示している一覧だけを取り直す（人物の編集の U2 と同じ考え方）。人物詳細では人物詳細、関係タブでは関係の一覧。もう一方の画面は、開いたときに取り直される
  - 取り直す対象は、共通 hook の呼び出し側が成功時の処理として渡す
- P5: 関係の行は、今の `character-relation-row.tsx` を広げて、メニューと削除済みの表示（薄く表示し「削除済み」の札）を足す。props は関係の値（名前・関係名・削除済みか）にし、人物詳細と関係タブのどちらの型にも依存しない

#### 人物詳細
- P6: 関係の見出しの右に［＋関係を追加］を置く（人物タブの［＋人物を追加］と同じ見た目）。追加ダイアログは、人物に表示中の人物を選んだ状態で開く
- P7: 削除済みの人物では、これまでどおり関係のセクションを出さない

#### 関係タブ
- P8: 作品の関係を一覧にする。削除済みの関係は末尾に薄く表示する（delete-restore U12）。並びは API で決める（人物タブの U2 と同じく、一覧取得のリポジトリの並びの先頭に `deleteFlg` の昇順を足す）
- P9: 一覧の上に「人物で絞り込み [すべて ▼]」と［＋関係を追加］を置く。絞り込みは、選んだ人物が人物または相手である関係だけを出す（画面で絞り込む。character-relation P2）。「すべて」は選び直せるよう、選べる選択肢として先頭に置く
- P10: 0件のときは「まだ関係が登録されていません。」と表示する（人物タブの空の表示と同じ形）。絞り込みで0件のときは「この人物の関係はありません。」
- P11: 人物タブと同じく、関係タブは専用の Suspense を持つ。一覧の取得が 404 のときは `NotFoundError` を投げる（人物タブの U6 と同じ）

## タスク

| # | タスク | ファイル | 依存 |
|---|---|---|---|
| 1 | [x?] 関係一覧の並びの先頭に `deleteFlg` の昇順を足す（interface のコメントも直す） | `backend/src/infrastructure/book/repository/get-list-character-relation/get-list-character-relation.repository.ts`・`backend/src/domain/book/repository/get-list-character-relation/get-list-character-relation.repository.interface.ts` | ― |
| 2 | [x?] 関係の API（一覧・登録・更新・削除・復元・完全削除）・クエリキー・人物一覧の取得設定の切り出し | `features/book/api/`（`get-characters.ts`・`get-character-relations.ts`・`create-character-relation.ts`・`update-character-relation.ts`・`delete-character-relation.ts`・`restore-character-relation.ts`・`hard-delete-character-relation.ts`・`query-key.ts`） | ― |
| 3 | [x?] 関係名の上限・フォームの型・zod・送信値への変換 + テスト（テストは実行しない） | `features/book/constants/character-relation-field-limit.ts`・`features/book/types/character-relation-request-type.ts`・`.test.ts` | #2 |
| 4 | [x?] 共通 hook（追加・編集ダイアログ、行の操作） | `features/book/hooks/`（`use-character-relation-dialog.ts`・`use-character-relation-dialog.form.ts`・`use-character-relation-actions.ts`・`use-character-options.ts`） | #2, #3 |
| 5 | [x?] 共通部品（⋯メニュー・関係の行・追加・編集ダイアログとその Container・確認ダイアログ）+ stories | `components/ui/action-menu/`（`action-menu.tsx`・`.stories.tsx`）・`components/index.ts`・`features/book/components/`（`character-relation-row.tsx`・`character-relation-dialog.tsx`・`character-relation-dialog-container.tsx`・`character-relation-dialog.stories.tsx`・`character-relation-confirm-dialog.tsx`） | #4 |
| 6 | [x?] 人物詳細の関係セクションに追加・メニューを組み込む + stories | `features/book/hooks/use-character-detail.ts`・`features/book/components/`（`character-detail.tsx`・`character-detail-container.tsx`・`character-detail.stories.tsx`） | #4, #5 |
| 7 | [x?] 関係タブ（一覧・絞り込み・操作）・Container + stories | `features/book/hooks/use-work-relations.ts`・`features/book/components/`（`work-relations.tsx`・`work-relations-container.tsx`・`work-relations.stories.tsx`） | #4, #5 |
| 8 | [x?] ルートの登録（作品詳細の子） | `frontend/src/app/components/router.tsx` | #7 |
| 9 | [x] 型チェック・ESLint | ― | #1〜#8 |
| 10 | [ ] コミット（ユーザーが行う） | ― | #9 |

## 画面イメージ

### 人物詳細の関係セクション

```
関係                                       [＋関係を追加]
┌──────────────────────────────────────────────────┐
│ 山田 は 佐藤 の 兄                            [⋯] │
│ 鈴木 は 山田 の 上司                          [⋯] │ ─→ ┌────┐
└──────────────────────────────────────────────────┘    │編集│
                                                        │削除│
                                                        └────┘
```

### 関係タブ

```
人物で絞り込み [すべて ▼]                  [＋関係を追加]
┌──────────────────────────────────────────────────┐
│ 山田 は 佐藤 の 兄                            [⋯] │
│ 鈴木 は 山田 の 上司                          [⋯] │
│ 田中 は 佐藤 の 友人  （削除済み・薄く）       [⋯] │ ─→ 復元／完全に削除
└──────────────────────────────────────────────────┘
```

### 追加・編集ダイアログ

```
┌ 関係を追加 ─────────────────────────────┐
│ [山田 ▼] は [佐藤 ▼] の [兄          ]  │
│ ※ エラー（重複など）                     │
│                    [キャンセル] [保存]  │
└─────────────────────────────────────────┘
```

## 破綻ケース

- 人物が多い作品（数十人）: 選択欄では探しにくくなり、検索付きの選択が必要になる
- 関係の操作を連続して行う使い方が中心になる場合: メニューより、ボタンを常に表示する形のほうが速い（character-relation の破綻ケースと同じ）
- staleTime を設定した場合: 人物詳細と関係タブの、もう一方の一覧の無効化が必要になる（P4）
- 人物詳細でも削除済みの関係を見せる場合: 人物詳細の API の返却項目を変える
