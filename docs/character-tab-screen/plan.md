# 作品詳細の人物タブ（一覧・追加）

## 概要

作品詳細の人物タブ（`/works/:workId/characters`）に、登場人物の一覧と追加を作る。人物詳細（`/characters/:characterId`）は次の作業で、今回はカードのリンク先が NotFound になる。

タブの構成は `docs/work-detail-screen/plan.md`、削除・復元の方針は `docs/delete-restore/plan.md`、登場人物の項目と上限は `docs/character-domain/plan.md` を参照。

## 決定事項

### ユーザー決定事項

- U1: 今回の範囲は一覧と追加（2026-12-11。Claude が示した3案から、Claude の推奨案をユーザーが選択）
- U2: 削除済みの登場人物を一覧の末尾に出す（delete-restore U12）ため、一覧取得のリポジトリの並びの先頭に `deleteFlg` の昇順を足す（2026-12-11。Claude の推奨案をユーザーが承認）
  - 見送った案: フロントエンドで削除済みを末尾に移す（並びの規則が API とフロントエンドに分かれる）
- U3: 削除済みの作品では、作品詳細のタブを出さず概要だけを表示する。概要以外のタブの URL を開いた場合も概要を表示する（2026-12-11。Claude の推奨案をユーザーが承認）
  - 理由: 人物・関係・出来事・ワードの一覧 API は、作品が削除済みだと 404 を返すため、概要以外のタブに表示できるものがない
  - 見送った案: タブを出したまま、概要以外のタブに「削除済みの作品です。」と表示する（押しても何も見られないタブが並び、各タブに同じ分岐が要る）
  - 破綻ケース: 復元前に削除済みの作品の人物等を見たい要件が出た場合は、一覧 API の変更とタブの表示が必要になる
- U4: 追加は別ページ `/works/:workId/character-create` にする。作品追加画面と同じ構成で、追加・キャンセル後は人物タブに戻る（2026-12-11。Claude の推奨案をユーザーが承認）
  - 見送った案: 人物タブ上のダイアログ（特徴 500 字・メモ 2000 字の複数行の入力があり、スマホで扱いにくい）
  - 破綻ケース: 何十人も続けて登録する使い方が主になった場合、別ページの往復が負担になる

- U5: 削除済みの作品で追加画面の URL を開いた場合は NotFound を表示する（2026-12-11。Claude の推奨案をユーザーが承認）
- U6: 人物一覧の API が 404 を返した場合（作品詳細の表示後に作品が削除された等）は、作品詳細の取得と同じく `NotFoundError` を投げ、画面全体を NotFound にする（2026-12-11。Claude の推奨案をユーザーが承認）
  - 見送った案: 404 のときに値を返して人物タブの中にメッセージを出す・人物タブ専用の ErrorBoundary を置く（見出しが削除前の古い表示のまま残り、［編集］も押せてしまう）
- U7: 削除されていない人物のカードには、作品カードと同じく、押せることを示す右矢印を出す（2026-12-11。統一感の確認で Claude が提案し、ユーザーが承認）
- U8: 0件のときの表示は、書籍一覧の空の表示（アイコン + 太字の文言）に合わせる（2026-12-11。ユーザー決定）
- U9: 人物カードの名前の文字の大きさは、作品カードの作品名と同じくスマホで `text-sm`（640px 以上は 17px）にする（2026-12-11。ユーザー決定。読ませる文字は `text-base` にするというフロントエンドのレビュー基準からは外れる）
  - 2行目の「職業 / 年齢」は、名前と同じ大きさにならないよう、スマホで `text-xs`（640px 以上は `text-base`）にする（2026-12-11。ユーザー決定）

### Claudeの提案（ユーザーは「それでやってみて」と承認。以下の項目は個別の明示的な承認なし）

