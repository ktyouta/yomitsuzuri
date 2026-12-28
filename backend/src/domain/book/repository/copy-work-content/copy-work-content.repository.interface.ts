import type { UserId } from "../../../shared";
import type { CharacterAggregate, CharacterRelationAggregate, EventTimelineAggregate, WordAggregate } from "../../aggregate";
import type { CharacterEntity, CharacterRelationEntity, EventEntity, WordEntity } from "../../entity";
import type { WorkId } from "../../value-object";

/**
 * 作品の内容コピーで保存する内容（コピーしていない種類は指定しない）
 * - characterCopied: 追加した登場人物
 * - characterRelationCopied: 追加した人物関係
 * - eventCopied: 追加した出来事
 * - eventShifted: 出来事の追加によって時系列順をずらした、コピー先にもともとある出来事（eventCopied と一緒に指定する）
 * - wordCopied: 追加した気になるワード
 */
export type CopyContentParamType = {
  characterCopied?: CharacterEntity[];
  characterRelationCopied?: CharacterRelationEntity[];
  eventCopied?: EventEntity[];
  eventShifted?: EventEntity[];
  wordCopied?: WordEntity[];
}

/**
 * 作品の内容コピーリポジトリインターフェース
 */
export interface ICopyWorkContentRepository {
  /**
   * ユーザーの作品を1件取得
   * @param userId 書籍を所有するユーザーID
   * @param workId 作品ID
   * @returns 作品の ID（作品が存在しない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は null）
   */
  findWork(userId: UserId, workId: WorkId): Promise<{ id: string } | null>;

  /**
   * コピー元の作品を1件取得
   * @param userId 書籍を所有するユーザーID
   * @param workId コピー元の作品ID
   * @returns 作品の ID（作品が存在しない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は null）
   */
  findSourceWork(userId: UserId, workId: WorkId): Promise<{ id: string } | null>;

  /**
   * 作品内の登場人物を取得
   * @param userId 書籍を所有するユーザーID
   * @param workId 作品ID
   * @returns 作品に属する登場人物（削除済みを含む。登場人物がない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は登場人物を持たない）
   */
  findWorkCharacters(userId: UserId, workId: WorkId): Promise<CharacterAggregate>;

  /**
   * コピー元の作品内の人物関係を取得
   * @param userId 書籍を所有するユーザーID
   * @param workId コピー元の作品ID
   * @returns 作品に属する削除されていない人物関係（人物または相手が削除済みのものは含まない。人物関係がない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は空）
   */
  findSourceWorkCharacterRelations(userId: UserId, workId: WorkId): Promise<CharacterRelationEntity[]>;

  /**
   * 作品内の人物関係を取得
   * @param userId 書籍を所有するユーザーID
   * @param workId 作品ID
   * @returns 作品に属する人物関係（削除済みを含む。人物関係がない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は人物関係を持たない）
   */
  findWorkCharacterRelations(userId: UserId, workId: WorkId): Promise<CharacterRelationAggregate>;

  /**
   * コピー元の作品内の登場人物を取得
   * @param userId 書籍を所有するユーザーID
   * @param workId コピー元の作品ID
   * @returns 作品に属する削除されていない登場人物（登場人物がない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は空）
   */
  findSourceWorkCharacters(userId: UserId, workId: WorkId): Promise<CharacterEntity[]>;

  /**
   * 作品内の気になるワードを取得
   * @param userId 書籍を所有するユーザーID
   * @param workId 作品ID
   * @returns 作品に属する気になるワード（削除済みを含む。気になるワードがない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は気になるワードを持たない）
   */
  findWorkWords(userId: UserId, workId: WorkId): Promise<WordAggregate>;

  /**
   * コピー元の作品内の気になるワードを取得
   * @param userId 書籍を所有するユーザーID
   * @param workId コピー元の作品ID
   * @returns 作品に属する削除されていない気になるワード（気になるワードがない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は空）
   */
  findSourceWorkWords(userId: UserId, workId: WorkId): Promise<WordEntity[]>;

  /**
   * 作品内の出来事を取得
   * @param userId 書籍を所有するユーザーID
   * @param workId 作品ID
   * @returns 作品に属する出来事（削除済みを含む。出来事がない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は出来事を持たない）
   */
  findWorkEvents(userId: UserId, workId: WorkId): Promise<EventTimelineAggregate>;

  /**
   * コピー元の作品内の出来事を取得
   * @param userId 書籍を所有するユーザーID
   * @param workId コピー元の作品ID
   * @returns 作品に属する削除されていない出来事（出来事がない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は空）
   */
  findSourceWorkEvents(userId: UserId, workId: WorkId): Promise<EventEntity[]>;

  /**
   * 作品の内容コピーで追加・変更した内容をまとめて保存する（一部だけが保存されることはない）
   * 追加した登場人物・人物関係・気になるワード・出来事を登録し、出来事を追加した場合は、コピー先にもともとある出来事の時系列順も更新する（更新日時は変えない）。
   * @param params 保存する内容（コピーしていない種類は指定しない。保存するものがなければ何もしない）
   */
  copyWorkContent(params: CopyContentParamType): Promise<void>;
}
