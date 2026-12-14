import { Loading } from '@/components';
import { Suspense } from 'react';
import { useCreateWord } from '../hooks/use-create-word';
import { CreateWord } from './create-word';

/**
 * 気になるワードの追加画面の状態を組み立てて表示する（作品の取得中は Suspense の fallback を表示する）
 */
function CreateWordContent() {
    // 追加画面に表示する値と、操作のイベントハンドラ
    const props = useCreateWord();
    return <CreateWord {...props} />;
}

/**
 * 気になるワードの追加画面
 */
export function CreateWordContainer() {
    return (
        <Suspense
            fallback={<Loading fullScreen={false} className="h-auto w-full flex-1 py-16" />}
        >
            <CreateWordContent />
        </Suspense>
    );
}
