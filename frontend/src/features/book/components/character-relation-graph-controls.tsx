import { Button } from '@/components';
import { HiOutlineArrowsPointingOut, HiOutlineMinus, HiOutlinePlus } from 'react-icons/hi2';

type PropsType = {
    onZoomIn: () => void;
    onZoomOut: () => void;
    onFitView: () => void;
};

// 図の操作のボタンの大きさ（図の隅に置くため、画面のボタンより小さい正方形にする）
const CONTROL_BUTTON_CLASS = "size-10 px-0 shadow-[0_1px_2px_rgba(0,0,0,0.08)]";
// ボタンの中のアイコンの大きさ
const CONTROL_ICON_CLASS = "size-5";

/**
 * 相関図の拡大・縮小・全体表示のボタン
 */
export function CharacterRelationGraphControls(props: PropsType) {

    return (
        <div className="flex flex-col gap-2">
            <Button variant="secondary" onClick={props.onZoomIn} className={CONTROL_BUTTON_CLASS} aria-label="拡大">
                <HiOutlinePlus strokeWidth={2} className={CONTROL_ICON_CLASS} aria-hidden="true" />
            </Button>
            <Button variant="secondary" onClick={props.onZoomOut} className={CONTROL_BUTTON_CLASS} aria-label="縮小">
                <HiOutlineMinus strokeWidth={2} className={CONTROL_ICON_CLASS} aria-hidden="true" />
            </Button>
            <Button variant="secondary" onClick={props.onFitView} className={CONTROL_BUTTON_CLASS} aria-label="全体を表示">
                <HiOutlineArrowsPointingOut strokeWidth={2} className={CONTROL_ICON_CLASS} aria-hidden="true" />
            </Button>
        </div>
    );
}