- P1: カードは1行目に名前、2行目に「職業 / 年齢」（値がない項目は出さず、両方ない場合は2行目を省く）。性別・更新日時は出さない（一覧 API が性別を返さないため、API を変えない）
- P2: 削除済みのカードは作品のカードと同じく薄く表示し、「削除済み」の札を付ける。押すと `/characters/:characterId` に移る（ルートは未登録のため NotFound。`docs/book-detail-screen/plan.md` P6 と同じ扱い）
- P3: 0件のときは「まだ人物が登録されていません。」と表示し、［＋人物を追加］は上部に残す
- P4: 性別の選択肢の取得は `features/book/api/get-genders.ts` に置く（使うのが `features/book` だけのため）。性別は先頭を「未選択」にした選択欄にする（共通の `Select` の placeholder は選び直せない選択肢になるため使わず、選択肢の先頭に値が空の「未選択」を入れる）
- P5: 人物タブは専用の Suspense を持つ（一覧の取得中に、見出し・タブまで読み込み中の表示に置き換わらないようにするため）
- P6: 登場人物の値の上限を `features/book/constants/character-field-limit.ts` に置く（次の作業の人物の編集でも使う）
- P7: 追加画面の見出しの下に、追加先の作品名を出す（作品追加画面で書籍名を出すのと同じ）
- P8: 追加に成功したら人物一覧を取り直す。作品詳細は人物の情報を持たないため取り直さない

## タスク

| # | タスク | ファイル | 依存 |
|---|---|---|---|
| 1 | [x?] 一覧の並びの先頭に `deleteFlg` の昇順を足す（interface のコメントも直す） | `backend/src/infrastructure/book/repository/get-list-character/get-list-character.repository.ts`・`backend/src/domain/book/repository/get-list-character/get-list-character.repository.interface.ts` | ― |
| 2 | [x?] パスの追加（人物の追加・人物詳細） | `frontend/src/config/paths.ts` | ― |
| 3 | [x?] 一覧・追加・性別の取得の API とクエリキー | `features/book/api/`（`get-characters.ts`・`create-character.ts`・`get-genders.ts`・`query-key.ts`） | #1 |
| 4 | [x?] 値の上限・追加フォームの値の型・zod・送信値への変換 + テスト（テストは実行しない） | `features/book/constants/character-field-limit.ts`・`features/book/types/create-character-request-type.ts`・`.test.ts` | #3 |
| 5 | [x?] 人物タブ・追加画面の hook | `features/book/hooks/`（`use-work-characters.ts`・`use-create-character.ts`・`use-create-character.form.ts`） | #2, #3, #4 |
| 6 | [x?] 人物タブ（一覧・カード）・追加画面・Container + stories | `features/book/components/`（`work-characters*`・`work-character-card.tsx`・`create-character*`） | #5 |
| 7 | [x?] 削除済みの作品はタブを出さず概要だけを表示する | `features/book/components/work-detail-layout.tsx`・`work-detail-layout-container.tsx`・`work-detail-layout.stories.tsx` | ― |
| 8 | [x?] ルートの登録（人物タブは作品詳細の子、追加画面はトップレベル） | `frontend/src/app/components/router.tsx` | #6 |
| 9 | [x] 型チェック・ESLint | ― | #1〜#8 |
| 10 | [ ] コミット | ― | #9 |

## 画面イメージ

### 人物タブ `/works/:workId/characters`

```
│                                          [＋人物を追加]   │
│ ┌────────────┐ ┌────────────┐ ┌────────────┐             │
│ │ 山田 太郎   │ │ 佐藤 花子   │ │ 鈴木 一郎   │             │
│ │ 探偵 / 30代 │ │ 依頼人      │ │ 刑事        │             │
│ └────────────┘ └────────────┘ └────────────┘             │
│ ┌────────────┐                                           │
│ │ 田中 削除済み│ ← 薄く表示・末尾                          │
│ └────────────┘                                           │
```

### 人物の追加 `/works/:workId/character-create`

```
│ ← 人物一覧に戻る                                           │
│ 人物を追加                                                 │
│ 『夜の訪問者』に登場人物を追加                              │
│                                                          │
│ 名前 *      ____________________                          │
│ 年齢        [      ]   性別 [未選択 ▼]                     │
│ 職業        [                ]                            │
│ 特徴        ┌──────────────┐                              │
│ メモ        ┌──────────────┐                              │
│                                       [クリア] [追加]      │
```

## 破綻ケース

- U3・U4 の破綻ケースのほか
- カードに性別を出したい・性別で絞り込みたい場合: 一覧 API に項目の追加が必要になる（削除済みの性別マスタは結合条件で除外して null を返す形）
- 書籍をまたいで人物を探す画面ができた場合: 性別の取得を `app/api` に移す
- 削除済みの登場人物が大量にたまった場合: 「削除済みを表示」の切り替えが必要になる
