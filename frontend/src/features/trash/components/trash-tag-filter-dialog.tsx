import { Button, Dialog, Spinner, TagChip } from "@/components";

type PropsType = {
    isOpen: boolean;
    onClose: () => void;
    isLoading: boolean;
    isError: boolean;
    candidateTags: string[];
    selectedTags: string[];
    maxTagCount: number;
    onToggleTag: (tagName: string) => void;
    onClear: () => void;
    errMessage: string;
};

// ダイアログの中のボタンの大きさ（画面のボタンより小さくする）
const DIALOG_BUTTON_CLASS = "h-10 px-5 sm:px-6";

/**
 * ゴミ箱の書籍をタグで絞り込むダイアログ（選んだタグは、検索したときに反映する）
 */
export function TrashTagFilterDialog(props: PropsType) {

    return (
        <Dialog
            isOpen={props.isOpen}
            onClose={props.onClose}
            title="タグで絞り込む"
            size="large"
            contentClassName="sm:max-w-2xl"
        >
            <div className="flex min-h-80 flex-col gap-8 sm:min-h-96">
                <div>
                    <p className="mb-3 text-base font-semibold text-ink-sub sm:mb-4">
                        選択中（{props.selectedTags.length}/{props.maxTagCount}）
                    </p>
                    {props.isLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <Spinner />
                        </div>
                    ) : props.isError ? (
                        <p className="text-danger">タグの取得に失敗しました</p>
                    ) : props.candidateTags.length > 0 ? (
                        <div className="flex max-h-72 flex-wrap gap-2 overflow-y-auto">
                            {props.candidateTags.map((tagName) => (
                                <TagChip
                                    key={tagName}
                                    label={tagName}
                                    isSelected={props.selectedTags.includes(tagName)}
                                    onClick={() => props.onToggleTag(tagName)}
                                />
                            ))}
                        </div>
                    ) : (
                        <p className="text-ink-sub">タグがありません</p>
                    )}
                    {props.errMessage && (
                        <p className="mt-2 text-danger">{props.errMessage}</p>
                    )}
                </div>
                <div className="mt-auto flex justify-end gap-3 pt-2">
                    <Button
                        variant="secondary"
                        onClick={props.onClear}
                        disabled={props.selectedTags.length === 0}
                        className={DIALOG_BUTTON_CLASS}
                    >
                        クリア
                    </Button>
                    <Button variant="primary" onClick={props.onClose} className={DIALOG_BUTTON_CLASS}>
                        閉じる
                    </Button>
                </div>
            </div>
        </Dialog>
    );
}
