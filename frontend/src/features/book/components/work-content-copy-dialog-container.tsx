import { useWorkContentCopyDialog } from '../hooks/use-work-content-copy-dialog';
import { WorkContentCopyDialog } from './work-content-copy-dialog';

type PropsType = {
    workId: string;
    workTitle: string;
    onClose: () => void;
};

/**
 * 別の作品からコピーするダイアログの状態を組み立てて表示する（開いている間だけ表示する）
 */
export function WorkContentCopyDialogContainer(props: PropsType) {
    // ダイアログに表示する値と、操作のイベントハンドラ
    const dialog = useWorkContentCopyDialog(props);
    return <WorkContentCopyDialog {...dialog} />;
}
