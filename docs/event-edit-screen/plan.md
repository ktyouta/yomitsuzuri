# 出来事詳細画面（段階2：編集）

## 概要

出来事詳細（`/events/:eventId`）に［編集］ボタンを置き、出来事の項目（発生タイミング・内容）を編集できるようにする。`docs/event-detail-screen/plan.md` の後の段階。削除・復元・完全削除は段階3（`docs/event-delete-screen/plan.md`）で作る。

バックエンドの更新 API（`PUT /api/v1/events/:eventId`）は実装済みで、変更しない。URL・返却項目・データモデルを新たに決めないため、design-architect は省略した。

## 決定事項

### ユーザー決定事項

- U1: 出来事詳細の編集・削除・復元・完全削除を実装する。テストの実行は不要（2026-12-17。Claude が示した次の作業候補から、ユーザーが選択）
- U2: 段階2（編集）・段階3（削除・復元・完全削除）に分け、P1〜P6 で実装する（2026-12-17。Claude の差分設計に対し「お願い。テストの実行は不要」）

### Claudeの提案（U2 で承認）

- P1: ワード詳細と同じく、URL を変えずに閲覧モードと編集モードを切り替える。モードの状態は出来事詳細の hook（`use-event-detail.ts`）に持ち、Container は状態を持たない
- P2: ［編集］ボタンはワード詳細と同じ位置に置く（768px 以上は見出しの右、768px 未満は戻るの行の右）。削除済みの出来事は更新 API が 404 を返すため、ボタンを出さない
- P3: 編集モードはワードの編集モードと同じ形（上部に「キャンセル」、見出し、下部に［キャンセル］［保存］）。見出しは「出来事を編集」で固定する（出来事には名前に当たる項目がなく、詳細の見出しも「出来事」で固定しているため）。入力欄（発生タイミング・内容）は追加画面と同じ見た目にする。クリア・作品名の補足は置かない
- P4: 保存に成功したら、編集した出来事の詳細（`eventKeys.detail(eventId)`）だけを取り直し、閲覧モードに戻る。出来事タブの一覧は、staleTime が既定（0）のため開いたときに取り直される
- P5: 入力エラー（422）・編集中に削除された（404）は、画面上部のエラーに出す
- P6: フォームの検証は追加と同じ規則のため、追加用の zod スキーマ・フォームの型を使い回す。初期値への変換（`toUpdateEventFormValues`。null は空文字に）と送信値への変換（`toUpdateEventRequestBody`。空の発生タイミングは null に）は更新用に作る

## タスク

| # | タスク | ファイル | 依存 |
|---|---|---|---|
| 1 | [x] 更新の API | `features/book/api/update-event.ts` | ― |
| 2 | [x] 編集フォームの初期値への変換・送信値への変換 + テスト（テストは実行しない） | `features/book/types/update-event-request-type.ts`・`.test.ts` | #1 |
| 3 | [x] 編集モードの hook・フォーム、出来事詳細の hook にモードを持たせる | `features/book/hooks/`（`use-event-detail-edit.ts`・`use-event-detail-edit.form.ts`・`use-event-detail.ts`） | #1, #2 |
| 4 | [x] 出来事詳細に［編集］ボタン（props `onStartEdit`）+ stories | `features/book/components/event-detail.tsx`・`event-detail.stories.tsx` | ― |
| 5 | [x] 編集モード・Container + stories、出来事詳細の Container でモードを出し分ける | `features/book/components/`（`event-detail-edit.tsx`・`event-detail-edit-container.tsx`・`event-detail-edit.stories.tsx`・`event-detail-container.tsx`） | #3, #4 |
| 6 | [x] 型チェック・ESLint | ― | #1〜#5 |
| 7 | [ ] コミット（ユーザーが行う） | ― | #6 |

## 画面イメージ

### 閲覧モード（［編集］を追加）

```
[← 作品：夜の訪問者]                            [編集]  ← 768px 未満のみ
出来事  （削除済み）                              [編集]  ← 768px 以上
[📅 更新日 2026/12/17]
```

### 編集モード

```
[← キャンセル]
出来事を編集

発生タイミング ____________________
内容 *       ┌──────────────┐
                              [キャンセル] [保存]
```

## 破綻ケース

- 別の端末で同じ出来事を更新する使い方が増えた場合: 更新 API に更新日時を足して、上書きを検出する必要がある
- 追加と更新で入力の規則が分かれた場合: スキーマを分ける（P6）
- staleTime を設定した場合: 出来事タブの一覧に古い値が残るため、一覧の無効化も必要になる（P4）
