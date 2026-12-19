// 相関図で選んでいるもの（人物か線。何も選んでいなければ null）
export type CharacterRelationGraphSelectionType =
    | { kind: 'character'; id: string }
    | { kind: 'link'; id: string }
    | null;

// 強調の判定に使う線
export type CharacterRelationGraphHighlightLinkType = {
    id: string;
    sourceId: string;
    targetId: string;
};

// 強調して残す人物・線（ここに含まれない人物・線は薄くする）
export type CharacterRelationGraphHighlightType = {
    characterIds: Set<string>;
    linkIds: Set<string>;
};

/**
 * 相関図で選んでいるものについて、強調して残す人物・線を判定する
 * 人物を選んだときは、その人物と、線でつながる人物（どちらの向きでも）とその線を残す
 * 線を選んだときは、その線と両端の2人を残す
 * @param characterIds 相関図の人物の ID
 * @param links 相関図の線
 * @param selection 選んでいるもの
 * @returns 強調して残す人物・線（何も選んでいない、または選んだ人物・線が図にない場合は null。すべて薄くしない）
 */
export function getCharacterRelationGraphHighlight(
    characterIds: string[],
    links: CharacterRelationGraphHighlightLinkType[],
    selection: CharacterRelationGraphSelectionType,
): CharacterRelationGraphHighlightType | null {

    if (selection === null) {
        return null;
    }

    if (selection.kind === 'link') {
        const link = links.find((e) => e.id === selection.id);
        if (!link) {
            return null;
        }
        return {
            characterIds: new Set([link.sourceId, link.targetId]),
            linkIds: new Set([link.id]),
        };
    }

    // 取得し直して、選んでいた人物が図からいなくなった場合
    if (!characterIds.includes(selection.id)) {
        return null;
    }
    const highlightCharacterIds = new Set([selection.id]);
    const linkIds = new Set<string>();
    for (const link of links) {
        if (link.sourceId === selection.id || link.targetId === selection.id) {
            highlightCharacterIds.add(link.sourceId);
            highlightCharacterIds.add(link.targetId);
            linkIds.add(link.id);
        }
    }
    return { characterIds: highlightCharacterIds, linkIds };
}
