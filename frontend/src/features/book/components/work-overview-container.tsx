import { useWorkOverview } from '../hooks/use-work-overview';
import { WorkOverview } from './work-overview';

/**
 * 作品詳細の概要タブの状態を組み立てて表示する
 */
export function WorkOverviewContainer() {
    // 概要タブに表示する値
    const props = useWorkOverview();
    return <WorkOverview {...props} />;
}
