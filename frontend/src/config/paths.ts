/**
 * アプリ内のパスかどうかを判定する
 * 「//example.com」やタブ文字を含む値は、ブラウザが外部サイトの URL として解釈するため、URL として解釈した結果で判定する
 * @param path 判定対象のパス
 * @returns アプリ内のパスの場合は true
 */
function isInternalPath(path: string): boolean {
    if (!path.startsWith('/')) {
        return false;
    }
    try {
        const url = new URL(path, window.location.origin);
        return url.origin === window.location.origin && !url.pathname.startsWith('//');
    } catch {
        return false;
    }
}

export const paths = {
    home: {
        path: '/',
        getHref: () => paths.home.path,
    },
    book: {
        path: '/books',
        getHref: () => paths.book.path,
    },
    bookCreate: {
        path: '/book-create',
        getHref: () => paths.bookCreate.path,
    },
    bookDetail: {
        path: '/books/:bookId',
        getHref: (bookId: string) => `/books/${encodeURIComponent(bookId)}`,
    },
    workCreate: {
        path: '/books/:bookId/work-create',
        getHref: (bookId: string) => `/books/${encodeURIComponent(bookId)}/work-create`,
    },
    workDetail: {
        path: '/works/:workId',
        getHref: (workId: string) => `/works/${encodeURIComponent(workId)}`,
    },
    workCharacters: {
        path: '/works/:workId/characters',
        getHref: (workId: string) => `/works/${encodeURIComponent(workId)}/characters`,
    },
    workRelations: {
        path: '/works/:workId/relations',
        getHref: (workId: string) => `/works/${encodeURIComponent(workId)}/relations`,
    },
    relationGraph: {
        path: '/works/:workId/relation-graph',
        getHref: (workId: string) => `/works/${encodeURIComponent(workId)}/relation-graph`,
    },
    workEvents: {
        path: '/works/:workId/events',
        getHref: (workId: string) => `/works/${encodeURIComponent(workId)}/events`,
    },
    workWords: {
        path: '/works/:workId/words',
        getHref: (workId: string) => `/works/${encodeURIComponent(workId)}/words`,
    },
    characterCreate: {
        path: '/works/:workId/character-create',
        getHref: (workId: string) => `/works/${encodeURIComponent(workId)}/character-create`,
    },
    characterDetail: {
        path: '/characters/:characterId',
        getHref: (characterId: string) => `/characters/${encodeURIComponent(characterId)}`,
    },
    eventCreate: {
        path: '/works/:workId/event-create',
        getHref: (workId: string) => `/works/${encodeURIComponent(workId)}/event-create`,
    },
    eventDetail: {
        path: '/events/:eventId',
        getHref: (eventId: string) => `/events/${encodeURIComponent(eventId)}`,
    },
    wordCreate: {
        path: '/works/:workId/word-create',
        getHref: (workId: string) => `/works/${encodeURIComponent(workId)}/word-create`,
    },
    wordDetail: {
        path: '/words/:wordId',
        getHref: (wordId: string) => `/words/${encodeURIComponent(wordId)}`,
    },
    trash: {
        path: '/trash',
        getHref: () => paths.trash.path,
    },
    trashDetail: {
        path: '/trash/:bookId',
        getHref: (bookId: string) => `/trash/${encodeURIComponent(bookId)}`,
    },
    login: {
        path: '/login',
        getHref: (redirectTo?: string) => `${paths.login.path}${redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ``}`,
        // ログイン後の移動先（外部サイトへ移動させないため、アプリ内のパス以外はホームにする）
        getRedirectTo: (searchParams: URLSearchParams): string => {
            const redirectTo = searchParams.get('redirectTo');
            return redirectTo && isInternalPath(redirectTo) ? redirectTo : paths.home.path;
        },
    },
    signup: {
        path: '/signup',
        getHref: (redirectTo?: string) => `${paths.signup.path}${redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ``}`,
    },
    updateUser: {
        path: '/update-user',
        getHref: (redirectTo?: string) => `${paths.updateUser.path}${redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ``}`,
    },
    updatePassword: {
        path: '/update-password',
        getHref: (redirectTo?: string) => `${paths.updatePassword.path}${redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ``}`,
    }
} as const;