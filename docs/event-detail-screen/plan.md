# 出来事詳細画面

## 概要

出来事詳細（`/events/:eventId`）に、出来事の項目（発生タイミング・内容）を表示する。出来事タブのカードを押したときの移動先（`docs/event-tab-screen/plan.md` P7）。

今回は表示だけを作る。編集・削除・復元・完全削除は後の段階で別の plan.md に分けて作る（編集は `docs/event-edit-screen/plan.md`、削除・復元・完全削除は `docs/event-delete-screen/plan.md`）。削除・復元の方針は `docs/delete-restore/plan.md`、詳細取得 API は `docs/event-detail/plan.md` を参照。

## 決定事項

### ユーザー決定事項（2026-12-16）

- U1: 今回は表示だけにする（Claude が示した段階分けの案から、ユーザーが選択）
- U2: レイアウトはワード詳細（`docs/word-detail-screen/plan.md`）と同じにする（ユーザー指示）
  - 戻るリンク「作品：{作品名}」、見出し・「削除済み」の札・更新日、1枚の情報カード（上の段・区切り線・下の段）
  - ワードと出来事は別の概念のため、ワード詳細の部品は使わない。使うのは画面をまたいで使う部品（`InfoLabel`・`UpdatedDateBadge`・`EMPTY_VALUE` 等）だけ
- U3: 見出しは「出来事」で固定する（Claude が示した案 A〜C から、ユーザーが案 A を選択）
  - 出来事には名前に当たる項目がない。見送った案: 発生タイミングを見出しにする（任意の項目で、カードの中と2回出る）、内容を見出しにする（最大 2000 文字）
  - 破綻ケース: 見出しからはどの出来事を開いているか分からない。出来事にタイトルの項目が加わった場合は、見出しをタイトルにする
- U4: 更新日を出す（Claude は出さない案を推奨したが、ユーザーが「とりあえずそのまま出す」と決定）
  - 出来事の更新日時は、内容の編集のほかに、並び替え（作品の削除されていない出来事すべてを現在時刻で上書きする。`update-event-order.repository.ts`）・削除・復元でも書き換わる。今は並び替えの画面がないため、表示される日付は削除・復元の日付にもなる
  - 破綻ケース: 並び替えの画面を作ると、並び替えのたびに作品の出来事すべての更新日が変わる。並び替えの段階で、並び替えでは更新日時を書き換えないようにするか、内容の更新日時の列を足すかを決める
  - 対応（2026-12-17）: 並び替えでは更新日時を書き換えないようにした（`docs/event-sort-screen/plan.md` の U1）
- U5: 詳細 API が作品の ID と作品名を返す（`docs/event-tab-screen/plan.md` U5 で承認済み）。あわせて更新日時も返す（U4）
- U6: テストは書くが実行しない（ユーザー指示）

### Claudeの提案（ユーザー未承認。設計確認で確認する）

- P1: 戻るはワード詳細と同じ形。スマホは矢印だけ、PC は「作品：{作品名}」。履歴があれば一つ前の画面へ戻り、ない場合は出来事タブ（`/works/:workId/events`）へ移る
- P2: 見出しは「出来事」・「削除済み」の札（削除済みのときだけ）・更新日（`yyyy/MM/dd`）
- P3: 情報カードは、上の段に発生タイミング（アイコン `HiOutlineClock`。時点を表すため。出来事タブのタブ・0件表示でも同じアイコンを使っているが、そちらは「出来事」の意味で使っている）、区切り線、下の段に内容（アイコン `HiOutlineDocumentText`。改行を保つ）。値がない場合は `―`（内容は必須のため、`―` になるのは発生タイミングだけ）
  - 上の段が短いため、下の段に最小の高さをとる（スマホ 120px・768px 以上 200px。ワード詳細の U3 と同じ理由・同じ値）
- P4: 出来事が見つからない（404）ときは `NotFoundError` を投げ、画面全体を NotFound にする（404 では作品の ID が取れず、戻り先を作れないため）。削除済みの出来事は 404 にせず、札を付けて表示する
- P5: ルートは作品詳細のレイアウトの外（ワード詳細と同じ階層）に登録する
- P6: 詳細 API の返却項目に `workId`・`workTitle`・`updatedAt` を足す。テーブルの結合と取得の条件は変えない（作品・書籍が削除済みなら 404 のまま）。URL・Controller は変えない
- P7: クエリキー `eventKeys` に `detail` を足す

## タスク

