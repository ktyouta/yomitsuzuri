/**
 * 登場人物アイコン一覧の1件分
 */
export type CharacterIconListItem = {
  id: number;
  emoji: string;
};

/**
 * 登場人物アイコン一覧取得リポジトリインターフェース
 */
export interface IGetListCharacterIconRepository {
  /**
   * 選択できる登場人物アイコン一覧を取得（論理削除されていないアイコンのみ。ID の昇順）
   * @returns 登場人物アイコン一覧（該当するアイコンがない場合は空配列）
   */
  findCharacterIconList(): Promise<CharacterIconListItem[]>;
}
