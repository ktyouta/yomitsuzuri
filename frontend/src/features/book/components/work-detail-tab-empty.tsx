import { type IconType } from 'react-icons';

type PropsType = {
    icon: IconType;
    message: string;
};

/**
 * 作品詳細のタブの一覧が空であることの表示
 * 見出し・タブの下に置く一部分のため、書籍一覧の空の表示より小さくし、アイコンは見出しの作品アイコンより大きくしない
 */
export function WorkDetailTabEmpty(props: PropsType) {
    const Icon = props.icon;

    return (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
            <Icon className="size-8 text-accent sm:size-12" aria-hidden="true" />
            <p className="text-sm sm:text-base font-bold text-ink">
                {props.message}
            </p>
        </div>
    );
}
