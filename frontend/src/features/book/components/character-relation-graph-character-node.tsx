import { cn } from '@/utils/cn';
import { Handle, type NodeProps, Position } from '@xyflow/react';
import { HiOutlineBriefcase } from 'react-icons/hi2';
import { type CharacterRelationGraphNodeType } from '../hooks/use-character-relation-graph';

// 線をつなぐ点（線の端はカードの縁から計算して描くため、点は見せない。図の仕組み上、線を描くには点が必要）
const HIDDEN_HANDLE_CLASS = "!invisible";

/**
 * 相関図の人物カード（名前と職業。選んだ人物は枠を強調し、選んだものとつながらない人物は薄くする）
 * 図ごと拡大・縮小するため、文字の大きさは画面の幅で変えず、人物タブの人物カードの PC の大きさにそろえる
 */
export function CharacterRelationGraphCharacterNode(props: NodeProps<CharacterRelationGraphNodeType>) {

    const { data } = props;

    return (
        <div
            className={cn(
                "flex h-full w-full cursor-pointer flex-col justify-center gap-1 rounded-lg border bg-surface px-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-opacity",
                data.isSelected ? "border-2 border-accent" : "border-line",
                data.isDimmed && "opacity-30",
            )}
        >
            <Handle type="target" position={Position.Top} isConnectable={false} className={HIDDEN_HANDLE_CLASS} />
            <span className="truncate text-[17px] font-semibold text-ink">
                {data.name}
            </span>
            {/* 職業は、値だけでは何の項目か分からないため、人物タブと同じアイコンを添える。未設定なら出さない */}
            {data.occupation !== null && (
                <span className="flex min-w-0 items-center gap-0.5 text-base text-ink">
                    <HiOutlineBriefcase className="size-[18px] shrink-0 text-ink-sub" aria-label="職業" />
                    <span className="truncate">{data.occupation}</span>
                </span>
            )}
            <Handle type="source" position={Position.Bottom} isConnectable={false} className={HIDDEN_HANDLE_CLASS} />
        </div>
    );
}
