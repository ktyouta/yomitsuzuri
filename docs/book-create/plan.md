# 書籍登録API（POST /api/v1/books）

## 概要

ログインユーザーの書籍を1件登録する。登録時に書籍タイトルと同名の作品を1件自動作成する（README「書籍と作品」）。フロントエンドは対象外。

## 決定事項

### ユーザー決定事項

- 範囲は API 全体（Usecase・DTO・Repository 実装・アイコン有効性判定・Controller・zod スキーマ・ルート登録）
- 登録項目はタイトル・出版日・現在のページ数・メモ・アイコンのみ。著者・タグは登録しない（別 API で追加する）
  - 変更済み: 登録時に著者・タグも受け付ける（著者は 2026-11-21 に実装済み。タグは 2026-11-29 に実装済み。下記「著者・タグの登録（追加）」）
- 同一ユーザー内で同名の書籍（未削除）が存在する場合はエラーにする
  - 2026-11-07 に変更済み: `docs/delete-restore/plan.md` の U11 により、削除済みの書籍も含めて判定する。削除済みの書籍だけと重複した場合は `DUPLICATE_DELETED_TITLE`（409）を返す
- レスポンスは書籍と自動作成された作品の内容を返す

### Claudeの提案をユーザーが承認したもの

- 成功時 201、タイトル重複は 409、アイコン不正は 422
- アイコンは必須項目にする
- アイコン有効性判定（ドメインサービス・Repository）は book モジュールに置く（現状アイコンを使うのは書籍のみのため domain/shared には置かない）
- 下書きの `VALIDATION` エラー種別は削除する（`BookAggregate.generate` は Result を返さず、集約時の違反が存在しないため）
- タイトル重複判定は、集約を生成した後に集約の書籍IDを渡して行う（新規 ID のため自己除外は実質的に無効。更新 API と同じサービスを使えるようにする）
- DTO は `BookAggregate.toSnapshot()` から組み立てる（DB の再取得はしない）。userId・deleteFlg は返さない
- zod スキーマは値オブジェクトと同じ制約をかけ、文字列は trim してから検証する（空白のみのタイトルが値オブジェクトの例外＝500 にならないようにするため）
  - ※ この決定事項は `docs/domain-input-validation/plan.md`（入力値検証のドメイン移行）で置き換えた。現在は zod スキーマは型・構造のみを検証し、値の制約は値オブジェクトの `create` が Result（err）で返し、Usecase が `INVALID_INPUT` にまとめる。下記「CreateBookSchema（zod）」のテストケースも当時のもの

## 設計

- Controller: 認証済みユーザーの `UserId` とリクエストボディを Usecase に渡し、結果を `result.match` でレスポンスに変換する
- Usecase `CreateBookUsecase.execute({ userId, body })`
  1. アイコンが icon_master に存在し未削除かを判定する（不正なら `INVALID_ICON`）
  2. `BookAggregate.generate` で書籍集約を生成する（作品1件を自動作成）
  3. 同名書籍の有無を判定する（重複なら `DUPLICATE_TITLE`）
  4. Repository で書籍と作品を保存する
  5. 集約から DTO を作って返す
- Repository `createBook(book)`: `db.batch` で book_transaction と work_transaction を1トランザクションで INSERT する
- リクエスト: `{ title: string, publishedDate?: string | null, currentPage?: number | null, memo?: string | null, icon: number }`
- レスポンス: `{ id, title, publishedDate, readingStatusId, currentPage, memo, icon, works: [{ id, title, sort, memo }] }`

### 破綻ケース

- 同時に同名の書籍を登録した場合: 重複判定と INSERT の間に競合があるため、重複判定をすり抜け、一意制約違反で 500 になる（登場人物作成と同じ）
  - `schema.ts` には部分一意インデックス `book_transaction_user_id_title_unique`（`user_id, title`、`delete_flg = 0`）を定義済み。マイグレーションは 2026-12-05 に生成済み（`delete_flg = 0` の条件は、`docs/delete-restore/plan.md` の U11・U15 により外した）。一意制約があるため、後から登録した方はエラーになる
- 登録時に著者・タグも受け付ける場合: 集約・Repository・スキーマの拡張が必要
  - 対応済み・対応中: 下記「著者・タグの登録（追加）」
- アイコンを書籍以外（作品・登場人物など）でも使う場合: アイコン有効性判定を domain/shared へ移す検討が必要
- 同名でも別の書籍として登録したい要件（新装版・別出版社版など）が出た場合: 重複判定の撤廃または判定条件の変更が必要

## タスク

### バックエンド

