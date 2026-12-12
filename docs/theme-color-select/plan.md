# テーマカラーの選択

## 概要

ログインユーザーのテーマカラー（`themeColor`）を画面に反映し、ヘッダーのユーザーメニューから選べるようにする。

- バックエンド（ユーザー情報の `themeColor`・テーマカラーの更新 API `PATCH /api/v1/user/theme-color`）と、6色の CSS（`<html data-accent>`）は実装済み
- フロントエンドは `themeColor` を使っておらず、どのユーザーも藍で表示されている

配色の方針は `docs/design-tone/plan.md` を参照。

## 決定事項

### ユーザー決定事項

- U1: ヘッダーのユーザーメニューに「テーマ設定」を置き、押すとダイアログを開いて色を選ぶ（2026-12-12。`docs/design-tone/plan.md` の未決定事項「テーマカラーを選ぶ画面の形」への回答）
- U2: ダイアログの大きさ・中の見た目は、別プロジェクトのテーマ設定ダイアログを踏襲する（2026-12-12）

### Claudeの提案をユーザーが承認したもの（2026-12-12。「認識合ってる」で承認）

- P1: 選択肢はテーマカラーの6色だけにする。ダークモードは選択肢に入れず、ユーザーメニューの今の切り替えを残す（design-tone U3：テーマカラーとライト / ダークは別々に選ぶ）
- P2: 色の丸は、選んでいるテーマに関係なく各色を見せるため、各テーマのライトの塗りの色（accent-surface）を固定の値で持つ
- P3: ログインユーザーの `themeColor` を `<html data-accent>` に反映する。ダークモードと同じく、ログイン時は `login-user-provider.tsx` でユーザーの値を当てる
- P4: 選んだら、先に画面の色を変えてダイアログを閉じ、その後で保存する。保存に失敗したら元の色に戻し、エラーを表示する（ダークモードの切り替えと同じ流れ）

### ユーザー決定事項（追加）

- U3: 色の持ち方・ログアウト時・保存の失敗時・同じ色を選んだとき・ダイアログの置き場所・色の丸の書き方は、すべて別プロジェクトに合わせる（2026-12-12。Claude が独自の作りを提案したことへの指摘を受けて決定）
  - テーマカラーの状態（Context）を持ち、localStorage にも保存する。`<html data-accent>` への反映は状態が変わったとき（ダークモードの `dark-mode-provider.tsx` と同じ作り）
  - ログイン時は `login-user-provider.tsx` でユーザーの `themeColor` を状態に当てる（選択肢にない値は無視する）
  - ログアウト時は何もしない（ログイン画面は前回の色のまま）
  - 選ぶと、先に状態を変えてダイアログを閉じ、保存する。成功したらログインユーザー情報の `themeColor` を書き換え、失敗したら無条件で選ぶ前の色に戻してエラーを表示する
  - 同じ色を選んでも、そのまま保存する
  - 選択中の行は、枠を accent・背景を canvas にする
  - ダイアログの Container は Dashboard の外（兄弟）に置く
  - 色の丸は、色を直接指定する Tailwind のクラス（例: `bg-[#2F4468]`）を選択肢の定数に書く。値は各テーマのライトの塗りの色（accent-surface）
  - 選択肢の値の型と判定の関数は、`constants/` に置く
- P5: ユーザーメニューの「テーマ設定」は「ダークモード」の上に置く（Claude の提案。参考元は別の項目構成のため）

## タスク

| # | タスク | ファイル | 前提 |
|---|--------|----------|------|
| 1 | [x?] テーマカラーの更新 API の呼び出し | `frontend/src/app/api/update-user-theme-color.ts` | ― |
| 2a | [x?] 選択肢の型・判定の関数 | `frontend/src/constants/theme-color.ts` | ― |
| 2b | [x?] テーマカラーの状態（localStorage・`data-accent` への反映）と App への配置 | `frontend/src/app/components/theme-color-provider.tsx` `frontend/src/app/components/app.tsx` | #2a |
| 2 | [x?] ログイン時にユーザーの `themeColor` を状態に当てる | `frontend/src/app/components/login-user-provider.tsx` | #2b |
| 3 | [x?] テーマ設定ダイアログ（表示だけ） | `frontend/src/components/layouts/theme-color-select-dialog/theme-color-select-dialog.tsx` | ― |
| 4 | [x?] テーマ設定ダイアログの Storybook | `frontend/src/components/layouts/theme-color-select-dialog/theme-color-select-dialog.stories.tsx` | #3 |
| 5 | [x?] テーマ設定ダイアログの Container（選択・保存・失敗時に戻す） | `frontend/src/app/components/theme-color-select-dialog-container.tsx` | #1, #3 |
| 6 | [x?] ユーザーメニューに「テーマ設定」を追加 | `frontend/src/components/layouts/dashboard/dashboard.tsx` | ― |
| 6a | [x?] ダッシュボードの Storybook に新しい props を追加 | `frontend/src/components/layouts/dashboard/dashboard.stories.tsx` | #6 |
| 7 | [x?] ダイアログの開閉と Container の配置 | `frontend/src/app/components/dashboard-container.tsx` | #5, #6 |
| 8 | [x?] design-tone の未決定事項を更新 | `docs/design-tone/plan.md` | ― |
| 9 | [ ] コミット | ― | 全タスク |

バックエンドの変更はない。

## 未決定事項

- なし

## 破綻ケース

- テーマカラーの選択肢が増えた場合: バックエンドの `UserThemeColor.COLOR_LIST`・CSS・ダイアログの選択肢（値・ラベル・丸の色）の3か所を直す必要がある（選択肢の一覧を API から受け取る形にはしていない）
