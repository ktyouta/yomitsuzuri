// 起動時のログイン状態の復元（リフレッシュ）用のキー
export const refreshKeys = {
    all: ['refresh'] as const,
};

// アイコン一覧取得用のキー
export const iconKeys = {
    all: ['icons'] as const,
};

// ユーザーのすべてのタグの一覧取得用のキー
export const tagKeys = {
    all: ['tags'] as const,
};

// 読書状況一覧取得用のキー
export const readingStatusKeys = {
    all: ['reading-statuses'] as const,
};

// 書籍の一覧・詳細取得用のキー（書籍の登録・削除・復元で、複数の機能から無効化するため共通に置く。前方一致で一覧をまとめて無効化できるよう、入れ子にせず平らに並べる）
export const bookKeys = {
    lists: () => ['book', 'list'] as const,
    detail: (bookId: string) => ['book', 'detail', bookId] as const,
};

// 削除されていない書籍のタグの一覧取得用のキー
export const bookTagKeys = {
    lists: () => ['book-tag', 'list'] as const,
};

// ゴミ箱の書籍（削除済みの書籍）の一覧・詳細取得用のキー（書籍の削除・復元・完全削除で、複数の機能から無効化するため共通に置く）
export const deletedBookKeys = {
    lists: () => ['deleted-book', 'list'] as const,
    detail: (bookId: string) => ['deleted-book', 'detail', bookId] as const,
};

// ゴミ箱の書籍のタグの一覧取得用のキー
export const deletedBookTagKeys = {
    lists: () => ['deleted-book-tag', 'list'] as const,
};
