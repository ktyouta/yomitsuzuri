import { paths } from '@/config/paths';
import { cn } from '@/utils/cn';
import { type IconType } from 'react-icons';
import { HiOutlineBookmark, HiOutlineClock, HiOutlineDocumentText, HiOutlineLink, HiOutlineUser } from 'react-icons/hi2';
import { NavLink } from 'react-router-dom';

type PropsType = {
    workId: string;
};

type TabType = {
    label: string;
    icon: IconType;
    href: string;
    // 子のパス（人物など）を開いているときに選択中にしないため、パスが完全に一致するときだけ選択中にする
    end: boolean;
};

/**
 * 作品詳細のタブ（640px 未満はアイコンの下にラベルを置き、等幅に並べる）
 */
export function WorkDetailTabs(props: PropsType) {

    const tabs: TabType[] = [
        { label: '概要', icon: HiOutlineDocumentText, href: paths.workDetail.getHref(props.workId), end: true },
        { label: '人物', icon: HiOutlineUser, href: paths.workCharacters.getHref(props.workId), end: false },
        { label: '関係', icon: HiOutlineLink, href: paths.workRelations.getHref(props.workId), end: false },
        { label: '出来事', icon: HiOutlineClock, href: paths.workEvents.getHref(props.workId), end: false },
        { label: 'ワード', icon: HiOutlineBookmark, href: paths.workWords.getHref(props.workId), end: false },
    ];

    return (
        <nav aria-label="作品の情報の切り替え" className="flex border-b border-line">
            {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                    <NavLink
                        key={tab.href}
                        to={tab.href}
                        end={tab.end}
                        // タブの切り替えを履歴に積まない（「書籍に戻る」で書籍詳細へ戻れるようにするため）
                        replace
                        className={({ isActive }) => cn(
                            "-mb-px flex min-w-0 flex-1 flex-col items-center gap-1 border-b-2 px-1 py-2 text-xs sm:flex-none sm:flex-row sm:gap-1.5 sm:px-4 sm:py-3 sm:text-lg md:px-6",
                            isActive
                                ? "border-accent font-semibold text-accent"
                                : "border-transparent text-ink-sub hover:text-ink",
                        )}
                    >
                        <Icon className="size-5 shrink-0" aria-hidden="true" />
                        <span className="whitespace-nowrap">{tab.label}</span>
                    </NavLink>
                );
            })}
        </nav>
    );
}
