import type { EventDetail } from "../../../../domain";

export type GetEventResultType = {
  id: string;
  workId: string;
  workTitle: string;
  occurredTiming: string | null;
  content: string;
  updatedAt: string;
  deleteFlg: boolean;
};

/**
 * 出来事詳細取得結果 DTO
 */
export class GetEventResultDto {
  private readonly _value: GetEventResultType;

  /**
   * @param event 出来事情報
   */
  constructor(event: EventDetail) {
    this._value = {
      id: event.id,
      workId: event.workId,
      workTitle: event.workTitle,
      occurredTiming: event.occurredTiming,
      content: event.content,
      updatedAt: event.updatedAt,
      deleteFlg: event.deleteFlg,
    };
  }

  get value(): GetEventResultType {
    return this._value;
  }
}
