import { type CharacterRelationType } from '../api/get-character';

type PropsType = {
    relation: CharacterRelationType;
};

/**
 * 関係の1行（「山田 は 佐藤 の 兄」の文の形。人物詳細と関係タブで使う）
 * 文の形にすると、どちらの人物の画面でも同じ文で読めるため、逆向きの関係名がいらない
 */
export function CharacterRelationRow(props: PropsType) {
    return (
        <li className="break-words px-4 py-3 text-base text-ink-sub sm:px-5 sm:text-[17px]">
            <span className="font-semibold text-ink">{props.relation.characterName}</span>
            {' は '}
            <span className="font-semibold text-ink">{props.relation.targetCharacterName}</span>
            {' の '}
            <span className="font-semibold text-accent">{props.relation.relationName}</span>
        </li>
    );
}
