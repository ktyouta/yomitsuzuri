# マスタ一覧取得 API（アイコン・読書状況・性別）

## 概要

書籍・作品・登場人物の登録・更新画面で使う選択肢（アイコン・読書状況・性別）を返す API を作る。登録・更新 API は ID で受け取るため、画面が選択肢の ID と表示内容を取得する手段として必要になる。

対象はバックエンドのみ。アイコンから順に、別々のエンドポイントとして実装する。

## 決定事項

### ユーザー決定事項

- U1: アイコン・読書状況・性別の選択肢を返す API を、それぞれ実装する。まずアイコンから実装する（2026-12-03 ユーザー指示）。次に性別、最後に読書状況を実装する（ユーザー指示）

### Claudeの提案をユーザーが承認したもの（2026-12-03）

- P1: URL は `GET /api/v1/icons`（API 定数は `ICONS`）。読書状況・性別は `/reading-statuses`・`/genders` とする
  - 見送った案: `/masters/icons`（「マスタ」は DB の分類で、公開 API に内部の都合が出る）、`/books/icons`（`/books/:bookId` と形が重なる。アイコンは作品でも使う）
- P2: レスポンスは既存の一覧と同じ `data: { list }` とし、アイコンは `id`・`emoji` を返す。読書状況・性別は `id`・`label` を返す
- P3: 並びは ID の昇順とする（表示順の列は追加しない）
- P4: 認証を必須とする。全ユーザー共通のデータのため、ユーザーでは絞り込まない
- P5: 論理削除されていないものだけを返す（登録・更新 API の有効性判定で受け付けるものと一致させる）
  - 論理削除されたアイコンを使っている書籍・作品を編集する場合は、画面で選び直してもらう。更新 API が `INVALID_ICON` を返す既存の未決事項（`docs/delete-restore/plan.md`）は、この API では解消しない
- P6: book コンテキストに置き、各層のフォルダ名は `get-list-icon`（dto は `get-list-icon-result`）とする（性別は `get-list-gender`、読書状況は `get-list-reading-status`）。3つのマスタで共通の型・基底クラスは作らない

## タスク

### バックエンド（アイコン）

| # | タスク | ファイル（`backend/src/` 配下） | 前提 |
|---|--------|----------|------|
| 1 | [x?] API 定数 `ICONS` 追加 | `constant/api-endpoint/api-endpoint.const.ts` | ― |
| 2 | [x?] `IconListItem` と Repository interface 定義 | `domain/book/repository/get-list-icon/`（`.repository.interface.ts`・`index.ts`）、`domain/book/repository/index.ts` | ― |
| 3 | [x?] 結果 DTO 定義 + テスト | `application/book/dto/get-list-icon-result/`（`.dto.ts`・`.dto.test.ts`・`index.ts`）、`dto/index.ts` | #2 |
| 4 | [x?] Usecase 実装 + 契約テスト | `application/book/usecase/get-list-icon/`（`.usecase.ts`・`.usecase.test.ts`・`index.ts`）、`usecase/index.ts` | #2, #3 |
| 5 | [x?] Repository 実装 | `infrastructure/book/repository/get-list-icon/`（`.repository.ts`・`index.ts`）、`repository/index.ts` | #2 |
| 6 | [x?] Controller 実装・ルーター登録 | `presentation/book/controller/get-list-icon/`（`.controller.ts`・`index.ts`）、`controller/index.ts`、`controller/book/book.controller.ts` | #1, #4, #5 |
| 7 | [ ] テスト実行 | ― | #3, #4 |
| 8 | [x] コミット | ― | #1〜#7 |

### バックエンド（性別）

性別は未入力を NULL で表しマスタに行を持たないため、「未選択」は一覧に含めない（必要なら画面側で用意する）。

| # | タスク | ファイル（`backend/src/` 配下） | 前提 |
|---|--------|----------|------|
| 9 | [x?] API 定数 `GENDERS` 追加 | `constant/api-endpoint/api-endpoint.const.ts` | ― |
| 10 | [x?] `GenderListItem` と Repository interface 定義 | `domain/book/repository/get-list-gender/`、`domain/book/repository/index.ts` | ― |
| 11 | [x?] 結果 DTO 定義 + テスト | `application/book/dto/get-list-gender-result/`、`dto/index.ts` | #10 |
| 12 | [x?] Usecase 実装 + 契約テスト | `application/book/usecase/get-list-gender/`、`usecase/index.ts` | #10, #11 |
| 13 | [x?] Repository 実装 | `infrastructure/book/repository/get-list-gender/`、`repository/index.ts` | #10 |
| 14 | [x?] Controller 実装・ルーター登録 | `presentation/book/controller/get-list-gender/`、`controller/index.ts`、`controller/book/book.controller.ts` | #9, #12, #13 |
| 15 | [ ] テスト実行 | ― | #11, #12 |
| 16 | [x] コミット | ― | #9〜#15 |

### バックエンド（読書状況）

書籍の登録では読書状況を受け取らない（`ReadingStatusId.INITIAL` の未読になる）ため、この一覧は書籍の更新で使う。

