import { CharacterRelationEntity, type CharacterEntity } from "../../entity";
import type { WorkId } from "../../value-object";

type CharacterRelationReconstructParamType = {
    workId: WorkId;
    relations: CharacterRelationEntity[];
}

type CharacterRelationCopytParamType = {
    sourceWorkId: WorkId;
    characters: CharacterEntity[];
    relations: CharacterRelationEntity[];
}

export class CharacterRelationAggregate {

    private constructor(private readonly _workId: WorkId,
        private _relations: CharacterRelationEntity[],
    ) { }

    static reconstruct(params: CharacterRelationReconstructParamType) {
        return new CharacterRelationAggregate(
            params.workId,
            params.relations,
        );
    }

    copy(params: CharacterRelationCopytParamType) {
        const { sourceWorkId, characters, relations } = params;
        if (this._workId.value === sourceWorkId.value) {
            throw new Error(`同一の作品から人物関係をコピーすることはできません。sourceWorkId:${sourceWorkId.value}`);
        }

        const otherWorkCharacterRelation = relations.find((relation) => relation.workId.value !== sourceWorkId.value);
        if (otherWorkCharacterRelation) {
            throw new Error(`コピー元の作品に属さない人物関係が含まれています。sourceWorkId:${sourceWorkId.value} characterId:${otherWorkCharacterRelation.id.value}`);
        }

        const characterMap = new Map(characters.map((character) => {
            return [character.id.value, character];
        }));
        const relationMap = new Map(this._relations.map((relation) => {
            const character = characterMap.get(relation.characterId.value);
            const targetCharacter = characterMap.get(relation.targetCharacterId.value);
            if (!character || !targetCharacter) {
                throw new Error(``);
            }
            return [`${character.name.value}-${targetCharacter.name.value}`, relation];
        }));
        const relationReverseMap = new Map(this._relations.map((relation) => {
            const character = characterMap.get(relation.characterId.value);
            const targetCharacter = characterMap.get(relation.targetCharacterId.value);
            if (!character || !targetCharacter) {
                throw new Error(``);
            }
            return [`${targetCharacter.name.value}-${character.name.value}`, relation];
        }));

        const copied = relations.flatMap((relation) => {
            const character = characterMap.get(relation.characterId.value);
            const targetCharacter = characterMap.get(relation.targetCharacterId.value);
            if (!character || !targetCharacter) {
                throw new Error(``);
            }

            const characterName = character.name.value;
            const targetCharacterName = targetCharacter.name.value;
            const existRelation = relationMap.get(`${characterName}-${targetCharacterName}`);
            if (existRelation && existRelation.relationName.value === relation.relationName.value) {
                return [];
            }

            const existReverseRelation = relationReverseMap.get(`${characterName}-${targetCharacterName}`);
            if (existReverseRelation && existReverseRelation.relationName.value === relation.relationName.value) {
                return [];
            }

            const newRelationResult = CharacterRelationEntity.create({
                workId: this._workId,
                characterId: character.id,
                targetCharacterId: targetCharacter.id,
                relationName: relation.relationName,
            });

            if (newRelationResult.isErr()) {
                return [];
            }

            return newRelationResult.value;
        });

        this._relations = [...this._relations, ...copied];
        return copied;
    }
}