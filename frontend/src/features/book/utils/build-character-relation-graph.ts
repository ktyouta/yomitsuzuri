import { type CharacterRelationListItemType } from '../api/get-character-relations';
import { type CharacterListItemType } from '../api/get-characters';

// 相関図の人物（カード1枚分）
export type CharacterRelationGraphCharacterType = {
    id: string;
    name: string;
    occupation: string | null;
};

// 相関図の線にまとめた関係の1件
export type CharacterRelationGraphRelationType = {
    id: string;
    relationName: string;
};

// 相関図の線（同じ向きの2人の関係を1本にまとめたもの。矢印は元の人物から先の人物へ向く）
export type CharacterRelationGraphLinkType = {
    id: string;
    sourceId: string;
    targetId: string;
    relations: CharacterRelationGraphRelationType[];
    // 逆向きの線もあるか（ある場合は、線が重ならないよう曲げてずらす）
    hasReverse: boolean;
};

// 相関図に表示する人物と線
export type CharacterRelationGraphType = {
    characters: CharacterRelationGraphCharacterType[];
    links: CharacterRelationGraphLinkType[];
};

/**
 * 線の ID を作る（同じ向きの2人の組で1つに決まる）
 * @param sourceId 元の人物の ID
 * @param targetId 先の人物の ID
 * @returns 線の ID
 */
function toLinkId(sourceId: string, targetId: string): string {
    return `${sourceId}->${targetId}`;
}

/**
 * 人物一覧・関係一覧から、相関図に表示する人物と線を作る
 * 削除済みの人物・関係は出さない。両端のどちらかが図にいない関係も、線にしない
 * 同じ向きの関係は1本の線にまとめ、関係名は入力の順に並べる
 * @param characters 人物一覧
 * @param relations 関係一覧
 * @returns 相関図に表示する人物と線（引数は書き換えない）
 */
export function buildCharacterRelationGraph(
    characters: Pick<CharacterListItemType, 'id' | 'name' | 'occupation' | 'deleteFlg'>[],
    relations: Pick<CharacterRelationListItemType, 'id' | 'characterId' | 'targetCharacterId' | 'relationName' | 'deleteFlg'>[],
): CharacterRelationGraphType {

    const graphCharacters = characters
        .filter((character) => !character.deleteFlg)
        .map((character) => ({
            id: character.id,
            name: character.name,
            occupation: character.occupation,
        }));
    // 図にいる人物の ID（両端が図にいる関係だけを線にするため）
    const characterIds = new Set(graphCharacters.map((character) => character.id));

    // 線の ID ごとの線（入力の順を保つため、Map の挿入順を使う）
    const linkMap = new Map<string, CharacterRelationGraphLinkType>();
    for (const relation of relations) {
        if (relation.deleteFlg) {
            continue;
        }
        if (!characterIds.has(relation.characterId) || !characterIds.has(relation.targetCharacterId)) {
            continue;
        }
        const linkId = toLinkId(relation.characterId, relation.targetCharacterId);
        const link = linkMap.get(linkId) ?? {
            id: linkId,
            sourceId: relation.characterId,
            targetId: relation.targetCharacterId,
            relations: [],
            hasReverse: false,
        };
        link.relations.push({ id: relation.id, relationName: relation.relationName });
        linkMap.set(linkId, link);
    }

    const links = [...linkMap.values()].map((link) => ({
        ...link,
        hasReverse: linkMap.has(toLinkId(link.targetId, link.sourceId)),
    }));

    return { characters: graphCharacters, links };
}
