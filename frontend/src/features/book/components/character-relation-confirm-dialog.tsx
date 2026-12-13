import { Button, Dialog } from '@/components';
import { type ReactNode } from 'react';
import { type CharacterRelationConfirmKindType } from '../hooks/use-character-relation-actions';

type PropsType = {
    // 確認する操作の種類（閉じていれば null）
    kind: CharacterRelationConfirmKindType | null;
    onCancel: () => void;
    onConfirm: () => void;
};

// 操作の種類ごとの、ダイアログの見出し・文言・実行ボタン
const CONTENTS: Record<CharacterRelationConfirmKindType, { title: string; message: ReactNode; confirmLabel: string; variant: 'primary' | 'danger' }> = {
    delete: {
        title: '関係の削除',
        message: 'この関係を削除しますか？',
        confirmLabel: '削除',
        variant: 'danger',
    },
    restore: {
        title: '関係の復元',
        message: 'この関係を復元しますか？',
        confirmLabel: '復元',
        variant: 'primary',
    },
    hardDelete: {
        title: '関係の完全削除',
        message: <>この関係を完全に削除しますか？<br />完全に削除すると、元に戻せません。</>,
        confirmLabel: '完全に削除',
        variant: 'danger',
    },
};

// ダイアログの中のボタンの大きさ（人物の操作の確認ダイアログと同じ）
const DIALOG_BUTTON_CLASS = "h-10 px-5 sm:px-6";

/**
 * 登場人物関係の削除・復元・完全削除の確認ダイアログ（人物詳細・関係タブで共通）
 */
export function CharacterRelationConfirmDialog(props: PropsType) {

    if (props.kind === null) {
        return null;
    }
    const content = CONTENTS[props.kind];

    return (
        <Dialog
            isOpen={true}
            onClose={props.onCancel}
            title={content.title}
            size="small"
        >
            <div className="flex flex-col gap-6">
                <p className="text-base text-ink">{content.message}</p>
                <div className="flex justify-end gap-3">
                    <Button variant="secondary" onClick={props.onCancel} className={DIALOG_BUTTON_CLASS}>
                        キャンセル
                    </Button>
                    <Button variant={content.variant} onClick={props.onConfirm} className={DIALOG_BUTTON_CLASS}>
                        {content.confirmLabel}
                    </Button>
                </div>
            </div>
        </Dialog>
    );
}
