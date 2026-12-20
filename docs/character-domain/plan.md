# 登場人物（Character）のドメインオブジェクト

## ユーザー決定事項

- 今回は値オブジェクトのみを作る（集約・Usecase・Repository・Controller は対象外。その後、`CharacterEntity` と登場人物の各 API を実装済み）
- 上限文字数: 名前 100 / 年齢 20 / 職業 50 / 特徴 500 / メモ 2000（名前・メモ以外は Claude の提案をユーザーが承認）
- 性別は区分値（マスタ）にする
- 作品内での登場人物名の重複は禁止する（未削除のものが対象）。ドメインサービス（CharacterNameUniquenessDomainService）で判定し、DB にも部分一意インデックス `(work_id, name) WHERE delete_flg = 0` を張る
  - 2026-11-07 に変更済み: `docs/delete-restore/plan.md` の U11 により、削除済みの登場人物も含めて判定し、一意インデックスの `WHERE delete_flg = 0` を外した。削除済みの登場人物だけと重複した場合は `DUPLICATE_DELETED_NAME`（409）を返す。判定はドメインサービスの `validate`（Result）で行う
  - 2026-12-20 に変更済み: 判定を `CharacterAggregate`（作品内の登場人物。削除済みを含めて保持する）の `add` / `update` / `copy` に移し、ドメインサービス `CharacterNameUniquenessDomainService` とその Repository を削除した。人物のコピーと作成・更新で同じルールを2か所で判定しないため（ユーザーが案 B を選択）。エラーの種類（`DUPLICATE_NAME` / `DUPLICATE_DELETED_NAME`）は変えていない
- 既存の CharacterId の不備（コメント・引数名・例外メッセージが「書籍ID」のまま、テストが BookId を対象にしている）を直す
- 性別マスタ `gender_master` を作り、`character_transaction.gender`（text）を `gender_id`（integer, FK → gender_master.id）に置き換える（schema.ts のみ変更済み。マイグレーションは今回行わない）
  - Claudeからの提案（未確認の前提）: テーブル構成は読書状況マスタと同じ（id・label・共通3カラム）、gender_id は null 可、FK の削除時は `restrict`

## 決定後の状況（2026-12-03 時点）

- 登場人物は `CharacterAggregate` ではなく `CharacterEntity`（`domain/book/entity/character-entity/`）として実装した
- 性別 ID がマスタに存在するかは、`GenderValidityDomainService` で登録・更新時に判定する
- 性別マスタの初期データは `backend/seed/seed.sql` で投入する（ユーザー指示）。値は 1: 男性・2: 女性・3: その他（2026-12-03。Claude の提案をユーザーが承認）

## 未決定事項

- 性別マスタ追加のマイグレーションの生成・適用時期 → 2026-12-05 に生成し、ローカルに適用済み

## タスク

- [x?] CharacterId の修正（コメント・引数名・例外メッセージ、テストを character-id.test.ts に）（テストの通過は未確認）
- [x?] CharacterName（テストの通過は未確認）
- [x?] CharacterAge（テストの通過は未確認）
- [x?] CharacterOccupation（テストの通過は未確認）
- [x?] CharacterCharacteristic（テストの通過は未確認）
- [x?] CharacterMemo（テストの通過は未確認）
- [x?] GenderId（gender_master の主キー。schema.ts に定義済み・マイグレーション生成済み）（テストの通過は未確認）
- [x?] 登場人物更新 API（`PUT /api/v1/characters/:characterId`）。テスト未実行（Smart App Control が workerd をブロックしているため）。通過を確認したら [x] にする

## クラス仕様（契約）

### CharacterId（Value Object）
- **不変条件**: 値は空でない
- **メソッド**:

| メソッド | 事前条件（違反時の例外） | 事後条件 | 決定的でない処理 |
|---|---|---|---|
| create() | なし | 26文字の ULID を持つ | あり（ulid） |
| of(characterId) | 空でない（Error「登場人物IDが設定されていません。」） | 渡した値を保持する | なし |

- **テストケース**: of で値を保持する / 空文字で throw / create で26文字 / create は毎回異なる値

