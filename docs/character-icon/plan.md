# 登場人物のアイコン

## 概要

登場人物にアイコン（絵文字）を設定できるようにする。人物カードや人物相関図で、人物を見分けやすくすることが目的（ユーザー確認済み。2026-12-30）。

書籍・作品のアイコン（`icon_master`）とは別に、人物専用のマスタを作る。

## 決定事項

### ユーザー決定事項（2026-12-30）

- U1: 書籍・作品とは別に、人物アイコンのマスタを作る
- U2: デフォルトのアイコンを用意する
- U3: 絵文字を使う（イラスト画像にはしない）。最初に用意するのは 👤 👨‍💼 👩‍💼 🐶 🐱 🐴 👻 🤖 の8個
  - 顔だけの絵文字（👨 👩 など）と、しぐさを表す絵文字（💁‍♂️ 💁‍♀️ など）は入れない
- U4: 人物相関図にもアイコンを出す
- U5: 既存の人物テーブルは、仮テーブルに移す正規の手順で作り直し、欠損なく移行する
- U6: アイコンの選択ダイアログは、アイコンが増えても選べるようスクロールできるようにする
- U7: 👤 はマイグレーションだけでなく `seed.sql` にも入れる

### Claude の提案をユーザーが承認したもの（2026-12-30）

- P1: デフォルトは 👤（id=1）とする。既存の人物にも 👤 が付く
  - 性別・職業を連想させず、「まだ選んでいない」ことを表せるため
- P2: `character_transaction.icon_id` は、書籍・作品と同じ NOT NULL・既定値 1・外部キー付きにする
  - NULL を許す案は採らない。「未設定」の扱いがコード全体に残り、書籍・作品とも形がずれるため
  - 外部キーを付けない案は採らない。マスタにない ID が DB に入るのを防げないため
- P3: 👤 はマイグレーションで入れる。人物テーブルを移すときに、参照先として先に必要なため。`seed.sql` には8個すべてを書き、マスタの全体を定義する
  - `seed.sql` は既存の行を飛ばす（`ON CONFLICT DO NOTHING`）ため、両方にあっても重複しない
- P4: 一覧 API は `GET /api/v1/character-icons` とする
- P5: 登録画面の初期値は 👤 とする。存在しない・論理削除済みのアイコンが送られたらエラーにする（書籍・作品と同じ）
- P6: 作品の内容コピーでは、アイコンもコピーする
- P7: アイコンを出すのは、人物の登録・編集、人物カード、人物詳細の見出し、人物相関図のカードとする。関係の一覧は「山田 は 佐藤 の 兄」という文の形のため出さない
- P8: 共通の `IconSelectDialog` で、ダイアログ全体の高さの上限を画面の約6割にする（書籍・作品・人物のすべてに効く）。超えた分は `Dialog` の本文をスクロールさせ、見出しと閉じるボタンは常に見せる
  - 上限は `Dialog` の `contentClassName` で渡す（`max-h-[60dvh]`。値は実装時に画面で見て調整する）
  - 土台の `Dialog` は変えない（他のダイアログに影響するため）
  - 2026-12-31 変更: 当初は並びの部分だけをスクロールさせる形だったが、`Dialog` の本文がスクロールするようになったため、上限の指定だけにした
- P9: 取得 API は、アイコンが論理削除されていたら `icon` を null で返し、画面で 👤 を出す（書籍・作品と同じ扱い）
- P10: 登録・更新で `iconId` は必須とする（作品の登録・更新と同じ）
  - API を先に変えると、画面が対応するまで人物を登録・更新できなくなるため、人物の API と登録・編集画面は続けて実装する
- P11: アイコンの有効性は、性別の有効性の後に判定する。エラーの種類は `INVALID_ICON`、応答は書籍・作品と同じ 422（`iconId`・「指定されたアイコンは存在しません。」）とする

## 設計

### DB

`character_icon_master`（新規。`icon_master` と同じ形）

| 列 | 型 | 内容 |
|---|---|---|
| `id` | integer | 主キー（自動採番） |
| `emoji` | text NOT NULL | 絵文字 |
| `delete_flg` | integer NOT NULL（既定 false） | 論理削除 |
| `created_at`・`updated_at` | text NOT NULL | |

| id | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| emoji | 👤 | 👨‍💼 | 👩‍💼 | 🐶 | 🐱 | 🐴 | 👻 | 🤖 |

