# 人物詳細画面（段階2：編集）

## 概要

人物詳細（`/characters/:characterId`）に［編集］ボタンを置き、人物の項目（名前・年齢・性別・職業・特徴・メモ）を編集できるようにする。`docs/character-detail-screen/plan.md` の段階2。

バックエンドの更新 API（`PUT /api/v1/characters/:characterId`）は実装済みで、変更しない。URL・返却項目・データモデルを新たに決めないため、design-architect は省略した。

## 決定事項

### ユーザー決定事項

- U1: 人物の編集画面を実装する。テストの実行は不要（2026-12-13。ユーザー指示）
- U2: 保存に成功したら、編集した人物の詳細だけを取り直し、その人物詳細の閲覧モードに戻る（2026-12-13。ユーザー決定）
  - 理由: 保存後に表示しているのは編集した人物の詳細だけ。人物一覧・他の人物の詳細（関係の行に名前が出る）は、staleTime が既定（0）のため、画面を開いたときに取り直される
  - 見送った案: 登場人物のクエリ（`['character']`）をまとめて無効化する（今の設定では効果がない）

### Claudeの提案（ユーザーは U2 の指示とともに「進めて」と承認。以下の項目は個別の明示的な承認なし）

- P1: 書籍詳細・作品詳細と同じく、URL を変えずに閲覧モードと編集モードを切り替える（編集用のルートは作らない）
  - 見送った案: 別ページ `/characters/:characterId/edit`（書籍・作品の編集と操作の形がそろわない）
- P2: ［編集］ボタンは作品詳細と同じ位置に置く（768px 以上は見出しの右、768px 未満は戻るの行の右）。削除済みの人物は更新 API が 404 を返すため、ボタンを出さない
- P3: 編集モードは作品の編集モードと同じ形（上部に「キャンセル」、見出し「{人物名} を編集」、下部に［キャンセル］［保存］）。項目の並び・入力欄は人物の追加画面と同じ。クリアは置かない
- P4: 性別のマスタが削除済み（`genderId` はあるが `genderLabel` が null）の場合、フォームの初期値は「未選択」にする（閲覧では `―` と表示しており、元の ID を送ると無効な性別として 422 になるため）
- P6: 更新 API は更新日時（`updatedAt`）を受け取らないため、作品の編集のような他の画面での更新の検出はしない
- P7: フォームの検証は追加と同じ規則のため、更新用の型ファイルで追加用の zod スキーマ・フォームの型を使い回す（`CharacterFormSchema` 等への改名はしない）。初期値への変換（`toUpdateCharacterFormValues`。P4 の判定もここ）と送信値への変換（`toUpdateCharacterRequestBody`）は更新用に作る。検証規則が追加と更新で分かれたらスキーマも分ける
- P8: 性別の候補は人物詳細の表示中に先行取得を始める（`use-character-detail.ts` で `usePrefetchQuery(gendersQueryOptions)`。人物の追加と同じ形）。編集モードに入ったときに Suspense で画面全体が読み込み中に切り替わるのを防ぐため
- P9: 性別の選択欄の選択肢（先頭の「未選択」+ 候補）の組み立てを、追加と編集で共通の hook `use-gender-options.ts` にする（追加の hook から移す）
- P10: 名前の重複（409）・編集中に削除された（404）は、作品の編集と同じく画面上部のエラーにメッセージだけを出す

## タスク

| # | タスク | ファイル | 依存 |
|---|---|---|---|
| 1 | [x?] 更新の API・`CharacterDetailType` の export・性別の取得のコメント修正 | `features/book/api/`（`update-character.ts`・`get-character.ts`・`get-genders.ts`） | ― |
| 2 | [x?] 編集フォームの初期値への変換・送信値への変換 + テスト（テストは実行しない） | `features/book/types/update-character-request-type.ts`・`.test.ts` | #1 |
| 3 | [x?] 編集モードの hook・フォーム、性別の選択肢の hook（追加の hook から移す）、人物詳細の hook で性別を先行取得 | `features/book/hooks/`（`use-character-detail-edit.ts`・`use-character-detail-edit.form.ts`・`use-gender-options.ts`・`use-create-character.ts`・`use-character-detail.ts`） | #1, #2 |
| 4 | [x?] 人物詳細に［編集］ボタン（props `onStartEdit`）+ stories | `features/book/components/character-detail.tsx`・`character-detail.stories.tsx` | ― |
| 5 | [x?] 編集モード・Container + stories、人物詳細の Container でモードを出し分ける（モードの state は人物詳細の hook `use-character-detail.ts` に持つ。Container は状態を持たない） | `features/book/components/`（`character-detail-edit.tsx`・`character-detail-edit-container.tsx`・`character-detail-edit.stories.tsx`・`character-detail-container.tsx`・`hooks/use-character-detail.ts`） | #3, #4 |
| 6 | [x] 型チェック・ESLint | ― | #1〜#5 |
| 7 | [ ] コミット（ユーザーが行う） | ― | #6 |

## 画面イメージ

### 閲覧モード（［編集］を追加）

```
[← 作品：夜の訪問者]                            [編集]  ← 768px 未満のみ
山田 太郎  （削除済み）                           [編集]  ← 768px 以上
[📅 更新日 2026/12/12]
```

### 編集モード

```
[← キャンセル]
山田 太郎 を編集

名前 *      ____________________
年齢 [      ]   性別 [未選択 ▼]
職業 [                ]
特徴 ┌──────────────┐
メモ ┌──────────────┐
                              [キャンセル] [保存]
```

## 破綻ケース

- 別の端末で同じ人物を更新する使い方が増えた場合: 更新 API に更新日時を足して、上書きを検出する必要がある（P6）
- 追加と更新で入力の規則が分かれた場合: スキーマを分ける（P7）
- staleTime を設定した場合: 人物一覧・他の人物の詳細に古い値が残るため、それらの無効化が必要になる（U2）
