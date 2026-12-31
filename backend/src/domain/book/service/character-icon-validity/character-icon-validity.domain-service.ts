import type { ICharacterIconValidityRepository } from "../../repository";
import type { CharacterIconId } from "../../value-object";

/**
 * 登場人物アイコン有効性判定ドメインサービス
 */
export class CharacterIconValidityDomainService {

    constructor(private readonly characterIconValidityRepository: ICharacterIconValidityRepository) { }

    /**
     * 登場人物アイコンが character_icon_master に存在し、有効（未削除）かを判定する
     * @param iconId 登場人物アイコンID
     * @returns 存在し未削除の場合 true
     */
    async isValid(iconId: CharacterIconId): Promise<boolean> {
        const icon = await this.characterIconValidityRepository.findCharacterIcon(iconId);
        return icon !== null;
    }
}
