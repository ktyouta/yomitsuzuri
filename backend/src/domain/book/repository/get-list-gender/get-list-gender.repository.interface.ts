/**
 * 性別一覧の1件分
 */
export type GenderListItem = {
  id: number;
  label: string;
};

/**
 * 性別一覧取得リポジトリインターフェース
 */
export interface IGetListGenderRepository {
  /**
   * 選択できる性別一覧を取得（論理削除されていない性別のみ。ID の昇順）
   * @returns 性別一覧（該当する性別がない場合は空配列）
   */
  findGenderList(): Promise<GenderListItem[]>;
}
