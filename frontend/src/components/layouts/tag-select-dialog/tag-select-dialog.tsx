import { Button, Dialog, TagChip, Textbox } from '@/components';
import { type KeyboardEvent } from 'react';

type PropsType = {
    isOpen: boolean;
    onClose: () => void;
    /** 設定中のタグ名 */
    selectedTags: string[];
    /** 設定できるタグの上限（省略時は「n/上限」を表示しない） */
    maxTagCount?: number;
    /** これまでに使ったタグ名（候補） */
    candidateTags: string[];
    tagInput: string;
    onChangeTagInput: (value: string) => void;
    onKeyDownTagInput: (event: KeyboardEvent<HTMLInputElement>) => void;
    onAddTag: () => void;
    onToggleTag: (tagName: string) => void;
    onRemoveTag: (tagName: string) => void;
    errMessage: string;
};

// ダイアログの中のボタンの大きさ（画面のボタンより小さくする）
const DIALOG_BUTTON_CLASS = "h-10 px-5";

/**
 * タグ設定ダイアログ（設定中のタグを × で外す・新しいタグを入力して付ける・これまでのタグから付け外しする）
 */
export function TagSelectDialog(props: PropsType) {

    const { selectedTags, maxTagCount, candidateTags } = props;

    return (
        <Dialog
            isOpen={props.isOpen}
            onClose={props.onClose}
            title="タグを設定"
            size="large"
            contentClassName="sm:max-w-2xl"
        >
            <div className="flex min-h-[26rem] flex-col gap-7 sm:min-h-[30rem]">
                <div>
                    <p className="mb-3 text-[15px] font-medium text-ink-sub">
                        設定中のタグ{maxTagCount !== undefined && `（${selectedTags.length}/${maxTagCount}）`}
                    </p>
                    {selectedTags.length > 0 ? (
                        <div className="flex flex-wrap gap-2.5">
                            {selectedTags.map((tagName) => (
                                <TagChip
                                    key={tagName}
                                    label={tagName}
                                    onRemove={() => props.onRemoveTag(tagName)}
                                />
                            ))}
                        </div>
                    ) : (
                        <p className="text-ink-sub">タグが設定されていません</p>
                    )}
                </div>
                <div>
                    <div className="flex gap-2">
                        <Textbox
                            className="h-10 min-w-0 flex-1 rounded-md px-3"
                            placeholder="新しいタグを入力"
                            aria-label="新しいタグ"
                            value={props.tagInput}
                            onChange={(e) => props.onChangeTagInput(e.target.value)}
                            onKeyDown={props.onKeyDownTagInput}
                        />
                        <Button variant="primary" onClick={props.onAddTag} className={DIALOG_BUTTON_CLASS}>
                            追加
                        </Button>
                    </div>
                    {props.errMessage && (
                        <p className="mt-2 text-danger">{props.errMessage}</p>
                    )}
                </div>
                <div>
                    <p className="mb-3 text-[15px] font-medium text-ink-sub">
                        これまでに使ったタグ
                    </p>
                    {candidateTags.length > 0 ? (
                        <div className="flex max-h-72 flex-wrap gap-2.5 overflow-y-auto">
                            {candidateTags.map((tagName) => (
                                <TagChip
                                    key={tagName}
                                    label={tagName}
                                    isSelected={selectedTags.includes(tagName)}
                                    onClick={() => props.onToggleTag(tagName)}
                                />
                            ))}
                        </div>
                    ) : (
                        <p className="text-ink-sub">まだタグはありません</p>
                    )}
                </div>
                <div className="mt-auto flex justify-end">
                    <Button variant="secondary" onClick={props.onClose} className={DIALOG_BUTTON_CLASS}>
                        閉じる
                    </Button>
                </div>
            </div>
        </Dialog>
    );
}
