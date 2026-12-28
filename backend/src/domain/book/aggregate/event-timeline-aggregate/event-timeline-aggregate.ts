import { err, ok, type Result } from "neverthrow";
import { EventEntity } from "../../entity";
import { EventSortOrder, type EventContent, type EventId, type EventOccurredTiming, type WorkId } from "../../value-object";

type AddEventTimelineParamType = {
    occurredTiming: EventOccurredTiming;
    content: EventContent;
};

type UpdateEventTimelineSortParamType = {
    id: EventId;
    sortOrder: EventSortOrder;
};

/**
 * 時系列順の更新の失敗
 */
export type EventTimelineUpdateError = { type: "EVENT_MISMATCH" }
    | { type: "DUPLICATE_SORT_ORDER"; };

/**
 * 出来事の復元の失敗
 * - EVENT_NOT_FOUND: 復元対象の出来事が並びに存在しない、または削除されていない
 */
export type EventTimelineRestoreError = { type: "EVENT_NOT_FOUND" };

type EventTimelineReconstructParamType = {
    workId: WorkId;
    events: EventEntity[];
};

type EventTimelineCopyParamType = {
    sourceWorkId: WorkId;
    events: EventEntity[];
};

type EventTimelineCopyResultType = {
    copied: EventEntity[];
    shifted: EventEntity[];
};

type EventTimelineSnapshotType = {
    id: string;
    workId: string;
    occurredTiming: string | null;
    content: string;
    sortOrder: number | null;
    deleteFlg: boolean;
}

/**
 * 作品内の出来事の並び（時系列順）
 *
 * 不変条件:
 * - 保持する出来事はすべて自身の作品に属すること
 * - 削除されていない出来事はすべて時系列順を持つこと
 *
 * 削除済みの出来事も保持する（復元時に別の読み込み方を用意しなくて済むため。書籍の集約が削除済みの作品を保持するのと同じ。docs/delete-restore/plan.md の P5）。
 * 削除済みの出来事は、並び替え・時系列順の採番の対象にしない。
 */
export class EventTimelineAggregate {

    /**
     * @throws 別の作品の出来事・時系列順を持たない削除されていない出来事が含まれる場合（不変条件違反）
     */
    private constructor(
        private readonly _workId: WorkId,
        private _events: EventEntity[],
    ) {
        const otherWorkEvent = _events.find((event) => event.workId.value !== _workId.value);
        if (otherWorkEvent) {
            throw new Error(`別の作品の出来事が含まれています。workId:${_workId.value} eventId:${otherWorkEvent.id.value}`);
        }

        _events.forEach((event) => EventTimelineAggregate.assertSortOrder(event));
    }

    /**
     * 削除されていない出来事が時系列順を持つことを確認する
     * @param event 出来事
     * @throws 削除されていない出来事が時系列順を持たない場合（不変条件違反）
     */
    private static assertSortOrder(event: EventEntity): void {
        if (!event.deleteFlg && event.sortOrder.value === null) {
            throw new Error(`時系列順を持たない出来事が含まれています。eventId:${event.id.value}`);
        }
    }

    /**
     * 永続化済みの値から出来事の並びを復元する
     *
     * 事前条件（満たさない場合は throw）:
     * - 出来事がすべて引数の作品に属すること
     * - 削除されていない出来事がすべて時系列順を持つこと
     * @param params 作品と、作品に属する出来事（削除済みを含む）
     * @returns 渡した値をそのまま保持する出来事の並び
     * @throws 事前条件を満たさない場合（取得処理の不具合）
     */
    static reconstruct(params: EventTimelineReconstructParamType): EventTimelineAggregate {
        return new EventTimelineAggregate(
            params.workId,
            params.events,
        );
    }