| # | タスク | ファイル | 依存 |
|---|---|---|---|
| 1 | [x?] 詳細取得の返却型に `workId`・`workTitle`・`updatedAt` を足す | `backend/src/domain/book/repository/get-event/get-event.repository.interface.ts` | ― |
| 2 | [x?] DTO の契約テストを更新（実行しない）→ DTO に項目を足す | `backend/src/application/book/dto/get-event-result/`（`.dto.test.ts`・`.dto.ts`） | #1 |
| 3 | [x?] Usecase の契約テストの準備データに項目を足す（実行しない。Usecase の実装は変えない） | `backend/src/application/book/usecase/get-event/get-event.usecase.test.ts` | #1 |
| 4 | [x?] Repository の取得項目に足す | `backend/src/infrastructure/book/repository/get-event/get-event.repository.ts` | #1 |
| 5 | [x?] 詳細取得の API とクエリキー | `frontend/src/features/book/api/get-event.ts`・`query-key.ts` | #2, #4 |
| 6 | [x?] 出来事詳細の hook | `frontend/src/features/book/hooks/use-event-detail.ts` | #5 |
| 7 | [x?] 出来事詳細・Container + stories | `frontend/src/features/book/components/`（`event-detail.tsx`・`event-detail-container.tsx`・`event-detail.stories.tsx`） | #6 |
| 8 | [x?] ルートの登録（作品詳細のレイアウトの外） | `frontend/src/app/components/router.tsx` | #7 |
| 9 | [x] `docs/event-detail/plan.md` の決定（workId を返さない）・P3（updatedAt を返さない）の変更、DTO の契約、破綻ケース（eventId から作品へ戻る遷移が必要になった）を更新 | `docs/event-detail/plan.md` | #1〜#4 |
| 10 | [x] 型チェック・ESLint | ― | #1〜#8 |

## 画面イメージ

```
[← 作品：夜の訪問者]                                   ← スマホは矢印だけ

出来事  （削除済み）
[📅 更新日 2026/12/16]

┌──────────────────────────────────────────────────────┐
│ 🕒 発生タイミング                                      │
│ 3日目の夜                                              │  ← 未入力なら ―
│ ──────────────────────────────────────────────────── │
│ 📄 内容                                                │
│ 屋敷の主人が書斎で倒れているのが見つかる。               │
│ 扉には内側から鍵がかかっていた。                         │
│                                    （最小の高さを確保） │
└──────────────────────────────────────────────────────┘
```

## 破綻ケース

- U3・U4 の破綻ケースのほか
- 出来事を人物・ワードと関連付け、他の画面から出来事詳細へ移れるようにした場合: 「作品：{作品名}」の表示と、履歴で戻る先が食い違う
- 前後の出来事へ移る機能が要る場合: 前後の出来事を返す API と、見出しの付近に移動の操作が要る
- 作品名を変えた直後に、出来事詳細のキャッシュの古い作品名が見えることが問題になる場合: 作品の更新時に出来事詳細のキャッシュも無効化する

## クラス仕様（契約）

### GetEventResultDto（Application）

- **不変条件**: value は生成後に変わらない

| メソッド | 事前条件（違反時の例外） | 事後条件 | 決定的でない処理 |
|---|---|---|---|
| constructor(event) | なし | value は id・workId・workTitle・occurredTiming・content・updatedAt・deleteFlg を入力のまま保持する（null は null のまま） | なし |

- **テストケース**: 出来事から DTO を生成でき全項目（作品 ID・作品名・更新日時を含む）が一致する / 発生タイミングが null の場合は null のまま / 削除フラグが true の場合は true のまま

### GetEventUsecase（Usecase。実装は変えない）

- **不変条件**: なし（状態を持たない）

| メソッド | 事前条件（違反時の例外） | 事後条件 | 決定的でない処理 |
|---|---|---|---|
| execute({ userId, eventId }) | eventId が空でない（違反時は `EventId.of` が「出来事IDが設定されていません。」を投げ、出来事を問い合わせない） | 出来事が取得できない場合（存在しない・他ユーザーの書籍の出来事・作品または書籍が論理削除済み）は `NOT_FOUND`。取得できた場合は、論理削除済みの出来事を含め、作品 ID・作品名・更新日時を含むその内容の `GetEventResultDto` を返す | なし |

- **テストケース**: 取得した出来事をそのまま返す / 発生タイミングが null の出来事もそのまま返す / 論理削除済みの出来事もそのまま返す / 取得できない場合は NOT_FOUND / findEvent に userId・eventId が渡る / eventId が空なら例外になり、問い合わせない（準備データに作品 ID・作品名・更新日時を足すだけで、ケースは変えない）
