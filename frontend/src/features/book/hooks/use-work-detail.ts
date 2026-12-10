import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { useParams } from 'react-router-dom';
import { useWork } from '../api/get-work';

// アイコンが論理削除されているときに表示する絵文字（書籍詳細と同じ）
const DEFAULT_ICON = '📖';

/**
 * 作品詳細の共通レイアウト（戻る・見出し・タブ）の状態と操作をまとめる
 * @returns 共通レイアウトに表示する値と、操作のイベントハンドラ
 */
export function useWorkDetail() {

    const { workId } = useParams();
    if (!workId) {
        throw new Error('workId が指定されていません');
    }

    // 画面遷移
    const { appGoBack } = useAppNavigation();
    // 作品詳細（取得中は呼び出し元で中断される）
    const work = useWork(workId).data.data;

    /**
     * 作品を収録している書籍の詳細へ戻る
     */
    function goBack() {
        appGoBack(paths.bookDetail.getHref(work.bookId));
    }

    return {
        workId,
        title: work.title,
        icon: work.icon ?? DEFAULT_ICON,
        bookTitle: work.bookTitle,
        isDeleted: work.deleteFlg,
        onBack: goBack,
    };
}
