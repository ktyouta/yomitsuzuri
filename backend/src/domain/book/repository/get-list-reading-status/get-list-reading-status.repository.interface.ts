/**
 * 読書状況一覧の1件分
 */
export type ReadingStatusListItem = {
  id: number;
  label: string;
};

/**
 * 読書状況一覧取得リポジトリインターフェース
 */
export interface IGetListReadingStatusRepository {
  /**
   * 選択できる読書状況一覧を取得（論理削除されていない読書状況のみ。ID の昇順）
   * @returns 読書状況一覧（該当する読書状況がない場合は空配列）
   */
  findReadingStatusList(): Promise<ReadingStatusListItem[]>;
}