    /**
     * 出来事の時系列順を置き換える
     *
     * 引数の指定の誤り（自身は変更せずに err で返す）:
     * - 引数の出来事が保持する削除されていない出来事と過不足なく一致しない場合（欠けている・既存にない ID が含まれる・ID が重複する・削除済みの出来事の ID が含まれる）は EVENT_MISMATCH
     * - 引数の時系列順が重複する場合は DUPLICATE_SORT_ORDER
     *
     * 事後条件:
     * - 削除されていない各出来事の時系列順を、引数で同じ ID に指定した値に置き換える（引数の配列の順番は問わない）
     * - 時系列順以外の値・削除済みの出来事・保持する出来事の順番は変更しない
     * @param params 保持する削除されていないすべての出来事の ID と、置き換え後の時系列順
     * @returns 成功時は undefined、引数の指定の誤り時はその内容を持つ Result
     * @throws 時系列順を持たない値（null）を指定した場合（呼び出し側の不具合。自身は変更しない）
     */
    update(params: UpdateEventTimelineSortParamType[]): Result<undefined, EventTimelineUpdateError> {
        const updateEventMap = new Map(params.map((param) => [param.id.value, param]));
        const existsEvents = this._events.filter((event) => !event.deleteFlg);
        if (existsEvents.some((event => !updateEventMap.has(event.id.value)))) {
            return err({ type: "EVENT_MISMATCH" });
        }

        if (existsEvents.length !== params.length) {
            return err({ type: "EVENT_MISMATCH" });
        }

        // ソート順重複
        if (params.length !== new Set(params.map((param) => param.sortOrder.value)).size) {
            return err({ type: "DUPLICATE_SORT_ORDER" });
        }

        this._events = this._events.map((event) => {
            if (event.deleteFlg) {
                return event;
            }

            const eventId = event.id.value;
            const targetEvent = updateEventMap.get(eventId);
            if (!targetEvent) {
                throw new Error(`照合済みの出来事が見つかりません。(ID: ${eventId})`);
            }

            const updatedEvent = EventEntity.reconstruct({
                id: event.id,
                workId: event.workId,
                content: event.content,
                occurredTiming: event.occurredTiming,
                sortOrder: targetEvent.sortOrder,
                deleteFlg: event.deleteFlg,
            });
            // 時系列順を持たない値で置き換えると不変条件を満たさなくなるため、置き換え後に確認する（代入前に throw するため自身は変更されない）
            EventTimelineAggregate.assertSortOrder(updatedEvent);

            return updatedEvent;
        });

        return ok(undefined);
    }

    /**
     * 出来事を末尾に追加する
     *
     * 事後条件:
     * - 自身の作品に属する、削除されていない出来事を1件追加する
     * - 追加した出来事の時系列順は、削除されていない既存の出来事の最大値+1とする（なければ先頭）
     * - 既存の出来事は変更しない
     * @param params 追加する出来事の情報
     * @returns 追加した出来事
     */
    add(params: AddEventTimelineParamType): EventEntity {
        const event = EventEntity.create({
            workId: this._workId,
            occurredTiming: params.occurredTiming,
            content: params.content,
            sortOrder: this.nextSortOrder(),
        });

        this._events = [...this._events, event];

        return event;
    }

    /**
     * 削除済みの出来事を末尾に復元する
     *
     * 引数の指定の誤り（自身は変更せずに err で返す）:
     * - 指定した ID の出来事が並びに存在しない、または削除されていない場合は EVENT_NOT_FOUND
     *
     * 事後条件:
     * - 指定した出来事の削除済みを解除し、時系列順を削除されていない既存の出来事の最大値+1とする（なければ先頭。docs/delete-restore/plan.md の U13）
     * - 他の出来事と、保持する出来事の順番は変更しない
     * @param eventId 復元する出来事の ID
     * @returns 成功時は復元した出来事、指定の誤り時はその内容を持つ Result
     */
    restore(eventId: EventId): Result<EventEntity, EventTimelineRestoreError> {
        const targetEvent = this._events.find((event) => event.id.value === eventId.value && event.deleteFlg);
        if (!targetEvent) {
            return err({ type: "EVENT_NOT_FOUND" });
        }

        targetEvent.restore(this.nextSortOrder());

        return ok(targetEvent);
    }

    /**
     * 作品の復元に連鎖して、削除済みの出来事をすべて復元する（docs/delete-restore/plan.md の U10）
     *
     * 事前条件（満たさない場合は throw）:
     * - 保持する出来事がすべて削除済みであること（作品が削除済みのとき、配下はすべて削除済みのため。U14）
     *
     * 事後条件（docs/delete-restore/plan.md の U13）:
     * - すべての出来事の削除済みを解除する
     * - 時系列順を持つ出来事（作品ごと削除したもの）は、時系列順を変更しない
     * - 時系列順を持たない出来事（個別に削除していたもの）は、ID 順（作成順）に、時系列順の最大値+1（なければ先頭）から順に採番する
     * - ID・作品・発生タイミング・内容と、保持する出来事の順番は変更しない
     * @returns 復元したすべての出来事
     * @throws 事前条件を満たさない場合（自身は変更しない）
     */
    restoreAll(): EventEntity[] {
        const notDeletedEvent = this._events.find((event) => !event.deleteFlg);
        if (notDeletedEvent) {
            throw new Error(`削除されていない出来事が含まれています。eventId:${notDeletedEvent.id.value}`);
        }

        // 全件が削除済みのため、削除済みを含めた最大値の次から採番する
        const maxSortOrder = this._events.reduce((max, event) => Math.max(max, event.sortOrder.value ?? EventSortOrder.FIRST - 1), EventSortOrder.FIRST - 1);
        let nextSortOrder = EventSortOrder.of(maxSortOrder + 1);

        // 時系列順を持つ出来事（作品ごと削除したもの）は、そのままの時系列順で戻す
        this._events
            .filter((event) => event.sortOrder.value !== null)
            .forEach((event) => event.restore(event.sortOrder));

        // 時系列順を持たない出来事（個別に削除していたもの）は、ID 順（作成順）で末尾に付ける
        this._events
            .filter((event) => event.sortOrder.value === null)
            .sort((a, b) => EventTimelineAggregate.compareId(a, b))
            .forEach((event) => {
                event.restore(nextSortOrder);
                nextSortOrder = EventSortOrder.of((nextSortOrder.value ?? EventSortOrder.FIRST) + 1);
            });

        return [...this._events];
    }

