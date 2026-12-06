import { Select, Textbox } from '@/components';
import { MONTH_LIST } from '@/constants/date-options';
import { type UseFormRegister } from 'react-hook-form';
import { cn } from '@/utils/cn';
import { BOXED_INPUT_CLASS } from '../constants/form-style';
import { type CreateBookFormType } from '../types/create-book-request-type';

type SelectOptionType = {
    label: string;
    value: string;
};

type PropsType = {
    register: UseFormRegister<CreateBookFormType>;
    /** 日の選択肢（選んだ年・月にある日だけ） */
    dayOptions: SelectOptionType[];
};

// 未選択に戻すための空の選択肢（月・日は空でもよいため）
const EMPTY_OPTION: SelectOptionType = { label: '―', value: '' };
// 月・日の選択欄の見た目
const SELECT_CLASS = cn(BOXED_INPUT_CLASS, "h-11 w-[4.5rem] px-2");

/**
 * 出版日の入力欄（年は入力、月・日は選択。年だけ・年月だけでもよい）
 */
export function PublishedDateField(props: PropsType) {

    const { register, dayOptions } = props;

    return (
        <div className="flex items-center gap-1.5">
            <Textbox
                className={cn(BOXED_INPUT_CLASS, "h-11 w-[5.5rem] px-3")}
                inputMode="numeric"
                placeholder="例: 1987"
                aria-label="出版年"
                registration={register('publishedDate.year')}
            />
            <span className="text-ink-sub">年</span>
            <Select
                className={SELECT_CLASS}
                options={[EMPTY_OPTION, ...MONTH_LIST]}
                aria-label="出版月"
                registration={register('publishedDate.month')}
            />
            <span className="text-ink-sub">月</span>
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
