import { BookDetailEditContainer } from './book-detail-edit-container';
import { BookDetailViewContainer } from './book-detail-view-container';

type PropsType = {
    mode: 'view' | 'edit';
    onStartEdit: () => void;
    onReturnToView: () => void;
};

/**
 * 書籍詳細画面（閲覧・編集モードの出し分け）
 */
export function BookDetail(props: PropsType) {

    if (props.mode === 'edit') {
        return (
            <BookDetailEditContainer
                onCancel={props.onReturnToView}
                onSaveSuccess={props.onReturnToView}
            />
        );
    }

    return (
        <BookDetailViewContainer
            onStartEdit={props.onStartEdit}
        />
    );
}
