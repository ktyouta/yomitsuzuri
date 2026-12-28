import { describe, it, expect } from "vitest";
import { EventTimelineAggregate } from "..";
import { EventEntity } from "../../entity";
import { EventContent, EventId, EventOccurredTiming, EventSortOrder, WorkId } from "../../value-object";

const WORK_ID = "01ARZ3NDEKTSV4RRFFQ69G5FAV";
const OTHER_WORK_ID = "01ARZ3NDEKTSV4RRFFQ69G5FAW";
const EVENT_ID_1 = "01ARZ3NDEKTSV4RRFFQ69G5FAX";
const EVENT_ID_2 = "01ARZ3NDEKTSV4RRFFQ69G5FAY";
const ULID_PATTERN = /^[0-9A-HJKMNP-TV-Z]{26}$/;

function createEvent(id: string, sortOrder: number | null, deleteFlg = false, workId = WORK_ID) {
  return EventEntity.reconstruct({
    id: EventId.of(id),
    workId: WorkId.of(workId),
    occurredTiming: EventOccurredTiming.of("3日目の夜"),
    content: EventContent.of("屋敷の主人が書斎で倒れているのが見つかる"),
    sortOrder: EventSortOrder.of(sortOrder),
    deleteFlg,
  });
}

function addParam() {
  return {
    occurredTiming: EventOccurredTiming.of(null),
    content: EventContent.of("執事が鍵を隠していたことが分かる"),
  };
}

