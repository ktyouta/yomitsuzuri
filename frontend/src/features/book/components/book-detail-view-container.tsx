import { useBookDetailView } from '../hooks/use-book-detail-view';
import { BookDetailView } from './book-detail-view';

type PropsType = {
    onStartEdit: () => void;
};

/**
 * 書籍詳細の閲覧モードの状態を組み立てて表示する
 */
export function BookDetailViewContainer(props: PropsType) {
    // 閲覧モードに表示する値と、操作のイベントハンドラ
    const view = useBookDetailView({ onStartEdit: props.onStartEdit });
    return <BookDetailView {...view} />;
}