- [x] Repository interface `IIconValidityRepository`（`domain/book/repository/icon-validity/`）
- [x] ドメインサービス `IconValidityDomainService`（`domain/book/service/icon-validity/`）
- [x] 既存の `BookTitleUniquenessDomainService` / `IBookTitleUniquenessRepository` のコメント修正（ランキング → 書籍）・型 import の整理・契約テスト追加
- [x] Repository interface `ICreateBookRepository` のコメント修正
- [x] DTO `CreateBookResultDto`（`application/book/dto/create-book-result/`）
- [x] Usecase `CreateBookUsecase`（`application/book/usecase/create-book/`）
- [x] Repository 実装 `IconValidityRepository`・`CreateBookRepository`（`infrastructure/book/repository/`）
- [x] zod スキーマ `CreateBookSchema`（`presentation/book/schema/create-book/`）
- [x] Controller `createBook`（`presentation/book/controller/create-book/`）を作成し、集約ルーター `book` に登録する
- [x] index.ts の再エクスポート

### スコープ外

- 著者・タグの登録（その後スコープに追加。下記「著者・タグの登録（追加）」）
- コントローラー結合テスト・Repository のテスト（当時はマイグレーションが未生成のため。2026-12-05 に生成済み）
- フロントエンド

## クラス仕様（契約）

### IconValidityDomainService（Domain Service）

| メソッド | 事前条件（違反時の例外） | 事後条件 | 決定的でない処理 |
|---|---|---|---|
| isValid(iconId) | なし | Repository `exists` の結果をそのまま返す | なし |

- **テストケース**: exists が true → true / false → false / 渡した iconId が Repository に届く

### BookTitleUniquenessDomainService（Domain Service）

| メソッド | 事前条件（違反時の例外） | 事後条件 | 決定的でない処理 |
|---|---|---|---|
| isDuplicated({ userId, bookId, bookTitle }) | なし | Repository が1件以上返せば true、0件なら false | なし |

- **テストケース**: 1件 → true / 0件 → false / 渡した値が Repository に届く

### CreateBookResultDto（DTO）

- **事後条件**: 集約のスナップショットのうち userId・deleteFlg を除く書籍の項目と、作品一覧（id・title・sort・memo）をそのまま写像する
- **テストケース**: generate した集約から上記の形になる

### CreateBookUsecase（Usecase）

| メソッド | 事前条件（違反時の例外） | 事後条件 | 決定的でない処理 |
|---|---|---|---|
| execute({ userId, body }) | body が各値オブジェクトの制約を満たす（Error。違反時は保存しない） | アイコン無効 → err(INVALID_ICON)・保存しない / 同名書籍あり → err(DUPLICATE_TITLE)・保存しない / それ以外 → 書籍（読書状況は未読）と同名作品1件を保存し、その内容の DTO を ok で返す | 書籍ID・作品ID（ULID）は集約内で採番 |

- U11（2026-11-07 に変更済み）により、上記の `DUPLICATE_TITLE` は「削除されていない同名書籍あり」、`DUPLICATE_DELETED_TITLE` は「削除済みの同名書籍だけあり」（どちらも保存しない）。重複判定はドメインサービスの `validate`（Result）で行う
- **テストケース**: 正常系で ok・保存した集約と DTO の内容が入力どおり・作品1件が書籍と同名・読書状況1 / 出版日・ページ数・メモ未指定で null / アイコン無効で INVALID_ICON・保存しない / タイトル重複で DUPLICATE_TITLE・保存しない / 重複判定に userId・タイトルが渡る / タイトルが空白のみで例外・保存しない

### CreateBookSchema（zod）

- **テストケース**: 最小入力（title・icon）が通る / title が空白のみ・101文字でエラー / 出版日の形式不正でエラー / currentPage が負数・小数でエラー / memo が2001文字でエラー / icon が0でエラー

## 実装時の補足

- backend-review の指摘により、zod スキーマから参照するため `CurrentPage.MIN_VALUE`（0）・`IconId.MIN_VALUE`（1）を値オブジェクトに追加した

## 著者・タグの登録（追加）

当初はスコープ外としていた著者・タグの登録を、書籍登録 API で受け付ける。書籍更新 API も同じ形で受け付ける。

### 著者（2026-11-21 実装済み）

- リクエスト: `authorNames: { name: string }[]`
- 著者名が空欄・空白のみの著者は、エラーにせず省く。制約違反の項目名（`authorNames.{添字}.name`）の添字は、空欄を省く前の位置にする
- 著者名が重複する場合は `DUPLICATE_AUTHOR_NAME`（422）を返す（前後の空白を除去した値で比較する）
- 著者は入力順に、1 始まりの表示順で作成する

### タグ（登録 2026-11-29・更新 2026-11-30 実装済み）

#### ユーザー決定事項

- 空欄・空白のみの新規タグは、著者と同じくエラーにせず省く（2026-11-29）
- 既存のタグは ID だけで指定し、名前を使わない（`TagAggregate.add` の引数をユニオン型にする。Claude の提案した案Bを 2026-11-29 にユーザーが採用）
- 書籍集約でのタグの重複は、タグ名で判定し、重複したタグ名を `DUPLICATE_TAG`（422）で返す（ユーザーが実装）

#### 設計

