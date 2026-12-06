import { Textbox } from '@/components';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { type FieldArrayWithId, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { HiOutlineBars3, HiOutlineChevronDown, HiOutlineChevronUp, HiOutlineTrash } from 'react-icons/hi2';
import { type CreateBookFormType } from '../types/create-book-request-type';

export type AuthorFieldType = FieldArrayWithId<CreateBookFormType, 'authorNames', 'id'>;

type PropsType = {
    author: AuthorFieldType;
    index: number;
    register: UseFormRegister<CreateBookFormType>;
    errors: FieldErrors<CreateBookFormType>;
    canRemove: boolean;
    isFirst: boolean;
    isLast: boolean;
    removeAuthor: (index: number) => void;
    moveAuthorUp: (index: number) => void;
    moveAuthorDown: (index: number) => void;
};

// 上下・削除のボタンの見た目（普段は薄くし、行にホバー・入力中のときに濃くする。踏襲元と同じ。ホバーできない端末では常に濃くする）
const ROW_BUTTON_CLASS = "flex size-9 shrink-0 items-center justify-center rounded-md text-ink-sub opacity-40 transition-opacity hover:bg-canvas hover:text-ink group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 disabled:!opacity-20 disabled:hover:bg-transparent";

/**
 * 著者の入力の1行（つまみのドラッグ・上下ボタンで並び替え、削除ボタンで削除する）
 */
export function AuthorRow(props: PropsType) {

    const {
        author,
        index,
        register,
        errors,
        canRemove,
        isFirst,
        isLast,
        removeAuthor,
        moveAuthorUp,
        moveAuthorDown,
    } = props;

    // ドラッグ中の見た目（位置・変形）だけを担当する。並び替え自体は呼び出し元の処理が行う
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: author.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    // この行の著者名のエラー
    const nameErrorMessage = errors.authorNames?.[index]?.name?.message;

    return (
        <div ref={setNodeRef} style={style} className="group">
            {/* 1行分（つまみ・入力欄・操作）を1つのまとまりにする（枠はほかの入力欄と同じ）。入力中は枠を濃くする */}
            <div className="flex items-center gap-0.5 rounded-lg border border-accent/30 bg-surface px-1 py-1 shadow-sm sm:border-2 sm:py-1.5 transition-colors focus-within:border-accent">
                <button
                    type="button"
                    className="flex size-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-ink-sub opacity-40 transition-opacity hover:text-ink group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100"
                    aria-label="ドラッグして並び替え"
                    {...attributes}
                    {...listeners}
                >
                    <HiOutlineBars3 className="size-5" />
                </button>
                <Textbox
                    className="h-9 min-w-0 flex-1 border-0 sm:h-10 bg-transparent px-2 text-base text-ink focus:ring-0"
                    placeholder="著者名"
                    aria-label={`著者${index + 1}`}
                    registration={register(`authorNames.${index}.name`)}
                />
                <button
                    type="button"
                    className={ROW_BUTTON_CLASS}
                    aria-label="1つ上に移動"
                    disabled={isFirst}
                    onClick={() => moveAuthorUp(index)}
                >
                    <HiOutlineChevronUp className="size-5" />
                </button>
                <button
                    type="button"
                    className={ROW_BUTTON_CLASS}
                    aria-label="1つ下に移動"
                    disabled={isLast}
                    onClick={() => moveAuthorDown(index)}
                >
                    <HiOutlineChevronDown className="size-5" />
                </button>
                <button
                    type="button"
                    className={ROW_BUTTON_CLASS}
                    aria-label="この著者を削除"
                    disabled={!canRemove}
                    onClick={() => removeAuthor(index)}
                >
                    <HiOutlineTrash className="size-5" />
                </button>
            </div>
            {nameErrorMessage && (
                <p className="mt-1 pl-10 text-base text-danger">{nameErrorMessage}</p>
            )}
        </div>
    );
}