    /**
     * 出来事を ID の昇順（ULID のため作成順）に並べるための比較
     * @param a 比較する出来事
     * @param b 比較する出来事
     * @returns a が先なら負、b が先なら正、同じ ID なら 0
     */
    private static compareId(a: EventEntity, b: EventEntity): number {
        if (a.id.value === b.id.value) {
            return 0;
        }

        return a.id.value < b.id.value ? -1 : 1;
    }

    /**
     * 末尾に置く出来事の時系列順を採番する
     * @returns 削除されていない出来事の時系列順の最大値+1（なければ先頭）
     */
    private nextSortOrder(): EventSortOrder {
        const maxSortOrder = this._events
            .filter((event) => !event.deleteFlg)
            .reduce((max, event) => Math.max(max, event.sortOrder.value ?? EventSortOrder.FIRST - 1), EventSortOrder.FIRST - 1);

        return EventSortOrder.of(maxSortOrder + 1);
    }

    /**
     * 別の作品の出来事をコピーして先頭に追加する
     *
     * 事前条件（満たさない場合は throw。自身は変更しない）:
     * - コピー元の作品が自身の作品ではないこと
     * - コピー元の出来事がすべてコピー元の作品に属すること
     * - コピー元の出来事がすべて削除されていないこと
     * - コピー元の出来事がすべて時系列順を持つこと
     *
     * 事後条件:
     * - コピー元の出来事を、自身の作品に属する削除されていない出来事として、新しい ID を採番して引数の順に先頭へ追加する
     * - 追加した出来事の発生タイミング・内容・時系列順はコピー元と同じ値とする
     * - 削除されていない既存の出来事の時系列順に、コピー元の時系列順の最大値を足す（コピー元の出来事がなければ変更しない）
     * - 既存の出来事の時系列順以外の値・削除済みの既存の出来事・既存の出来事どうしの保持する順番は変更しない
     * @param params コピー元の作品と、コピーする出来事
     * @returns コピーの結果
     * - copied: 追加した出来事（引数の順）
     * - shifted: 時系列順をずらした、削除されていない既存の出来事（保持する順。コピー元の出来事がなければ空）
     * @throws 事前条件を満たさない場合（呼び出し側の不具合）
     */
    copy(params: EventTimelineCopyParamType): EventTimelineCopyResultType {
        const { sourceWorkId, events } = params;
        if (this._workId.value === sourceWorkId.value) {
            throw new Error(`同一の作品から出来事をコピーすることはできません。sourceWorkId:${sourceWorkId.value}`);
        }

        const copied = events.map((event) => {
            if (sourceWorkId.value !== event.workId.value) {
                throw new Error(`コピー元の作品に属さない出来事が含まれています。sourceWorkId:${sourceWorkId.value} eventId:${event.id.value}`);
            }

            if (event.deleteFlg) {
                throw new Error(`コピー元に削除済みの出来事が含まれています。eventId:${event.id.value}`);
            }

            EventTimelineAggregate.assertSortOrder(event);
            return EventEntity.create({
                workId: this._workId,
                occurredTiming: event.occurredTiming,
                content: event.content,
                sortOrder: event.sortOrder,
            });
        });

        const offset = copied.reduce((max, e) => Math.max(max, e.sortOrder.value ?? 0), 0);
        // 既存行の順番を振りなおす
        const shifted = this._events.map((event) => {
            if (event.deleteFlg) {
                return event;
            }

            const sortOrder = event.sortOrder.value;
            if (!sortOrder) {
                return event;
            }

            const nextSortOrder = EventSortOrder.of(offset + sortOrder);
            return EventEntity.reconstruct({
                id: event.id,
                workId: event.workId,
                occurredTiming: event.occurredTiming,
                content: event.content,
                sortOrder: nextSortOrder,
                deleteFlg: event.deleteFlg,
            });
        });

        this._events = [...copied, ...shifted];
        return {
            copied,
            // コピー元の出来事がなければ、既存の出来事の時系列順は変わらない
            shifted: copied.length > 0 ? shifted.filter((event) => !event.deleteFlg) : [],
        };
    }

    /**
     * スナップショットを作成
     * @returns 保持する出来事の値（削除済みを含む）
     */
    toSnapshot(): EventTimelineSnapshotType[] {
        return this._events.map((event) => (event.toSnapshot()));
    }
}
