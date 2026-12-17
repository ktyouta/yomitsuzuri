# 出来事の並び替え（出来事タブ）

## 概要

作品詳細の出来事タブ（`/works/:workId/events`）に並び替えモードを置き、出来事の時系列順を入れ替えて保存できるようにする。`docs/event-tab-screen/plan.md` の後の段階。

並び替え API（`PUT /api/v1/works/:workId/event-order`）は実装済み。URL・返却項目・データモデルを新たに決めないため、design-architect は省略した。あわせて、並び替えで出来事の更新日時を書き換えないようにする（`docs/event-detail-screen/plan.md` U4 の破綻ケースへの対応）。

## 決定事項

### ユーザー決定事項

- U1: 並び替えでは出来事の更新日時（`updatedAt`）を書き換えない（2026-12-17。Claude が示した案 A〜C から、ユーザーが案 A を選択）
  - 見送った案: 内容の更新日時の列を足す（テーブルの作り直しが要る）、今のまま（出来事詳細の更新日が並び替えのたびに変わる）
  - 理由（Claude の意見）: 出来事の更新日時は競合の検出に使っていない（並び替えの競合は出来事の過不足 `EVENT_MISMATCH` で判定する）。書籍の更新での作品の並び替えも、表示順だけを書き換えている
- U2: 並び替えは、出来事タブの［並び替え］ボタンで並び替えモードに切り替え、つまみのドラッグ・上下ボタンで並べ、［保存］で API を1回呼ぶ（2026-12-17。Claude が示した案 A〜C から、ユーザーが案 A を選択）
  - 見送った案: 一覧で常にドラッグでき離した時点で保存（カードの押下とぶつかる・誤操作を戻せない）、カードごとの上下ボタンで押すたびに保存（遠くへ動かしにくい・API を何度も呼ぶ）
- U3: P1〜P7 で実装する。テストの実行は不要（2026-12-17。Claude の差分設計に対し「お願い。テストの実行は不要」）

### Claudeの提案（U3 で承認）

- P1: ［並び替え］は、上の操作の行の［＋出来事を追加］の左に、枠だけの控えめなボタンとして置く。削除されていない出来事が2件以上のときだけ出す
- P2: モードの状態（`view`・`sort`）は出来事タブの hook（`use-work-events.ts`）に持ち、Container で出し分ける。並び替えモードの状態と操作は `use-work-events-sort.ts` に分ける（出来事詳細の閲覧・編集と同じ分け方）。URL は変えない
- P3: 並び替えモードは、上の操作の行に「出来事の並び替え」の見出しを出し、出来事を作品の並び替えの行（`work-row.tsx`）と同じ形（つまみ・発生タイミングと内容2行・上下ボタン）で並べる。縦線・削除済みの出来事は出さない。一覧の下に［キャンセル］［保存］を置く
  - 行の間隔（`gap-7 sm:gap-10`）と行の上下の余白（`py-4 sm:py-5`）は、閲覧モード（カードをつなぐ縦線の長さ・出来事カードの余白）と同じにする。モードを切り替えても位置・高さがずれないようにするため（2026-12-17。ユーザーの指摘を受けて Claude が提案し、ユーザーが承認）
- P4: 保存は、画面の並びの上から 1, 2, 3… を時系列順として送る（並びを変えていなくても送る）。成功したら出来事一覧（`eventKeys.list(workId)`）を取り直し、閲覧モードに戻る。出来事詳細の更新日は変わらないため、詳細は取り直さない
- P5: 失敗したときは、並び替えモードのまま上部にメッセージを出す。別の画面で出来事が足された・削除された（409）ときは一覧も取り直し、［キャンセル］で戻ると最新の一覧になる
- P6: ドラッグは作品の並び替えと同じく、マウスとキーボードの両方で操作できるようにする。並べ替えは `@dnd-kit/sortable` の `arrayMove` で行う
- P7: 並びから送る値を作る処理は `types/update-event-order-request-type.ts` に純粋な関数として置く（テストは書くが実行しない）

## タスク

| # | タスク | ファイル | 依存 |
|---|---|---|---|
| 1 | [x] 並び替えで更新日時を書き換えない（JSDoc も） | `backend/src/infrastructure/book/repository/update-event-order/update-event-order.repository.ts`・`backend/src/domain/book/repository/update-event-order/update-event-order.repository.interface.ts` | ― |
| 2 | [x] 並び替えの API | `features/book/api/update-event-order.ts` | ― |
| 3 | [x] 並びから送る値への変換 + テスト（テストは実行しない） | `features/book/types/update-event-order-request-type.ts`・`.test.ts` | #2 |
| 4 | [x] 並び替えモードの hook、出来事タブの hook にモードを持たせる | `features/book/hooks/`（`use-work-events-sort.ts`・`use-work-events.ts`） | #2, #3 |
| 5 | [x] 出来事タブに［並び替え］ボタン + stories | `features/book/components/work-events.tsx`・`work-events.stories.tsx` | ― |
| 6 | [x] 並び替えモード・行・Container + stories、出来事タブの Container でモードを出し分ける | `features/book/components/`（`work-events-sort.tsx`・`work-event-sort-row.tsx`・`work-events-sort-container.tsx`・`work-events-sort.stories.tsx`・`work-events-container.tsx`） | #4, #5 |
| 7 | [x] 型チェック・ESLint | ― | #1〜#6 |
| 8 | [ ] コミット（ユーザーが行う） | ― | #7 |

## 画面イメージ

```
（閲覧モード）
                       [並び替え] [＋出来事を追加]
┌ 1日目 夜 / 屋敷に招待状が届く        → ┐
│
┌ 2日目 / 晩餐会で停電が起きる          → ┐

（並び替えモード）
出来事の並び替え
┌ ≡  1日目 夜 / 屋敷に招待状が届く   ∧ ∨ ┐
┌ ≡  2日目 / 晩餐会で停電が起きる     ∧ ∨ ┐
                         [キャンセル] [保存]
```

## 破綻ケース

- 並び替えでも更新日時で競合を検出したくなった場合: 作品の側に並びの更新日時を持たせる必要がある（U1）
- 出来事が数百件になった場合: ドラッグでは遠くへ動かしにくく、「位置を指定して移動」などの操作が別に必要になる（U2）
- タブごとに編集モードが増えた場合: 作品の見出しの［編集］と見分けにくくなる（`docs/work-detail-screen/plan.md` の破綻ケースと同じ）
- Repository のテストがないため、更新日時を書き換えないことは実際の DB では未確認
