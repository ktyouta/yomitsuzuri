import type { UserId } from "../../../shared";
import type { CharacterValidityTarget, ICharacterValidityRepository } from "../../repository";

/**
 * 登場人物関係の項目のうち、登場人物を指すもの
 */
export type CharacterField = "characterId" | "targetCharacterId";

/**
 * 登場人物有効性判定ドメインサービス
 */
export class CharacterValidityDomainService {

    constructor(private readonly characterValidityRepository: ICharacterValidityRepository) { }

    /**
     * 人物・相手のうち、判定対象の作品の有効な登場人物ではないものを判定する
     * @param userId 書籍を所有するユーザーID
     * @param target 判定対象の作品・人物・相手
     * @returns 有効ではない項目の一覧（人物・相手のどちらも有効な場合は空配列）
     */
    async findInvalidFields(userId: UserId, target: CharacterValidityTarget): Promise<CharacterField[]> {
        const characters = await this.characterValidityRepository.findCharacters(userId, target);
        const validIds = new Set(characters.map((character) => character.id));
        const invalidFields: CharacterField[] = [];

        if (!validIds.has(target.characterId.value)) {
            invalidFields.push("characterId");
        }

        if (!validIds.has(target.targetCharacterId.value)) {
            invalidFields.push("targetCharacterId");
        }

        return invalidFields;
    }
}
