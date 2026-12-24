import { err, ok, Result } from "neverthrow";
import { WorkId, type ICopyWorkContentRepository, type UserId } from "../../../../domain";
import { CopyWorkContentResultDto } from "../../dto";

/**
 * 作品の内容コピーの失敗
 * - NO_COPY_TARGET: コピーする種類を1つも指定していない
 * - NOT_FOUND: コピー先の作品が存在しない
 * - NOT_FOUND_SOURCE_WORK: コピー元の作品が存在しない
 * - SAME_SOURCE_WORK: コピー元にコピー先と同じ作品を指定した
 */
export type CopyWorkContentError =
  | { type: "NO_COPY_TARGET" }
  | { type: "NOT_FOUND" }
  | { type: "NOT_FOUND_SOURCE_WORK" }
  | { type: "SAME_SOURCE_WORK" };

type CopyWorkContentBody = {
  sourceWorkId: string;
  isCopyCharacter: boolean;
  isCopyWord: boolean;
  isCopyEvent: boolean;
};

type PropsType = {
  userId: UserId;
  workId: string;
  body: CopyWorkContentBody;
}

/**
 * 作品の内容コピーユースケース
 */
export class CopyWorkContentUsecase {
  constructor(private readonly copyWorkContentRepository: ICopyWorkContentRepository) { }

  /**
   * 作品の内容コピー（コピー元の作品の、削除されていない登場人物・気になるワード・出来事のうち、指定した種類をコピー先の作品に追加する）
   * @param userId 書籍を所有するユーザーID
   * @param workId コピー先の作品ID
   * @param body コピー元の作品IDと、コピーする種類（登場人物・気になるワード・出来事）
   * @returns 成功時はコピー結果の DTO。
   * コピーする種類を1つも指定していない（NO_COPY_TARGET。DB は問い合わせない）・
   * コピー元にコピー先と同じ作品を指定した（SAME_SOURCE_WORK。DB は問い合わせない）・
   * コピー先の作品が存在しない（NOT_FOUND）・コピー元の作品が存在しない（NOT_FOUND_SOURCE_WORK）場合はエラー
   * （NOT_FOUND・NOT_FOUND_SOURCE_WORK は他ユーザーの書籍の作品・作品または書籍が論理削除済みを含む。いずれも保存しない）
   * @throws workId・sourceWorkId が空の場合（DB は問い合わせない）
   */
  async execute({ userId, workId, body }: PropsType): Promise<Result<CopyWorkContentResultDto, CopyWorkContentError>> {
    const { isCopyCharacter, isCopyWord, isCopyEvent } = body;
    const id = WorkId.of(workId);
    const sourceWorkId = WorkId.of(body.sourceWorkId);

    // コピーする種類の指定がなければコピーできない
    if (!isCopyCharacter && !isCopyWord && !isCopyEvent) {
      return err({ type: "NO_COPY_TARGET" });
    }

    // 同じ作品の内容は自身にコピーできない
    if (id.value === sourceWorkId.value) {
      return err({ type: "SAME_SOURCE_WORK" });
    }

    // 作品の存在・所有者チェック
    if (!(await this.copyWorkContentRepository.findWork(userId, id))) {
      return err({ type: "NOT_FOUND" });
    }

    // コピー元作品の存在・所有者チェック
    if (!(await this.copyWorkContentRepository.findSourceWork(userId, sourceWorkId))) {
      return err({ type: "NOT_FOUND_SOURCE_WORK" });
    }

    // 人物をコピー
    if (isCopyCharacter) {
      const [characters, sourceCharacters] = await Promise.all([
        this.copyWorkContentRepository.findWorkCharacters(userId, id),
        this.copyWorkContentRepository.findSourceWorkCharacters(userId, sourceWorkId)
      ]);

      characters.copy({
        sourceWorkId: sourceWorkId,
        characters: sourceCharacters
      });
    }

    // ワードをコピー
    if (isCopyWord) {
      const [words, sourceWords] = await Promise.all([
        this.copyWorkContentRepository.findWorkWords(userId, id),
        this.copyWorkContentRepository.findSourceWorkWords(userId, sourceWorkId)
      ]);

      words.copy({
        sourceWorkId: sourceWorkId,
        words: sourceWords
      });
    }

    // 出来事をコピー
    if (isCopyEvent) {
      const [eventTimeline, sourceEvents] = await Promise.all([
        this.copyWorkContentRepository.findWorkEvents(userId, id),
        this.copyWorkContentRepository.findSourceWorkEvents(userId, sourceWorkId)
      ]);

      eventTimeline.copy({
        sourceWorkId: sourceWorkId,
        events: sourceEvents
      });
    }

    // コピーした内容の保存と結果の返却は、保存処理（copyWorkContent）の形が決まってから実装する
    return ok(new CopyWorkContentResultDto({
      characters: {
        copied: [],
        skipped: []
      },
      words: {
        copied: [],
        skipped: []
      },
      events: {
        copied: []
      }
    }));
  }
}