割り当て済みの id の意味は変えない。👤 を別の絵文字に変える場合は、`seed.sql` を直しても既存の行は変わらないため、更新用のマイグレーションが必要になる。

`character_transaction` に `icon_id`（integer NOT NULL、既定値 1、`character_icon_master.id` への外部キー・`restrict`）を追加する。

### 移行手順

SQLite では、外部キーが有効な状態で、行のあるテーブルに「外部キー付きで、既定値が NULL でない列」を追加できない（`Cannot add a REFERENCES column with non-NULL default value`）。D1 では外部キーを無効にできないため、`character_transaction` を作り直す。

`character_relation_transaction` が `character_transaction` を `no action` で参照しているため、先に退避して空にしないと、古いテーブルを消すところで失敗する。

1. `character_icon_master` を作り、👤（id=1）を入れる
2. `character_relation_transaction` を退避用テーブルにコピーし、元のテーブルを空にする
3. 新しい形の人物テーブルを仮の名前で作り、全行をコピーする（`icon_id` は既定値の 1）
4. 古い人物テーブルを消し、仮テーブルの名前を変えて、インデックスを作り直す
5. 人物関係を戻し、退避用テーブルを消す

メモリ上の SQLite に実際のテーブル定義（`drizzle/0000_third_spitfire.sql`）を当てて試した結果（2026-12-30。人物50件・関係49件。削除済み・空欄を含む）:

| | 結果 |
|---|---|
| 人物関係を退避しない | `FOREIGN KEY constraint failed` で失敗し、取り消すと元の状態に戻った |
| 上の手順 | 件数・元の列の値がすべて一致。外部キー違反0件。インデックスの数も同じ |

D1 での検証は未実施。実際に生成した SQL を、db-migration スキルの手順で検証してから適用する。

欠損がないことの確認:

- 適用前に、使い捨ての D1 で検証する（`npm run db:check:local`）
- 適用前に、ローカル DB のファイルを丸ごとバックアップする
- 適用の前後で、人物・人物関係の件数と中身を比べる
- ローカルへの適用は、直前にユーザーの許可を取る

本番にはまだデプロイしていない（ユーザー回答。2026-12-30）。

### API

| API | 変更 |
|---|---|
| `GET /character-icons`（新規） | 論理削除されていないアイコンを、ID の昇順で返す（`list` の1件は `id`・`emoji`）。認証必須 |
| 人物の登録・更新 | リクエストに `iconId`（必須）を追加。応答に `iconId` を追加。`INVALID_ICON` を追加 |
| 人物の復元 | 応答に `iconId` を追加 |
| 人物の詳細 | 応答に `iconId`・`icon`（絵文字。論理削除済みなら null）を追加 |
| 人物の一覧・人物相関図 | 人物に `icon`（同上）を追加 |
| 作品の内容コピー | アイコンもコピーする。応答の人物に `iconId` を追加 |

`icon` は、`character_icon_master` を LEFT JOIN（結合条件に `delete_flg = false`）して取得する。INNER JOIN にすると、アイコンが論理削除された人物が一覧から消えるため。

### 画面

| 場所 | 内容 |
|---|---|
| 人物の登録・編集 | アイコンを押すと選択ダイアログを開く（作品の登録・編集と同じ） |
| 人物カード（人物タブ） | 名前の左 |
| 人物詳細の見出し | 名前の左（作品詳細と同じ） |
| 人物相関図のカード | 名前の左。カードの大きさは変えない |
| 選択ダイアログ | 高さの上限を画面の約6割にし、超えた分は `Dialog` の本文をスクロールさせる。選択中のチェック印のはみ出し（4px）は、本文の余白（16px）に収まる |

寸法などの詳細は、実装前に ui-consistency-review で既存の画面と比べて決める。👤 は暗い色のため、ダークモードで見えにくくないかを画面で確認する。

### 破綻ケース

- 書籍・作品と人物で同じ絵文字を使い回したくなった場合: マスタが分かれているため、両方に登録する必要がある
- 表示順を変えたい・途中に差し込みたい場合: ID の昇順では対応できず、表示順の列が必要になる
- 利用者が独自のアイコンを追加できるようにする場合: 所有者の列と、ユーザーでの絞り込みが必要になる
- イラスト画像に変える場合: `emoji` 列では表せず、画像を特定する列と、画面の表示の変更が必要になる
- アイコンが論理削除された場合: そのアイコンの人物を更新すると `INVALID_ICON` になり、選び直しが必要になる（書籍・作品と同じ既存の問題）

