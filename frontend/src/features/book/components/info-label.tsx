import { type ReactNode } from 'react';
import { type IconType } from 'react-icons';

type PropsType = {
    icon: IconType;
    children: ReactNode;
};

/**
 * 情報カードの項目名（アイコン付き。書籍詳細・人物詳細・ワード詳細の情報カードで使う）
 */
export function InfoLabel(props: PropsType) {
    const Icon = props.icon;
    return (
        <dt className="flex items-center gap-1.5 text-base font-semibold text-accent sm:text-lg">
            <Icon className="size-4 shrink-0 sm:size-5" aria-hidden="true" />
            {props.children}
        </dt>
    );
}