- リクエスト: `tags: { id?: string; name: string }[]`。`id` があるものは既存のタグ、ないものは新規のタグ
- Usecase の `createTags` が、入力値を `TagAggregate.add` に渡すタグの指定（`AddTagItemType`）に変換する
  - `id` がある場合: `{ id }`（名前は検証しない）
  - `id` がない場合: 名前を `TagName.create` で検証し、`{ id: null, name }`。違反は項目名 `tags.{添字}.name`（添字は空欄を省く前の位置）を付けて `INVALID_INPUT` にまとめる
- 書籍集約は、タグを `TagId`・表示順（`TagSortOrder`）・書籍タグ ID（`BookTagId`）で保持する（`book_tag_transaction` に対応）。入力順に 1 始まりの表示順を振る
- 判定の順序: 入力値の制約 → 著者名の重複 → タグの重複

#### 状況

- [x] 値オブジェクト・`TagEntity`・`TagAggregate`
- [x] 書籍集約のタグの保持・重複チェック（`DUPLICATE_TAG`）と Controller の 422
- [x] Usecase の入力値の変換（`createTags`）・zod スキーマ
- [x?] ユーザーのタグを読み込んで `TagAggregate` を作る Repository、`add` の結果を書籍集約に渡す処理（テストの通過は未確認）
- [x?] `TagAggregate.add` の `INVALID_TAG_ID`・`EXISTING_TAG_NAME`・`DUPLICATE_TAG_NAME` を `CreateBookError` に加え、Controller でレスポンスに変換する（テストの通過は未確認）
- [x?] 新規のタグ（`tag_master`）と書籍タグ（`book_tag_transaction`）の保存（Repository のテストがないため、実際の DB では未確認）
- [x?] 書籍更新 API への同じ変更（テストの通過は未確認）

#### 破綻ケース

- 書籍の編集画面から既存のタグの名前を変えられるようにする場合: ID を持つタグにも名前が必要になるため、`AddTagItemType` を見直す必要がある
- タグを `TagAggregate` を経由せずに書籍集約に渡す場合: 書籍集約はタグ名で重複を判定しているため、ID が同じで名前が違うタグを取りこぼす（タグ名がユーザー内で一意であることが前提）

## タグの候補の一覧（追加・2026-12-06）

書籍登録画面の設計中に見つかった不整合への対応。

### 問題

- `GET /api/v1/tags` は、削除されていない紐づけを持つタグだけを返していた（書籍一覧の絞り込みの候補）
- 登録・更新時の既存のタグ名の判定（`findTag`）は、ユーザーのすべてのタグが対象
- そのため、削除済みの書籍だけに付いているタグ（紐づけが論理削除の状態で残り、マスタにも残る。`docs/delete-restore/plan.md` の U15）は、候補に出ないのに、同じ名前を新しく入力すると `EXISTING_TAG_NAME` になり、画面から解決できなかった

### ユーザー決定事項

- 削除済みの書籍だけに付いているタグも、登録（将来は編集も）の候補に返す
- `GET /api/v1/tags` を「ユーザーのすべてのタグ」に変え、書籍一覧の絞り込みの候補は `GET /api/v1/book-tags`（削除されていない書籍のタグ）として新設する（Claude が design-architect の案A として推奨し、ユーザーが選択。`/deleted-book-tags` と対になる）
  - 理由（Claude の提案）: 登録で選ぶ対象は重複判定と同じ「ユーザーのタグ全体」で、それを表す URL は `/tags`。書籍の状態で絞ったタグは、画面ごとの専用のエンドポイントにする（`docs/trash-list/plan.md` の U14 と同じ考え方）

### 設計

- 既存の `get-list-tag` 一式の処理（EXISTS で削除されていない紐づけを持つタグに絞る）を `get-list-book-tag`（`BookTagListItem`・`IGetListBookTagRepository.findBookTagList`・`GetListBookTagUsecase`・`GetListBookTagResultDto`・`getListBookTag`・`API_ENDPOINT.BOOK_TAGS`）に移した
- `get-list-tag` は条件を外し、ユーザーのタグをすべて返す（項目・並び順は変えない）
- フロントエンドの書籍一覧は、呼び先を `get-book-tags.ts`（`useBookTags`・`bookTagKeys` = `['book-tag', 'list']`）に切り替えた。レスポンスの型が同じため、切り替え漏れは型チェックで検出できない
- 登録画面で使う「すべてのタグ」の取得（`get-tags.ts`・`tagKeys`）は、登録画面の実装で作る

### 状況

- [x?] バックエンド（`get-list-book-tag` の新設・`get-list-tag` の条件の削除・ルート登録）（テストの通過は未確認。ユーザー指示でテストは実行していない。Repository のテストがないため、実際の DB では未確認）
- [x?] フロントエンドの書籍一覧の呼び先の切り替え（テストの通過は未確認）

### 破綻ケース

- 書籍を削除・復元する画面を作る場合: `bookTagKeys`（と、ゴミ箱のタグ一覧のキー）を無効化しないと、絞り込みの候補が古いまま残る
- タグの管理画面（名前の変更・削除）を作る場合: `/tags` に更新の操作が加わり、U15 の物理削除の方針も見直しになる
- タグが数百以上に増えた場合: 全件を返す一覧は使えず、名前での検索やページングが必要になる