### CharacterName（Value Object）
- **不変条件**: 前後の空白を除去済みで、空でなく、NAME_MAX_LENGTH（100）文字以下

| メソッド | 事前条件（違反時の例外） | 事後条件 | 決定的でない処理 |
|---|---|---|---|
| create(name) | なし | 空・空白のみ → err CHARACTER_NAME_EMPTY / 上限超過 → err CHARACTER_NAME_TOO_LONG(max) / それ以外 → 前後の空白を除去した値で ok | なし |
| of(name) | create が ok になる値（Error） | create と同じ値を保持する | なし |

- **テストケース**: 正常値 / 前後の空白除去 / 上限ちょうど / 空・空白のみで EMPTY / 上限+1 で TOO_LONG と max / of の正常系 / of の違反で throw

### CharacterAge・CharacterOccupation・CharacterCharacteristic・CharacterMemo（Value Object・任意項目）
- **不変条件**: 値は null、または前後の空白を除去済みで空でなく上限文字数以下（年齢 20 / 職業 50 / 特徴 500 / メモ 2000）

| メソッド | 事前条件（違反時の例外） | 事後条件 | 決定的でない処理 |
|---|---|---|---|
| create(value) | なし | null・undefined・空・空白のみ → null で ok / 上限超過 → err CHARACTER_{項目}_TOO_LONG(max) / それ以外 → 前後の空白を除去した値で ok | なし |
| of(value) | create が ok になる値（Error） | create と同じ値を保持する | なし |

- **テストケース**: 正常値 / 前後の空白除去 / 上限ちょうど / null・undefined・空・空白のみで null / 上限+1 で TOO_LONG と max / of の正常系 / of の違反で throw

### GenderId（Value Object）
- **不変条件**: 値は null、または1以上の整数（gender_master に存在するかは判定しない）

| メソッド | 事前条件（違反時の例外） | 事後条件 | 決定的でない処理 |
|---|---|---|---|
| create(genderId) | なし | null・undefined → null で ok / 1以上の整数でない → err GENDER_ID_INVALID / それ以外 → 値を保持して ok | なし |
| of(genderId) | create が ok になる値（Error） | 値を保持する | なし |

- **テストケース**: 正常値 / null・undefined で null / 0・負数・小数で INVALID / of の正常系（null を含む） / of の違反で throw

### UpdateCharacterUsecase（Usecase・登場人物更新 API `PUT /api/v1/characters/:characterId`）
- 対象はバックエンドの API のみ（フロントエンドは含めない）

| メソッド | 事前条件（違反時の例外） | 事後条件 | 決定的でない処理 |
|---|---|---|---|
| execute({ userId, characterId, body }) | characterId が空でない（Error「登場人物IDが設定されていません。」。DB は問い合わせない） | 成功 → 名前・年齢・性別・職業・特徴・メモを置き換えて保存し、更新後の DTO を ok で返す（ID・作品・削除フラグは変えない）/ 入力値が制約違反 → err INVALID_INPUT（違反をすべて項目名付きで返し、DB は問い合わせない）/ 登場人物が存在しない（他ユーザー・登場人物・作品・書籍のいずれかが論理削除済みを含む）→ err NOT_FOUND / 性別がマスタに存在しない → err INVALID_GENDER / 同一作品内に自身以外の同名の登場人物（未削除）が存在する → err DUPLICATE_NAME。いずれのエラーでも保存しない | なし |

- U11（2026-11-07 に変更済み）により、上記の `DUPLICATE_NAME` は「自身以外の削除されていない同名の登場人物あり」、`DUPLICATE_DELETED_NAME` は「自身以外の削除済みの同名の登場人物だけあり」（どちらも保存しない）。登録 API も同じ
- **テストケース**: 更新内容で保存し DTO を返す / 自身と同じ名前のまま更新できる（重複判定から自身を除外して問い合わせる）/ INVALID_INPUT（全違反・該当項目のみ）/ NOT_FOUND / INVALID_GENDER / DUPLICATE_NAME / 空の characterId で throw（いずれのエラーでも保存しないこと・DB を問い合わせないことを含む）