| # | タスク | ファイル（`backend/src/` 配下） | 前提 |
|---|--------|----------|------|
| 17 | [x?] API 定数 `READING_STATUSES` 追加 | `constant/api-endpoint/api-endpoint.const.ts` | ― |
| 18 | [x?] `ReadingStatusListItem` と Repository interface 定義 | `domain/book/repository/get-list-reading-status/`、`domain/book/repository/index.ts` | ― |
| 19 | [x?] 結果 DTO 定義 + テスト | `application/book/dto/get-list-reading-status-result/`、`dto/index.ts` | #18 |
| 20 | [x?] Usecase 実装 + 契約テスト | `application/book/usecase/get-list-reading-status/`、`usecase/index.ts` | #18, #19 |
| 21 | [x?] Repository 実装 | `infrastructure/book/repository/get-list-reading-status/`、`repository/index.ts` | #18 |
| 22 | [x?] Controller 実装・ルーター登録 | `presentation/book/controller/get-list-reading-status/`、`controller/index.ts`、`controller/book/book.controller.ts` | #17, #20, #21 |
| 23 | [ ] テスト実行 | ― | #19, #20 |
| 24 | [ ] コミット | ― | #17〜#23 |

### スコープ外

- フロントエンド

## 破綻ケース

- 表示順を変えたい・途中に差し込みたい場合: ID の昇順では対応できず、表示順の列が必要になる（割り当て済みの ID の意味は変えられない）
- 書籍用と作品用で選択肢を分ける場合: 一覧と有効性判定の両方に、用途の条件が必要になる
- 利用者が独自のアイコンを追加できるようにする場合: 所有者の列と、ユーザーでの絞り込みが必要になる
- 「選択できる」条件が、論理削除されていないこと以外にも増える場合: 一覧と有効性判定（`IconValidityRepository`・`GenderValidityRepository`・`ReadingStatusValidityRepository`）の条件が別々にあるため、両方を直す必要がある

## クラス仕様（契約）

### GetListIconUsecase（application）

- **不変条件**: なし

| メソッド | 事前条件（違反時の例外） | 事後条件 | 決定的でない処理 |
|---|---|---|---|
| `execute()` | なし | 取得した一覧を、受け取った順のまま DTO にして返す（0件なら空の一覧） | なし |

- **テストケース**: 一覧を受け取った順のまま返す／0件で空の一覧

### GetListIconResultDto（application）

| メソッド | 事前条件（違反時の例外） | 事後条件 | 決定的でない処理 |
|---|---|---|---|
| `constructor(list)` | なし | `value` が `{ list: 各行の id・emoji }` になる（受け取った順のまま） | なし |

- **テストケース**: アイコン一覧から受け取った順のまま DTO を生成できる／0件で空の一覧

### IGetListIconRepository（domain interface / infrastructure 実装）

| メソッド | 事後条件 |
|---|---|
| `findIconList()` | 論理削除されていないアイコンを、ID の昇順で全件返す（なければ空配列） |

- **テストケース**: Repository のテスト基盤がないため、なし（実際の DB では未確認）

### GetListGenderUsecase（application）

- **不変条件**: なし

| メソッド | 事前条件（違反時の例外） | 事後条件 | 決定的でない処理 |
|---|---|---|---|
| `execute()` | なし | 取得した一覧を、受け取った順のまま DTO にして返す（0件なら空の一覧） | なし |

- **テストケース**: 一覧を受け取った順のまま返す／0件で空の一覧

### GetListGenderResultDto（application）

| メソッド | 事前条件（違反時の例外） | 事後条件 | 決定的でない処理 |
|---|---|---|---|
| `constructor(list)` | なし | `value` が `{ list: 各行の id・label }` になる（受け取った順のまま） | なし |

- **テストケース**: 性別一覧から受け取った順のまま DTO を生成できる／0件で空の一覧

### IGetListGenderRepository（domain interface / infrastructure 実装）

| メソッド | 事後条件 |
|---|---|
| `findGenderList()` | 論理削除されていない性別を、ID の昇順で全件返す（なければ空配列） |

- **テストケース**: Repository のテスト基盤がないため、なし（実際の DB では未確認）

### GetListReadingStatusUsecase（application）

- **不変条件**: なし

| メソッド | 事前条件（違反時の例外） | 事後条件 | 決定的でない処理 |
|---|---|---|---|
| `execute()` | なし | 取得した一覧を、受け取った順のまま DTO にして返す（0件なら空の一覧） | なし |

- **テストケース**: 一覧を受け取った順のまま返す／0件で空の一覧

### GetListReadingStatusResultDto（application）

| メソッド | 事前条件（違反時の例外） | 事後条件 | 決定的でない処理 |
|---|---|---|---|
| `constructor(list)` | なし | `value` が `{ list: 各行の id・label }` になる（受け取った順のまま） | なし |

- **テストケース**: 読書状況一覧から受け取った順のまま DTO を生成できる／0件で空の一覧

### IGetListReadingStatusRepository（domain interface / infrastructure 実装）

| メソッド | 事後条件 |
|---|---|
| `findReadingStatusList()` | 論理削除されていない読書状況を、ID の昇順で全件返す（なければ空配列） |

- **テストケース**: Repository のテスト基盤がないため、なし（実際の DB では未確認）
