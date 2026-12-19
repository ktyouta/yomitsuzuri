import { NotFound } from '@/components';
import { paths } from '@/config/paths';
import { BookDetailContainer } from '@/features/book/components/book-detail-container';
import { BookListContainer } from '@/features/book/components/book-list-container';
import { CharacterDetailContainer } from '@/features/book/components/character-detail-container';
import { CharacterRelationGraphContainer } from '@/features/book/components/character-relation-graph-container';
import { CreateCharacterContainer } from '@/features/book/components/create-character-container';
import { CreateEventContainer } from '@/features/book/components/create-event-container';
import { CreateWordContainer } from '@/features/book/components/create-word-container';
import { CreateWorkContainer } from '@/features/book/components/create-work-container';
import { EventDetailContainer } from '@/features/book/components/event-detail-container';
import { WordDetailContainer } from '@/features/book/components/word-detail-container';
import { WorkCharactersContainer } from '@/features/book/components/work-characters-container';
import { WorkEventsContainer } from '@/features/book/components/work-events-container';
import { WorkRelationsContainer } from '@/features/book/components/work-relations-container';
import { WorkDetailLayoutContainer } from '@/features/book/components/work-detail-layout-container';
import { WorkOverviewContainer } from '@/features/book/components/work-overview-container';
import { WorkWordsContainer } from '@/features/book/components/work-words-container';
import { CreateBookContainer } from '@/features/create-book/components/create-book-container';
import { LoginContainer } from '@/features/login/components/login-container';
import { SignupContainer } from '@/features/signup/components/signup-container';
import { TrashDetailContainer } from '@/features/trash/components/trash-detail-container';
import { TrashListContainer } from '@/features/trash/components/trash-list-container';
import { UpdatePasswordContainer } from '@/features/updatepassword/components/update-password-container';
import { UpdateUserContainer } from '@/features/updateuser/components/update-user-container';
import { useEffect, useEffectEvent } from 'react';
import { Navigate, useLocation, useNavigationType, useRoutes } from 'react-router-dom';
import { DashboardContainer } from './dashboard-container';
import { GuestRoute } from './guest-route';
import { ProtectedRoute } from './protected-route';


const routerList = [
    {
        path: paths.home.path,
        element: (
            <Navigate to={paths.book.path} replace />
        )
    },
    {
        element: <GuestRoute />,
        children: [
            {
                path: paths.login.path,
                element: (
                    <LoginContainer />
                )
            },
            {
                path: paths.signup.path,
                element: (
                    <SignupContainer />
                )
            }
        ]
    },
    {
        element: <ProtectedRoute />,
        children: [
            {
                element: <DashboardContainer />,
                children: [
                    {
                        path: paths.book.path,
                        element: (
                            <BookListContainer />
                        )
                    },
                    {
                        path: paths.bookDetail.path,
                        element: (
                            <BookDetailContainer />
                        )
                    },
                    {
                        path: paths.bookCreate.path,
                        element: (
                            <CreateBookContainer />
                        )
                    },
                    {
                        path: paths.trash.path,
                        element: (
                            <TrashListContainer />
                        )
                    },
                    {
                        path: paths.trashDetail.path,
                        element: (
                            <TrashDetailContainer />
                        )
                    },
                    {
                        path: paths.workCreate.path,
                        element: (
                            <CreateWorkContainer />
                        )
                    },
                    {
                        // 作品詳細（共通レイアウトの中に、選択中のタブの内容を表示する）
                        path: paths.workDetail.path,
                        element: (
                            <WorkDetailLayoutContainer />
                        ),
                        children: [
                            {
                                index: true,
                                element: (
                                    <WorkOverviewContainer />
                                )
                            },
                            {
                                path: paths.workCharacters.path,
                                element: (
                                    <WorkCharactersContainer />
                                )
                            },
                            {
                                path: paths.workRelations.path,
                                element: (
                                    <WorkRelationsContainer />
                                )
                            },
                            {
                                path: paths.workEvents.path,
                                element: (
                                    <WorkEventsContainer />
                                )
                            },
                            {
                                path: paths.workWords.path,
                                element: (
                                    <WorkWordsContainer />
                                )
                            },
                        ]
                    },
                    {
                        // 人物の追加（タブを出さないため、作品詳細の共通レイアウトの外に置く）
                        path: paths.characterCreate.path,
                        element: (
                            <CreateCharacterContainer />
                        )
                    },
                    {
                        // 人物詳細（タブの外の別ページ。戻ると人物タブに戻る）
                        path: paths.characterDetail.path,
                        element: (
                            <CharacterDetailContainer />
                        )
                    },
                    {
                        // 人物相関図（図を広く表示するため、作品詳細の共通レイアウトの外に置く。戻ると関係タブに戻る）
                        path: paths.relationGraph.path,
                        element: (
                            <CharacterRelationGraphContainer />
                        )
                    },
                    {
                        // 出来事の追加（タブを出さないため、作品詳細の共通レイアウトの外に置く）
                        path: paths.eventCreate.path,
                        element: (
                            <CreateEventContainer />
                        )
                    },
                    {
                        // 出来事詳細（タブの外の別ページ。戻ると出来事タブに戻る）
                        path: paths.eventDetail.path,
                        element: (
                            <EventDetailContainer />
                        )
                    },
                    {
                        // ワードの追加（タブを出さないため、作品詳細の共通レイアウトの外に置く）
                        path: paths.wordCreate.path,
                        element: (
                            <CreateWordContainer />
                        )
                    },
                    {
                        // ワード詳細（タブの外の別ページ。戻るとワードタブに戻る）
                        path: paths.wordDetail.path,
                        element: (
                            <WordDetailContainer />
                        )
                    },
                ]
            },
            {
                path: paths.updateUser.path,
                element: (
                    <UpdateUserContainer />
                )
            },
            {
                path: paths.updatePassword.path,
                element: (
                    <UpdatePasswordContainer />
                )
            },
        ]
    },
    {
        path: `*`,
        element: <NotFound />
    }
];

export const AppRouter = () => {
    const router = useRoutes(routerList);
    const { pathname } = useLocation();
    const navigationType = useNavigationType();

    // ページ遷移時に先頭へスクロールする（ブラウザの戻る・進むではスクロール位置を保つ）
    const scrollToTopOnNavigate = useEffectEvent(() => {
        if (navigationType !== "POP") {
            window.scrollTo(0, 0);
        }
    });

    // ページ遷移（pathname の変化）時だけ実行する
    useEffect(() => {
        scrollToTopOnNavigate();
    }, [pathname]);

    return router;
};
