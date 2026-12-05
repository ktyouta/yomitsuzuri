import type { BookListQueryType } from './get-books';

// 書籍の一覧取得用のキー（前方一致で一覧をまとめて無効化できるよう、入れ子にせず平らに並べる）
export const bookKeys = {
    lists: () => ['book', 'list'] as const,
    list: (query: BookListQueryType) => ['book', 'list', query] as const,
};

// タグの一覧取得用のキー
export const tagKeys = {
    lists: () => ['tag', 'list'] as const,
};
