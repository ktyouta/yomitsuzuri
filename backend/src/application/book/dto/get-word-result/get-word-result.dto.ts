import type { WordDetail } from "../../../../domain";

export type GetWordResultType = {
  id: string;
  workId: string;
  workTitle: string;
  text: string;
  memo: string | null;
  page: number | null;
  updatedAt: string;
  deleteFlg: boolean;
};

/**
 * 気になるワード詳細取得結果 DTO
 */
export class GetWordResultDto {
  private readonly _value: GetWordResultType;

  /**
   * @param word 気になるワード情報
   */
  constructor(word: WordDetail) {
    this._value = {
      id: word.id,
      workId: word.workId,
      workTitle: word.workTitle,
      text: word.text,
      memo: word.memo,
      page: word.page,
      updatedAt: word.updatedAt,
      deleteFlg: word.deleteFlg,
    };
  }

  get value(): GetWordResultType {
    return this._value;
  }
}
