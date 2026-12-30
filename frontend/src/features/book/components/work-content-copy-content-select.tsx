import { Button, Checkbox, ErrorAlert } from '@/components';
import { cn } from '@/utils/cn';
import { type ContentCopyErrorType, type ContentCopySelectionType, type ContentCopySourceViewType } from '../hooks/use-work-content-copy-dialog';

type PropsType = {
    source: ContentCopySourceViewType;
    targetTitle: string;
    selection: ContentCopySelectionType;
    canCopy: boolean;
    error: ContentCopyErrorType | null;
    isCopying: boolean;
    onChangeSelection: (kind: keyof ContentCopySelectionType, isSelected: boolean) => void;
    onBack: () => void;
    onCopy: () => void;
};

// ダイアログの中のボタンの大きさ（関係の追加・編集ダイアログと同じ）
const DIALOG_BUTTON_CLASS = "h-10 px-5 sm:px-6";

/**
 * コピーする内容の選択（コピー元とコピー先を示し、コピーする種類を選ぶ）
 */
export function WorkContentCopyContentSelect(props: PropsType) {

    const { source, selection, isCopying, onChangeSelection } = props;

    return (
        <div className="flex flex-col gap-6 md:gap-7">
            {props.error && (
                <ErrorAlert>
                    <p>{props.error.message}</p>
                    {props.error.violations.length > 0 && (
                        <ul className="mt-2 list-disc pl-5">
                            {props.error.violations.map((violation) => (
                                <li key={`${violation.field}-${violation.message}`}>
                                    {violation.message}
                                </li>
                            ))}
                        </ul>
                    )}
                </ErrorAlert>
            )}

            <div className="flex items-start gap-3">
                <span
                    className="flex size-10 shrink-0 items-center justify-center rounded-md bg-tint text-xl leading-none"
                    aria-hidden="true"
                >
                    {source.icon}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="break-words text-base text-ink font-semibold">
                        『{source.title}』から『{props.targetTitle}』へコピーします
                    </p>
                    <p className="break-words text-base text-ink-sub">
                        書籍：{source.bookTitle}
                    </p>
                </div>
            </div>

            <fieldset>
                <legend className="mb-2 text-base font-semibold text-ink">コピーする内容</legend>
                <ContentCheckbox
                    label="登場人物"
                    checked={selection.character}
                    disabled={isCopying}
                    onChange={(checked) => onChangeSelection('character', checked)}
                />
                <ContentCheckbox
                    label="人物関係"
                    note="登場人物を選ぶと選べます"
                    checked={selection.characterRelation}
                    disabled={!selection.character || isCopying}
                    onChange={(checked) => onChangeSelection('characterRelation', checked)}
                />
                <ContentCheckbox
                    label="出来事"
                    note="重複は確認せず、すべて追加します"
                    checked={selection.event}
                    disabled={isCopying}
                    onChange={(checked) => onChangeSelection('event', checked)}
                />
                <ContentCheckbox
                    label="気になるワード"
                    checked={selection.word}
                    disabled={isCopying}
                    onChange={(checked) => onChangeSelection('word', checked)}
                />
            </fieldset>

            <div className="flex justify-end gap-3">
                <Button variant="secondary" onClick={props.onBack} disabled={isCopying} className={DIALOG_BUTTON_CLASS}>
                    戻る
                </Button>
                <Button variant="primary" onClick={props.onCopy} disabled={!props.canCopy || isCopying} className={DIALOG_BUTTON_CLASS}>
                    コピー
                </Button>
            </div>
        </div>
    );
}

type ContentCheckboxPropsType = {
    label: string;
    note?: string;
    checked: boolean;
    disabled?: boolean;
    onChange: (checked: boolean) => void;
};

/**
 * コピーする種類のチェックの行（注記は項目名の下に添える。行のどこを押しても選べる）
 */
function ContentCheckbox(props: ContentCheckboxPropsType) {

    return (
        <label className="grid min-h-11 grid-cols-[auto_1fr] content-center items-center gap-x-3 py-3">
            <Checkbox
                checked={props.checked}
                disabled={props.disabled}
                onChange={props.onChange}
            />
            {/* 注記は選べない理由を伝えるため、選べないときも薄くしない */}
            <span className={cn("text-base text-ink font-semibold", props.disabled && "opacity-50")}>{props.label}</span>
            {props.note && <span className="col-start-2 text-base text-ink-sub">{props.note}</span>}
        </label>
    );
}