describe("EventTimelineAggregate", () => {
  describe("reconstruct", () => {
    it("渡した出来事をそのまま保持すること", () => {
      const timeline = EventTimelineAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        events: [createEvent(EVENT_ID_1, 1), createEvent(EVENT_ID_2, 2)],
      });

      expect(timeline.toSnapshot()).toEqual([
        createEvent(EVENT_ID_1, 1).toSnapshot(),
        createEvent(EVENT_ID_2, 2).toSnapshot(),
      ]);
    });

    it("別の作品の出来事が含まれる場合は throw すること", () => {
      expect(() => EventTimelineAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        events: [createEvent(EVENT_ID_1, 1), createEvent(EVENT_ID_2, 2, false, OTHER_WORK_ID)],
      })).toThrow();
    });

    it("時系列順を持たない削除されていない出来事が含まれる場合は throw すること", () => {
      expect(() => EventTimelineAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        events: [createEvent(EVENT_ID_1, 1), createEvent(EVENT_ID_2, null)],
      })).toThrow();
    });

    it("時系列順を持たない削除済みの出来事は保持すること", () => {
      const timeline = EventTimelineAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        events: [createEvent(EVENT_ID_1, 1), createEvent(EVENT_ID_2, null, true)],
      });

      expect(timeline.toSnapshot()).toEqual([
        createEvent(EVENT_ID_1, 1).toSnapshot(),
        createEvent(EVENT_ID_2, null, true).toSnapshot(),
      ]);
    });
  });

  describe("add", () => {
    it("出来事がない場合、自身の作品に属する削除されていない出来事を先頭の時系列順で追加し、追加した出来事を返すこと", () => {
      const timeline = EventTimelineAggregate.reconstruct({ workId: WorkId.of(WORK_ID), events: [] });

      const added = timeline.add(addParam());

      const expected = {
        id: expect.stringMatching(ULID_PATTERN),
        workId: WORK_ID,
        occurredTiming: null,
        content: "執事が鍵を隠していたことが分かる",
        sortOrder: EventSortOrder.FIRST,
        deleteFlg: false,
      };
      expect(timeline.toSnapshot()).toEqual([expected]);
      expect(added.toSnapshot()).toEqual(timeline.toSnapshot()[0]);
    });

    it("既存の出来事がある場合、時系列順の最大値+1で末尾に追加し、既存の出来事は変更しないこと", () => {
      const timeline = EventTimelineAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        events: [createEvent(EVENT_ID_1, 3), createEvent(EVENT_ID_2, 1)],
      });
      const before = timeline.toSnapshot();

      const added = timeline.add(addParam());

      const after = timeline.toSnapshot();
      expect(after.slice(0, 2)).toEqual(before);
      expect(added.sortOrder.value).toBe(4);
      expect(after[2]).toEqual(added.toSnapshot());
    });

    it("削除済みの出来事は時系列順の最大値の対象にしないこと", () => {
      const timeline = EventTimelineAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        events: [createEvent(EVENT_ID_1, 1), createEvent(EVENT_ID_2, 5, true)],
      });

      const added = timeline.add(addParam());

      expect(added.sortOrder.value).toBe(2);
    });

    it("削除済みの出来事だけの場合、先頭の時系列順で追加すること", () => {
      const timeline = EventTimelineAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        events: [createEvent(EVENT_ID_1, null, true)],
      });

      const added = timeline.add(addParam());

      expect(added.sortOrder.value).toBe(EventSortOrder.FIRST);
    });
  });

  describe("update", () => {
    const EVENT_ID_3 = "01ARZ3NDEKTSV4RRFFQ69G5FAZ";

    /** 出来事1（時系列順1）・出来事2（時系列順2）を持つ出来事の並び */
    function createTimeline() {
      return EventTimelineAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        events: [createEvent(EVENT_ID_1, 1), createEvent(EVENT_ID_2, 2)],
      });
    }

    function sortParam(id: string, sortOrder: number | null) {
      return { id: EventId.of(id), sortOrder: EventSortOrder.of(sortOrder) };
    }

    it("各出来事の時系列順を同じ ID に指定した値に置き換え、時系列順以外の値と出来事の順番は変更しないこと（引数の配列の順番は問わない）", () => {
      const timeline = createTimeline();

      const result = timeline.update([sortParam(EVENT_ID_2, 1), sortParam(EVENT_ID_1, 2)]);

      expect(result.isOk()).toBe(true);
      expect(timeline.toSnapshot()).toEqual([
        createEvent(EVENT_ID_1, 2).toSnapshot(),
        createEvent(EVENT_ID_2, 1).toSnapshot(),
      ]);
    });

    it.each([
      ["既存の出来事が欠けている", [sortParam(EVENT_ID_1, 1)]],
      ["既存にない ID が含まれる", [sortParam(EVENT_ID_1, 1), sortParam(EVENT_ID_2, 2), sortParam(EVENT_ID_3, 3)]],
      ["ID が重複する", [sortParam(EVENT_ID_1, 1), sortParam(EVENT_ID_2, 2), sortParam(EVENT_ID_1, 3)]],
    ])("%s場合は EVENT_MISMATCH を返し、自身は変更しないこと", (_, params) => {
      const timeline = createTimeline();
      const before = timeline.toSnapshot();

      const result = timeline.update(params);

      expect(result._unsafeUnwrapErr()).toEqual({ type: "EVENT_MISMATCH" });
      expect(timeline.toSnapshot()).toEqual(before);
    });

    it("時系列順が重複する場合は DUPLICATE_SORT_ORDER を返し、自身は変更しないこと", () => {
      const timeline = createTimeline();
      const before = timeline.toSnapshot();

      const result = timeline.update([sortParam(EVENT_ID_1, 3), sortParam(EVENT_ID_2, 3)]);

      expect(result._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_SORT_ORDER" });
      expect(timeline.toSnapshot()).toEqual(before);
    });

    it("時系列順を持たない値を指定した場合は throw し、自身は変更しないこと", () => {
      const timeline = createTimeline();
      const before = timeline.toSnapshot();

      expect(() => timeline.update([sortParam(EVENT_ID_1, 2), sortParam(EVENT_ID_2, null)])).toThrow();
      expect(timeline.toSnapshot()).toEqual(before);
    });

    describe("削除済みの出来事を含む場合", () => {
      /** 出来事1（時系列順1）・出来事2（時系列順2）・削除済みの出来事3（時系列順なし）を持つ出来事の並び */
      function createTimelineWithDeleted() {
        return EventTimelineAggregate.reconstruct({
          workId: WorkId.of(WORK_ID),
          events: [createEvent(EVENT_ID_1, 1), createEvent(EVENT_ID_2, 2), createEvent(EVENT_ID_3, null, true)],
        });
      }

      it("削除されていない出来事だけを指定すれば、その時系列順を置き換え、削除済みの出来事は変更しないこと", () => {
        const timeline = createTimelineWithDeleted();

        const result = timeline.update([sortParam(EVENT_ID_2, 1), sortParam(EVENT_ID_1, 2)]);

        expect(result.isOk()).toBe(true);
        expect(timeline.toSnapshot()).toEqual([
          createEvent(EVENT_ID_1, 2).toSnapshot(),
          createEvent(EVENT_ID_2, 1).toSnapshot(),
          createEvent(EVENT_ID_3, null, true).toSnapshot(),
        ]);
      });

      it("削除済みの出来事の ID が含まれる場合は EVENT_MISMATCH を返し、自身は変更しないこと", () => {
        const timeline = createTimelineWithDeleted();
        const before = timeline.toSnapshot();

        const result = timeline.update([sortParam(EVENT_ID_1, 1), sortParam(EVENT_ID_2, 2), sortParam(EVENT_ID_3, 3)]);

        expect(result._unsafeUnwrapErr()).toEqual({ type: "EVENT_MISMATCH" });
        expect(timeline.toSnapshot()).toEqual(before);
      });
    });
  });

  describe("restore", () => {
    const EVENT_ID_3 = "01ARZ3NDEKTSV4RRFFQ69G5FAZ";
    const NOT_EXIST_EVENT_ID = "01ARZ3NDEKTSV4RRFFQ69G5FB0";

    it("削除済みの出来事の削除を解除し、時系列順を削除されていない出来事の最大値+1にして、復元した出来事を返すこと（他の出来事と順番は変更しない）", () => {
      const timeline = EventTimelineAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        events: [createEvent(EVENT_ID_1, 3), createEvent(EVENT_ID_2, null, true), createEvent(EVENT_ID_3, 1)],
      });

      const result = timeline.restore(EventId.of(EVENT_ID_2));

      expect(result._unsafeUnwrap().toSnapshot()).toEqual(createEvent(EVENT_ID_2, 4).toSnapshot());
      expect(timeline.toSnapshot()).toEqual([
        createEvent(EVENT_ID_1, 3).toSnapshot(),
        createEvent(EVENT_ID_2, 4).toSnapshot(),
        createEvent(EVENT_ID_3, 1).toSnapshot(),
      ]);
    });

    it("他の削除済みの出来事は時系列順の最大値の対象にせず、変更しないこと", () => {
      const timeline = EventTimelineAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        events: [createEvent(EVENT_ID_1, 1), createEvent(EVENT_ID_2, null, true), createEvent(EVENT_ID_3, 5, true)],
      });

      const result = timeline.restore(EventId.of(EVENT_ID_2));

      expect(result._unsafeUnwrap().sortOrder.value).toBe(2);
      expect(timeline.toSnapshot()[2]).toEqual(createEvent(EVENT_ID_3, 5, true).toSnapshot());
    });

    it("削除されていない出来事がない場合、先頭の時系列順で復元すること", () => {
      const timeline = EventTimelineAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        events: [createEvent(EVENT_ID_1, null, true)],
      });

      const result = timeline.restore(EventId.of(EVENT_ID_1));

      expect(result._unsafeUnwrap().sortOrder.value).toBe(EventSortOrder.FIRST);
    });

    it.each([
      ["並びに存在しない", NOT_EXIST_EVENT_ID],
      ["削除されていない", EVENT_ID_1],
    ])("%s出来事を指定した場合は EVENT_NOT_FOUND を返し、自身は変更しないこと", (_, eventId) => {
      const timeline = EventTimelineAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        events: [createEvent(EVENT_ID_1, 1), createEvent(EVENT_ID_2, null, true)],
      });
      const before = timeline.toSnapshot();

      const result = timeline.restore(EventId.of(eventId));

      expect(result._unsafeUnwrapErr()).toEqual({ type: "EVENT_NOT_FOUND" });
      expect(timeline.toSnapshot()).toEqual(before);
    });
  });

  describe("restoreAll", () => {
    // ID の昇順: EVENT_ID_1 < EVENT_ID_2 < EVENT_ID_3 < EVENT_ID_4
    const EVENT_ID_3 = "01ARZ3NDEKTSV4RRFFQ69G5FAZ";
    const EVENT_ID_4 = "01ARZ3NDEKTSV4RRFFQ69G5FB0";

    it("すべての出来事の削除済みを解除し、時系列順を持つものはそのまま、持たないものは ID 順に最大値+1から採番して、復元した出来事を返すこと（保持する順番は変更しない）", () => {
      const timeline = EventTimelineAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        events: [
          createEvent(EVENT_ID_4, null, true),
          createEvent(EVENT_ID_1, 2, true),
          createEvent(EVENT_ID_2, null, true),
          createEvent(EVENT_ID_3, 5, true),
        ],
      });
      const expected = [
        createEvent(EVENT_ID_4, 7).toSnapshot(),
        createEvent(EVENT_ID_1, 2).toSnapshot(),
        createEvent(EVENT_ID_2, 6).toSnapshot(),
        createEvent(EVENT_ID_3, 5).toSnapshot(),
      ];

      const result = timeline.restoreAll();

      expect(result.map((event) => event.toSnapshot())).toEqual(expected);
      expect(timeline.toSnapshot()).toEqual(expected);
    });

    it("時系列順を持つ出来事がない場合、ID 順に先頭から採番すること", () => {
      const timeline = EventTimelineAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        events: [createEvent(EVENT_ID_2, null, true), createEvent(EVENT_ID_1, null, true)],
      });

      timeline.restoreAll();

      expect(timeline.toSnapshot()).toEqual([
        createEvent(EVENT_ID_2, EventSortOrder.FIRST + 1).toSnapshot(),
        createEvent(EVENT_ID_1, EventSortOrder.FIRST).toSnapshot(),
      ]);
    });

    it("出来事がない場合、空配列を返すこと", () => {
      const timeline = EventTimelineAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        events: [],
      });

      expect(timeline.restoreAll()).toEqual([]);
    });

    it("削除されていない出来事が含まれる場合は throw し、自身を変更しないこと", () => {
      const timeline = EventTimelineAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        events: [createEvent(EVENT_ID_1, null, true), createEvent(EVENT_ID_2, 1)],
      });
      const before = timeline.toSnapshot();

      expect(() => timeline.restoreAll()).toThrow();
      expect(timeline.toSnapshot()).toEqual(before);
    });
  });

  describe("copy", () => {
    const THIRD_WORK_ID = "01ARZ3NDEKTSV4RRFFQ69G5FB1";
    const DELETED_EVENT_ID = "01ARZ3NDEKTSV4RRFFQ69G5FB2";
    const SOURCE_EVENT_ID_1 = "01ARZ3NDEKTSV4RRFFQ69G5FB3";
    const SOURCE_EVENT_ID_2 = "01ARZ3NDEKTSV4RRFFQ69G5FB4";

    function createSourceEvent(id: string, sortOrder: number | null, deleteFlg = false) {
      return createEvent(id, sortOrder, deleteFlg, OTHER_WORK_ID);
    }

    function copiedSnapshot(sortOrder: number) {
      return {
        ...createEvent(SOURCE_EVENT_ID_1, sortOrder).toSnapshot(),
        id: expect.stringMatching(ULID_PATTERN),
      };
    }

    it("コピー元の出来事を、自身の作品に属する削除されていない出来事としてコピー元と同じ時系列順で引数の順に先頭へ追加し、追加した出来事を返すこと", () => {
      const timeline = EventTimelineAggregate.reconstruct({ workId: WorkId.of(WORK_ID), events: [createEvent(EVENT_ID_1, 1)] });

      const { copied } = timeline.copy({
        sourceWorkId: WorkId.of(OTHER_WORK_ID),
        events: [createSourceEvent(SOURCE_EVENT_ID_1, 5), createSourceEvent(SOURCE_EVENT_ID_2, 2)],
      });

      expect(copied.map((event) => event.toSnapshot())).toEqual([copiedSnapshot(5), copiedSnapshot(2)]);
      expect(timeline.toSnapshot().slice(0, 2)).toEqual(copied.map((event) => event.toSnapshot()));
    });

    it("追加した出来事の ID は、コピー元の ID と異なること", () => {
      const timeline = EventTimelineAggregate.reconstruct({ workId: WorkId.of(WORK_ID), events: [] });

      const { copied: [copied] } = timeline.copy({
        sourceWorkId: WorkId.of(OTHER_WORK_ID),
        events: [createSourceEvent(SOURCE_EVENT_ID_1, 1)],
      });

      expect(copied?.id.value).toMatch(ULID_PATTERN);
      expect(copied?.id.value).not.toBe(SOURCE_EVENT_ID_1);
    });

    it("削除されていない既存の出来事の時系列順にコピー元の最大値を足し、それ以外の値・削除済みの既存の出来事・保持する順番は変更しないこと", () => {
      const timeline = EventTimelineAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        events: [createEvent(EVENT_ID_1, 2), createEvent(DELETED_EVENT_ID, null, true), createEvent(EVENT_ID_2, 1)],
      });

      timeline.copy({
        sourceWorkId: WorkId.of(OTHER_WORK_ID),
        events: [createSourceEvent(SOURCE_EVENT_ID_1, 5), createSourceEvent(SOURCE_EVENT_ID_2, 2)],
      });

      expect(timeline.toSnapshot().slice(2)).toEqual([
        createEvent(EVENT_ID_1, 7).toSnapshot(),
        createEvent(DELETED_EVENT_ID, null, true).toSnapshot(),
        createEvent(EVENT_ID_2, 6).toSnapshot(),
      ]);
    });

    it("shifted は、時系列順をずらした既存の出来事だけを保持する順に返し、削除済みの既存の出来事・追加した出来事を含めないこと", () => {
      const timeline = EventTimelineAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        events: [createEvent(EVENT_ID_1, 2), createEvent(DELETED_EVENT_ID, null, true), createEvent(EVENT_ID_2, 1)],
      });

      const { shifted } = timeline.copy({
        sourceWorkId: WorkId.of(OTHER_WORK_ID),
        events: [createSourceEvent(SOURCE_EVENT_ID_1, 5), createSourceEvent(SOURCE_EVENT_ID_2, 2)],
      });

      expect(shifted.map((event) => event.toSnapshot())).toEqual([
        createEvent(EVENT_ID_1, 7).toSnapshot(),
        createEvent(EVENT_ID_2, 6).toSnapshot(),
      ]);
    });

    it("コピー元の出来事がない場合、copied・shifted とも空配列を返し、既存の出来事を変更しないこと", () => {
      const timeline = EventTimelineAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        events: [createEvent(EVENT_ID_1, 1), createEvent(EVENT_ID_2, 2)],
      });
      const before = timeline.toSnapshot();

      expect(timeline.copy({ sourceWorkId: WorkId.of(OTHER_WORK_ID), events: [] })).toEqual({ copied: [], shifted: [] });
      expect(timeline.toSnapshot()).toEqual(before);
    });

    it.each([
      {
        name: "コピー元の作品が自身の作品の場合",
        sourceWorkId: WORK_ID,
        invalidEvent: createEvent(SOURCE_EVENT_ID_2, 2),
        message: "同一の作品から出来事をコピーすることはできません。",
      },
      {
        name: "コピー元の作品に属さない出来事が含まれる場合",
        sourceWorkId: OTHER_WORK_ID,
        invalidEvent: createEvent(SOURCE_EVENT_ID_2, 2, false, THIRD_WORK_ID),
        message: "コピー元の作品に属さない出来事が含まれています。",
      },
      {
        name: "コピー元に削除済みの出来事が含まれる場合",
        sourceWorkId: OTHER_WORK_ID,
        invalidEvent: createSourceEvent(SOURCE_EVENT_ID_2, 2, true),
        message: "コピー元に削除済みの出来事が含まれています。",
      },
      {
        name: "コピー元に時系列順を持たない出来事が含まれる場合",
        sourceWorkId: OTHER_WORK_ID,
        invalidEvent: createSourceEvent(SOURCE_EVENT_ID_2, null),
        message: "時系列順を持たない出来事が含まれています。",
      },
    ])("$name は throw し、自身を変更しないこと", ({ sourceWorkId, invalidEvent, message }) => {
      const timeline = EventTimelineAggregate.reconstruct({ workId: WorkId.of(WORK_ID), events: [createEvent(EVENT_ID_1, 1)] });
      const before = timeline.toSnapshot();

      expect(() => timeline.copy({
        sourceWorkId: WorkId.of(sourceWorkId),
        events: [createEvent(SOURCE_EVENT_ID_1, 1, false, sourceWorkId), invalidEvent],
      })).toThrow(message);
      expect(timeline.toSnapshot()).toEqual(before);
    });
  });
});
