import { Select, Textbox } from '@/components';
import { MONTH_LIST } from '@/constants/date-options';
import { type UseFormRegister } from 'react-hook-form';
import { type UpdateBookFormType } from '../types/update-book-request-type';

type SelectOptionType = {
    label: string;
    value: string;
};

type PropsType = {
    register: UseFormRegister<UpdateBookFormType>;
    /** 日の選択肢（選んだ年・月にある日だけ） */
    dayOptions: SelectOptionType[];
};

// 未選択に戻すための空の選択肢（月・日は空でもよいため）
const EMPTY_OPTION: SelectOptionType = { label: '―', value: '' };
// 月・日の選択欄の見た目
const SELECT_CLASS = "h-11 w-[4.5rem] rounded-lg border sm:border-2 border-accent/40 bg-surface text-base text-ink shadow-sm focus:border-accent focus:ring-0 px-2 sm:h-[52px] sm:w-24 sm:px-3";

/**
 * 出版日の入力欄（年は入力、月・日は選択。年だけ・年月だけでもよい）
 */
export function PublishedDateField(props: PropsType) {

    const { register, dayOptions } = props;

    return (
        <div className="flex items-center gap-1.5 sm:gap-2">
            <Textbox
                className="h-11 w-[5.5rem] rounded-lg border sm:border-2 border-accent/40 bg-surface text-base text-ink shadow-sm focus:border-accent focus:ring-0 px-3 sm:h-[52px] sm:w-32"
                inputMode="numeric"
                placeholder="例: 1987"
                aria-label="出版年"
                registration={register('publishedDate.year')}
            />
            <span className="mr-2 text-ink-sub sm:mr-4">年</span>
            <Select
                className={SELECT_CLASS}
                options={[EMPTY_OPTION, ...MONTH_LIST]}
                aria-label="出版月"
                registration={register('publishedDate.month')}
            />
            <span className="mr-2 text-ink-sub sm:mr-4">月</span>
            <Select
                className={SELECT_CLASS}
                options={[EMPTY_OPTION, ...dayOptions]}
                aria-label="出版日"
                registration={register('publishedDate.day')}
            />
            <span className="text-ink-sub">日</span>
        </div>
    );
}
