import { Loading } from '@/components';
import { Suspense } from 'react';
import { useCreateWork } from '../hooks/use-create-work';
import { CreateWork } from './create-work';

/**
 * 作品追加画面の状態を組み立てて表示する（書籍・アイコンの候補の取得中は Suspense の fallback を表示する）
 */
function CreateWorkContent() {
    // 作品追加画面に表示する値と、操作のイベントハンドラ
    const props = useCreateWork();
    return (
        <CreateWork
            {...props}
        />
    );
}

/**
 * 作品追加画面
 */
export function CreateWorkContainer() {
    return (
        <Suspense
            fallback={<Loading fullScreen={false} className="h-auto w-full flex-1 py-16" />}
        >
            <CreateWorkContent />
        </Suspense>
    );
}
