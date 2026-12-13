import { Button, Dialog, ErrorAlert, Select, Textbox } from '@/components';
import { type BaseSyntheticEvent } from 'react';
import { type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { type CharacterRelationDialogErrorType } from '../hooks/use-character-relation-dialog';
import { type CharacterRelationFormType } from '../types/character-relation-request-type';

type SelectOptionType = {
    label: string;
    value: string;
};

type PropsType = {
    title: string;
    error: CharacterRelationDialogErrorType | null;
    register: UseFormRegister<CharacterRelationFormType>;
    errors: FieldErrors<CharacterRelationFormType>;
    characterOptions: SelectOptionType[];
    isSaving: boolean;
    onSave: (e?: BaseSyntheticEvent) => Promise<void>;
    onClose: () => void;
};

// 選択欄・入力欄（人物の追加の入力欄と同じ見た目。ダイアログの中のため高さは抑える）
const FIELD_CLASS = "h-11 w-full rounded-lg border border-accent/30 bg-surface px-2 text-base text-ink shadow-sm focus:border-accent focus:ring-0";
// 文をつなぐ語（「は」「の」）
const JOINER_CLASS = "shrink-0 text-base text-ink-sub";
// 項目の下のエラー
const FIELD_ERROR_CLASS = "text-base text-danger";
// ダイアログの中のボタンの大きさ（人物の操作の確認ダイアログと同じ）
const DIALOG_BUTTON_CLASS = "h-10 px-5 sm:px-6";

/**
 * 登場人物関係の追加・編集ダイアログ（「[人物] は [相手] の [関係]」の文の形で入力する。状態は持たない）
 */
export function CharacterRelationDialog(props: PropsType) {

    const { errors, register } = props;
    // 項目ごとのエラー（文の形で横に並べるため、入力欄の下ではなくまとめて出す）
    const fieldErrors = [errors.characterId?.message, errors.targetCharacterId?.message, errors.relationName?.message]
        .filter((message) => message !== undefined);

    return (
        <Dialog
            isOpen={true}
            onClose={props.onClose}
            title={props.title}
            size="large"
            contentClassName="sm:max-w-xl"
            closeOnOverlayClick={!props.isSaving}
            closeOnEscape={!props.isSaving}
        >
            <div className="flex flex-col gap-6 sm:p-2">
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

                {/* 人物 は 相手 の 関係（640px 未満は幅が足りないため、語ごとに縦に並べる） */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                    <label htmlFor="character-relation-character" className="sr-only">人物</label>
                    <Select
                        id="character-relation-character"
                        className={FIELD_CLASS}
                        options={props.characterOptions}
                        registration={register('characterId')}
                    />
                    <span className={JOINER_CLASS}>は</span>
                    <label htmlFor="character-relation-target" className="sr-only">相手</label>
                    <Select
                        id="character-relation-target"
                        className={FIELD_CLASS}
                        options={props.characterOptions}
                        registration={register('targetCharacterId')}
                    />
                    <span className={JOINER_CLASS}>の</span>
                    <label htmlFor="character-relation-name" className="sr-only">関係</label>
                    <Textbox
                        id="character-relation-name"
                        className={FIELD_CLASS}
                        placeholder="例: 兄"
                        registration={register('relationName')}
                    />
                </div>
                {fieldErrors.length > 0 && (
                    <div className="flex flex-col gap-1">
                        {fieldErrors.map((message) => (
                            <p key={message} className={FIELD_ERROR_CLASS}>{message}</p>
                        ))}
                    </div>
                )}

                <div className="flex justify-end gap-3">
                    <Button variant="secondary" onClick={props.onClose} disabled={props.isSaving} className={DIALOG_BUTTON_CLASS}>
                        キャンセル
                    </Button>
                    {/* 保存中はページの読み込み中の表示がダイアログの後ろに隠れるため、ボタンを押せなくして二重の保存を防ぐ */}
                    <Button variant="primary" onClick={props.onSave} disabled={props.isSaving} className={DIALOG_BUTTON_CLASS}>
                        保存
                    </Button>
                </div>
            </div>
        </Dialog>
    );
}
