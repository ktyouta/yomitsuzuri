import type { CharacterRelationGraphRelation } from "../../../../domain";

export type GetCharacterRelationGraphResultType = {
  workTitle: string;
  characters: {
    id: string;
    name: string;
    icon: string | null;
    occupation: string | null;
  }[];
  relations: {
    id: string;
    characterId: string;
    targetCharacterId: string;
    relationName: string;
  }[];
};

/**
 * 人物相関図取得結果 DTO
 */
export class GetCharacterRelationGraphResultDto {
  private readonly _value: GetCharacterRelationGraphResultType;

  /**
   * @param workTitle 作品名
   * @param characters 作品の登場人物一覧
   * @param relations 作品の登場人物関係一覧
   */
  constructor(
    workTitle: string,
    characters: { id: string; name: string; icon: string | null; occupation: string | null }[],
    relations: CharacterRelationGraphRelation[],
  ) {
    this._value = {
      workTitle,
      characters: characters.map((e) => ({
        id: e.id,
        name: e.name,
        icon: e.icon,
        occupation: e.occupation,
      })),
      relations: relations.map((e) => ({
        id: e.id,
        characterId: e.characterId,
        targetCharacterId: e.targetCharacterId,
        relationName: e.relationName,
      })),
    };
  }

  get value(): GetCharacterRelationGraphResultType {
    return this._value;
  }
}
