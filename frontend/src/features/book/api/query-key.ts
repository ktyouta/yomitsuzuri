import type { BookListQueryType } from './get-books';

// 書籍の一覧・詳細取得用のキー（前方一致で一覧をまとめて無効化できるよう、入れ子にせず平らに並べる）
export const bookKeys = {
    lists: () => ['book', 'list'] as const,
    list: (query: BookListQueryType) => ['book', 'list', query] as const,
    detail: (bookId: string) => ['book', 'detail', bookId] as const,
};

// 作品詳細の取得用のキー
export const workKeys = {
    detail: (workId: string) => ['work', 'detail', workId] as const,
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

// 性別の一覧取得用のキー
export const genderKeys = {
    all: ['genders'] as const,
};

// 削除されていない書籍のタグの一覧取得用のキー
export const bookTagKeys = {
    lists: () => ['book-tag', 'list'] as const,
};
