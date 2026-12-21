import type { UserId } from "../../../shared";
import type { CharacterAggregate } from "../../aggregate";
import type { CharacterEntity } from "../../entity";
import type { WorkId } from "../../value-object";

/**
 * 登場人物作成リポジトリインターフェース
 */
export interface ICopyWorkContentRepository {
  /**
   * ユーザーの作品を1件取得
   * @param userId 書籍を所有するユーザーID
   * @param workId 作品ID
   * @returns 作品の ID（作品が存在しない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は null）
   */
  findWork(userId: UserId, workId: WorkId): Promise<{ id: string } | null>;

  findSourceWork(userId: UserId, workId: WorkId): Promise<{ id: string } | null>;

  /**
   * 作品内の登場人物を取得
   * @param userId 書籍を所有するユーザーID
   * @param workId 作品ID
   * @returns 作品に属する登場人物（削除済みを含む。登場人物がない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は登場人物を持たない）
   */
  findWorkCharacters(userId: UserId, workId: WorkId): Promise<CharacterAggregate>;

  /**
   * 作品内の登場人物を取得
   * @param userId 書籍を所有するユーザーID
   * @param workId 作品ID
   * @returns 作品に属する登場人物（削除済みを含む。登場人物がない・他ユーザーの書籍の作品・作品または書籍が論理削除済みの場合は登場人物を持たない）
   */
  findSourceWorkCharacters(userId: UserId, workId: WorkId): Promise<CharacterEntity[]>;

  /**
   * 登場人物作成
   * @param character 作成する登場人物（作品内の登場人物に追加したもの）
   */
  copyWorkContent(): Promise<void>;
}
