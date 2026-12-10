import { useParams } from 'react-router-dom';
import { useWork } from '../api/get-work';

/**
 * 作品詳細の概要タブの状態をまとめる
 * @returns 概要タブに表示する値
 */
export function useWorkOverview() {

    const { workId } = useParams();
    if (!workId) {
        throw new Error('workId が指定されていません');
    }

    // 作品詳細（共通レイアウトと同じクエリのため、取得済みの値を使う）
    const work = useWork(workId).data.data;

    return {
        memo: work.memo ?? ``,
    };
}
