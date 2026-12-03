/**
 * アイコン一覧の1件分
 */
export type IconListItem = {
  id: number;
  emoji: string;
};

/**
 * アイコン一覧取得リポジトリインターフェース
 */
export interface IGetListIconRepository {
  /**
   * 選択できるアイコン一覧を取得（論理削除されていないアイコンのみ。ID の昇順）
   * @returns アイコン一覧（該当するアイコンがない場合は空配列）
   */
  findIconList(): Promise<IconListItem[]>;
}