## タスク

### 1. DB

- [x] `schema.ts` に `characterIconMaster` と `characterTransaction.iconId` を追加する
- [x] マイグレーションを生成し、👤 の登録と、人物関係の退避・戻しを足す
- [x] `seed.sql` に人物アイコン8個を追加する
- [x] 使い捨ての D1 で検証する
- [x] ローカル DB をバックアップして適用し、前後の件数・中身を比べる（ユーザーの許可を取ってから）

### 2. 人物アイコンの一覧 API

- [ ] API 定数 `CHARACTER_ICONS`
- [ ] Repository interface `IGetListCharacterIconRepository` と実装
- [ ] DTO `GetListCharacterIconResultDto` とテスト
- [ ] Usecase `GetListCharacterIconUsecase` と契約テスト
- [ ] Controller `getListCharacterIcon` を作成し、集約ルーター `book` に登録する

### 3. 人物の API

- [ ] 値オブジェクト `CharacterIconId` とテスト
- [ ] ドメインサービス `CharacterIconValidityDomainService`・Repository interface・実装とテスト
- [ ] `CharacterEntity`・`CharacterAggregate`（追加・更新・コピー）とテスト
- [ ] 人物を組み立てる Repository（登録・更新・削除・復元・作品の内容コピー）
- [ ] 人物の登録・更新の Usecase・zod スキーマ・DTO・Controller とテスト
- [ ] 人物の復元・作品の内容コピーの DTO とテスト
- [ ] 人物の詳細・一覧・人物相関図の Repository・DTO とテスト

### 4. 画面

- [ ] `IconSelectDialog` に高さの上限を指定する（書籍・作品にも影響する）
- [ ] 人物アイコンの一覧の取得とクエリキー
- [ ] 人物の登録・編集での選択（フォーム・リクエストの型とテスト・stories）
- [ ] 人物カード・人物詳細の見出し・人物相関図のカードと stories

### 5. 設計書

- [ ] `docs/character-detail-screen/plan.md` の P1（「人物にはアイコンがないため出さない」）に、この設計で変更したことを追記する

## クラス仕様（契約）

### CharacterIconId（値オブジェクト）

`IconId` は `icon_master` の ID を表すため、流用せず別に作る。

| メソッド | 事前条件（違反時の例外） | 事後条件 |
|---|---|---|
| `create(iconId)` | なし | 1以上の整数なら生成する。それ以外は err（`CHARACTER_ICON_ID_INVALID`）。マスタに存在するかは判定しない |
| `of(iconId)` | `create` の制約を満たす（Error） | 引数の値を持つ値オブジェクトを返す（DB の値など、信頼できる値に使う） |

### CharacterIconValidityDomainService（ドメインサービス）

| メソッド | 事前条件（違反時の例外） | 事後条件 |
|---|---|---|
| `isValid(iconId)` | なし | `character_icon_master` に存在し、論理削除されていなければ true。それ以外は false |

### CharacterEntity・CharacterAggregate（変更）

| メソッド | 変更する事後条件 |
|---|---|
| `CharacterEntity.create`・`reconstruct`・`toSnapshot` | アイコンを引数のまま保持し、スナップショットに含める |
| `CharacterEntity.update`・`CharacterAggregate.update` | アイコンも引数の内容に置き換える |
| `CharacterAggregate.add` | 渡したアイコンを持つ登場人物を追加する |
| `CharacterAggregate.copy` | 追加した登場人物のアイコンも、コピー元と同じ値にする |

err・throw の条件は変えない。

### CreateCharacterUsecase・UpdateCharacterUsecase（変更）

| 項目 | 変更する事後条件 |
|---|---|
| 入力値の制約違反 | `iconId` の違反も `INVALID_INPUT` に含める（DB は問い合わせない） |
| アイコンの有効性 | 性別の有効性の後に判定し、無効なら `INVALID_ICON` を返す（保存しない） |

### GetListCharacterIconUsecase（Usecase）

| メソッド | 事前条件（違反時の例外） | 事後条件 | 決定的でない処理 |
|---|---|---|---|
| `execute()` | なし | 取得した一覧を、受け取った順のまま DTO にして返す（0件なら空の一覧） | なし |
