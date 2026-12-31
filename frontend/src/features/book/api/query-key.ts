import { bookKeys as sharedBookKeys } from '@/app/api/query-key';
import type { BookListQueryType } from './get-books';
import type { ContentCopySourceListQueryType } from './get-content-copy-sources';

// 書籍の一覧・詳細取得用のキー（検索条件ごとの一覧のキーは、書籍一覧 API の型を使うため、この機能の中に置く）
export const bookKeys = {
    ...sharedBookKeys,
    list: (query: BookListQueryType) => [...sharedBookKeys.lists(), query] as const,
};

// 作品詳細の取得用のキー
export const workKeys = {
    detail: (workId: string) => ['work', 'detail', workId] as const,
};

// 作品の内容コピーで、コピー元に選べる作品の一覧取得用のキー（lists は、検索条件に関わらずまとめて取り直すときに使う）
export const contentCopySourceKeys = {
    lists: (workId: string) => ['content-copy-source', 'list', workId] as const,
    list: (workId: string, query: ContentCopySourceListQueryType) => [...contentCopySourceKeys.lists(workId), query] as const,
};

// 作品の登場人物の一覧・登場人物詳細の取得用のキー
export const characterKeys = {
    list: (workId: string) => ['character', 'list', workId] as const,
    detail: (characterId: string) => ['character', 'detail', characterId] as const,
};

// 作品の登場人物関係の一覧取得用のキー
export const characterRelationKeys = {
    list: (workId: string) => ['character-relation', 'list', workId] as const,
};

// 作品の人物相関図の取得用のキー
export const characterRelationGraphKeys = {
    detail: (workId: string) => ['character-relation-graph', 'detail', workId] as const,
};

// 作品の出来事の一覧・出来事詳細の取得用のキー
export const eventKeys = {
    list: (workId: string) => ['event', 'list', workId] as const,
    detail: (eventId: string) => ['event', 'detail', eventId] as const,
};

// 作品の気になるワードの一覧・気になるワード詳細の取得用のキー
export const wordKeys = {
    list: (workId: string) => ['word', 'list', workId] as const,
    detail: (wordId: string) => ['word', 'detail', wordId] as const,
};

// 人物アイコンの一覧取得用のキー
export const characterIconKeys = {
    all: ['character-icons'] as const,
};

// 性別の一覧取得用のキー
export const genderKeys = {
    all: ['genders'] as const,
};
