import { Loading } from '@/components';
import { Suspense } from 'react';
import { useCreateCharacter } from '../hooks/use-create-character';
import { CreateCharacter } from './create-character';

/**
 * 登場人物の追加画面の状態を組み立てて表示する（作品・性別とアイコンの候補の取得中は Suspense の fallback を表示する）
 */
function CreateCharacterContent() {
    // 追加画面に表示する値と、操作のイベントハンドラ
    const props = useCreateCharacter();
    return (
        <CreateCharacter
            {...props}
        />
    );
}

/**
 * 登場人物の追加画面
 */
export function CreateCharacterContainer() {
    return (
        <Suspense
            fallback={<Loading fullScreen={false} className="h-auto w-full flex-1 py-16" />}
        >
            <CreateCharacterContent />
        </Suspense>
    );
}
