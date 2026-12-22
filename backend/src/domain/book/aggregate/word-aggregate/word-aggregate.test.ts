import { describe, it, expect } from "vitest";
import { WordAggregate } from "..";
import { WordEntity } from "../../entity";
import { WordId, WordMemo, WordPage, WordText, WorkId } from "../../value-object";

const WORK_ID = "01ARZ3NDEKTSV4RRFFQ69G5FAV";
const SOURCE_WORK_ID = "01ARZ3NDEKTSV4RRFFQ69G5FAW";
const OTHER_WORK_ID = "01ARZ3NDEKTSV4RRFFQ69G5FAZ";
const WORD_ID_1 = "01ARZ3NDEKTSV4RRFFQ69G5FAX";
const WORD_ID_2 = "01ARZ3NDEKTSV4RRFFQ69G5FAY";
const SOURCE_WORD_ID_1 = "01ARZ3NDEKTSV4RRFFQ69G5FB0";
const SOURCE_WORD_ID_2 = "01ARZ3NDEKTSV4RRFFQ69G5FB1";
const SOURCE_WORD_ID_3 = "01ARZ3NDEKTSV4RRFFQ69G5FB2";
const ULID_PATTERN = /^[0-9A-HJKMNP-TV-Z]{26}$/;

function createWord(id: string, text: string, deleteFlg = false, workId = WORK_ID) {
  return WordEntity.reconstruct({
    id: WordId.of(id),
    workId: WorkId.of(workId),
    text: WordText.of(text),
    memo: WordMemo.of("書斎の鍵と関係がありそう"),
    page: WordPage.of(42),
    deleteFlg,
  });
}

function createSourceWord(id: string, text: string, deleteFlg = false) {
  return createWord(id, text, deleteFlg, SOURCE_WORK_ID);
}

function copiedSnapshot(text: string) {
  return {
    id: expect.stringMatching(ULID_PATTERN),
    workId: WORK_ID,
    text,
    memo: "書斎の鍵と関係がありそう",
    page: 42,
    deleteFlg: false,
  };
}

/**
 * 追加するワードの情報（ワード以外は createWord と同じ値）
 * @param text ワード
 * @returns 追加するワードの情報
 */
function wordParam(text: string) {
  return {
    text: WordText.of(text),
    memo: WordMemo.of("書斎の鍵と関係がありそう"),
    page: WordPage.of(42),
  };
}

/**
 * 更新後のワードの情報（ワード以外は未設定）
 * @param text ワード
 * @returns 更新後のワードの情報
 */
function updateParam(text: string) {
  return {
    text: WordText.of(text),
    memo: WordMemo.of(null),
    page: WordPage.of(null),
  };
}

describe("WordAggregate", () => {
  describe("reconstruct", () => {
    it("渡したワード（削除済みを含む）をそのまま保持すること", () => {
      const aggregate = WordAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        words: [createWord(WORD_ID_1, "密室"), createWord(WORD_ID_2, "合鍵", true)],
      });

      expect(aggregate.toSnapshot()).toEqual({
        workId: WORK_ID,
        words: [
          createWord(WORD_ID_1, "密室").toSnapshot(),
          createWord(WORD_ID_2, "合鍵", true).toSnapshot(),
        ],
      });
    });

    it("別の作品のワードが含まれる場合は throw すること", () => {
      expect(() => WordAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        words: [createWord(WORD_ID_1, "密室"), createWord(WORD_ID_2, "合鍵", false, OTHER_WORK_ID)],
      })).toThrow();
    });
  });

  describe("add", () => {
    it("自身の作品に属する新しい ID の削除されていないワードを末尾に追加し、追加したワードを返すこと", () => {
      const aggregate = WordAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        words: [createWord(WORD_ID_1, "密室")],
      });

      const added = aggregate.add(wordParam("足跡"));

      expect(added._unsafeUnwrap().toSnapshot()).toEqual(copiedSnapshot("足跡"));
      expect(aggregate.toSnapshot().words).toEqual([
        createWord(WORD_ID_1, "密室").toSnapshot(),
        copiedSnapshot("足跡"),
      ]);
    });

    it("削除されていない同じワードがある場合、DUPLICATE_TEXT を返し、自身を変更しないこと", () => {
      const aggregate = WordAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        words: [createWord(WORD_ID_1, "密室")],
      });

      const added = aggregate.add(wordParam("密室"));

      expect(added._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_TEXT" });
      expect(aggregate.toSnapshot().words).toEqual([createWord(WORD_ID_1, "密室").toSnapshot()]);
    });

    it("削除済みの同じワードだけがある場合、DUPLICATE_DELETED_TEXT を返し、自身を変更しないこと", () => {
      const aggregate = WordAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        words: [createWord(WORD_ID_1, "密室", true)],
      });

      const added = aggregate.add(wordParam("密室"));

      expect(added._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_DELETED_TEXT" });
      expect(aggregate.toSnapshot().words).toEqual([createWord(WORD_ID_1, "密室", true).toSnapshot()]);
    });
  });

  describe("update", () => {
    it("更新対象のワードのワード・メモ・ページを置き換え、更新後のワードを返すこと（他のワードは変更しない）", () => {
      const aggregate = WordAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        words: [createWord(WORD_ID_1, "密室"), createWord(WORD_ID_2, "合鍵")],
      });

      const updated = aggregate.update({ id: WordId.of(WORD_ID_1), ...updateParam("足跡") });

      const expected = {
        id: WORD_ID_1,
        workId: WORK_ID,
        text: "足跡",
        memo: null,
        page: null,
        deleteFlg: false,
      };
      expect(updated._unsafeUnwrap().toSnapshot()).toEqual(expected);
      expect(aggregate.toSnapshot().words).toEqual([
        expected,
        createWord(WORD_ID_2, "合鍵").toSnapshot(),
      ]);
    });

    it("自身と同じワードのまま更新できること", () => {
      const aggregate = WordAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        words: [createWord(WORD_ID_1, "密室")],
      });

      const updated = aggregate.update({ id: WordId.of(WORD_ID_1), ...updateParam("密室") });

      expect(updated.isOk()).toBe(true);
    });

    it("更新対象以外に削除されていない同じワードがある場合、DUPLICATE_TEXT を返し、自身を変更しないこと", () => {
      const aggregate = WordAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        words: [createWord(WORD_ID_1, "密室"), createWord(WORD_ID_2, "合鍵")],
      });

      const updated = aggregate.update({ id: WordId.of(WORD_ID_1), ...updateParam("合鍵") });

      expect(updated._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_TEXT" });
      expect(aggregate.toSnapshot().words).toEqual([
        createWord(WORD_ID_1, "密室").toSnapshot(),
        createWord(WORD_ID_2, "合鍵").toSnapshot(),
      ]);
    });

    it("更新対象以外に削除済みの同じワードだけがある場合、DUPLICATE_DELETED_TEXT を返し、自身を変更しないこと", () => {
      const aggregate = WordAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        words: [createWord(WORD_ID_1, "密室"), createWord(WORD_ID_2, "合鍵", true)],
      });

      const updated = aggregate.update({ id: WordId.of(WORD_ID_1), ...updateParam("合鍵") });

      expect(updated._unsafeUnwrapErr()).toEqual({ type: "DUPLICATE_DELETED_TEXT" });
      expect(aggregate.toSnapshot().words).toEqual([
        createWord(WORD_ID_1, "密室").toSnapshot(),
        createWord(WORD_ID_2, "合鍵", true).toSnapshot(),
      ]);
    });

    it("更新対象のワードを保持していない場合、WORD_NOT_FOUND を返し、自身を変更しないこと", () => {
      const aggregate = WordAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        words: [createWord(WORD_ID_1, "密室")],
      });

      const updated = aggregate.update({ id: WordId.of(WORD_ID_2), ...updateParam("足跡") });

      expect(updated._unsafeUnwrapErr()).toEqual({ type: "WORD_NOT_FOUND" });
      expect(aggregate.toSnapshot().words).toEqual([createWord(WORD_ID_1, "密室").toSnapshot()]);
    });

    it("更新対象のワードが削除済みの場合、WORD_NOT_FOUND を返し、自身を変更しないこと", () => {
      const aggregate = WordAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        words: [createWord(WORD_ID_1, "密室", true)],
      });

      const updated = aggregate.update({ id: WordId.of(WORD_ID_1), ...updateParam("足跡") });

      expect(updated._unsafeUnwrapErr()).toEqual({ type: "WORD_NOT_FOUND" });
      expect(aggregate.toSnapshot().words).toEqual([createWord(WORD_ID_1, "密室", true).toSnapshot()]);
    });

    it("更新対象のワードが見つからず、ワードも重複する場合、WORD_NOT_FOUND を返すこと（見つからないことを先に判定する）", () => {
      const aggregate = WordAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        words: [createWord(WORD_ID_1, "密室")],
      });

      const updated = aggregate.update({ id: WordId.of(WORD_ID_2), ...updateParam("密室") });

      expect(updated._unsafeUnwrapErr()).toEqual({ type: "WORD_NOT_FOUND" });
    });
  });

  describe("copy", () => {
    it("コピー元のワードを、自身の作品に属する新しい ID の削除されていないワードとして引数の順に末尾へ追加し、追加したワードを返すこと", () => {
      const aggregate = WordAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        words: [createWord(WORD_ID_1, "密室")],
      });

      const result = aggregate.copy({
        sourceWorkId: WorkId.of(SOURCE_WORK_ID),
        words: [createSourceWord(SOURCE_WORD_ID_1, "足跡"), createSourceWord(SOURCE_WORD_ID_2, "毒薬")],
      });

      expect(result.copied.map((word) => word.toSnapshot())).toEqual([copiedSnapshot("足跡"), copiedSnapshot("毒薬")]);
      expect(result.skipped).toEqual([]);
      expect(aggregate.toSnapshot()).toEqual({
        workId: WORK_ID,
        words: [
          createWord(WORD_ID_1, "密室").toSnapshot(),
          copiedSnapshot("足跡"),
          copiedSnapshot("毒薬"),
        ],
      });
    });

    it("追加したワードの ID は、コピー元の ID と異なること", () => {
      const aggregate = WordAggregate.reconstruct({ workId: WorkId.of(WORK_ID), words: [] });

      const { copied: [copied] } = aggregate.copy({
        sourceWorkId: WorkId.of(SOURCE_WORK_ID),
        words: [createSourceWord(SOURCE_WORD_ID_1, "足跡")],
      });

      expect(copied?.id.value).not.toBe(SOURCE_WORD_ID_1);
    });

    it("削除されていない既存のワードと重複するコピー元のワードは追加せず、skipped として返すこと", () => {
      const aggregate = WordAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        words: [createWord(WORD_ID_1, "密室")],
      });

      const result = aggregate.copy({
        sourceWorkId: WorkId.of(SOURCE_WORK_ID),
        words: [createSourceWord(SOURCE_WORD_ID_1, "密室"), createSourceWord(SOURCE_WORD_ID_2, "足跡")],
      });

      expect(result.copied.map((word) => word.toSnapshot())).toEqual([copiedSnapshot("足跡")]);
      expect(result.skipped.map((word) => word.toSnapshot())).toEqual([
        createSourceWord(SOURCE_WORD_ID_1, "密室").toSnapshot(),
      ]);
      expect(aggregate.toSnapshot().words).toEqual([
        createWord(WORD_ID_1, "密室").toSnapshot(),
        copiedSnapshot("足跡"),
      ]);
    });

    it("削除済みの既存のワードと重複するコピー元のワードは追加せず、skipped として返すこと", () => {
      const aggregate = WordAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        words: [createWord(WORD_ID_1, "密室", true)],
      });

      const result = aggregate.copy({
        sourceWorkId: WorkId.of(SOURCE_WORK_ID),
        words: [createSourceWord(SOURCE_WORD_ID_1, "密室")],
      });

      expect(result.copied).toEqual([]);
      expect(result.skipped.map((word) => word.toSnapshot())).toEqual([
        createSourceWord(SOURCE_WORD_ID_1, "密室").toSnapshot(),
      ]);
      expect(aggregate.toSnapshot().words).toEqual([createWord(WORD_ID_1, "密室", true).toSnapshot()]);
    });

    it("skipped は引数の順に返すこと", () => {
      const aggregate = WordAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        words: [createWord(WORD_ID_1, "密室"), createWord(WORD_ID_2, "合鍵", true)],
      });

      const result = aggregate.copy({
        sourceWorkId: WorkId.of(SOURCE_WORK_ID),
        words: [
          createSourceWord(SOURCE_WORD_ID_1, "合鍵"),
          createSourceWord(SOURCE_WORD_ID_2, "足跡"),
          createSourceWord(SOURCE_WORD_ID_3, "密室"),
        ],
      });

      expect(result.skipped.map((word) => word.id.value)).toEqual([SOURCE_WORD_ID_1, SOURCE_WORD_ID_3]);
    });

    it("削除済みのコピー元のワードが含まれる場合は throw し、自身を変更しないこと", () => {
      const aggregate = WordAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        words: [createWord(WORD_ID_1, "密室")],
      });

      expect(() => aggregate.copy({
        sourceWorkId: WorkId.of(SOURCE_WORK_ID),
        words: [createSourceWord(SOURCE_WORD_ID_1, "足跡"), createSourceWord(SOURCE_WORD_ID_2, "毒薬", true)],
      })).toThrow();
      expect(aggregate.toSnapshot().words).toEqual([createWord(WORD_ID_1, "密室").toSnapshot()]);
    });

    it("既存のワードは変更しないこと", () => {
      const existing = [createWord(WORD_ID_1, "密室"), createWord(WORD_ID_2, "合鍵", true)];
      const aggregate = WordAggregate.reconstruct({ workId: WorkId.of(WORK_ID), words: existing });

      aggregate.copy({
        sourceWorkId: WorkId.of(SOURCE_WORK_ID),
        words: [createSourceWord(SOURCE_WORD_ID_1, "足跡")],
      });

      expect(aggregate.toSnapshot().words.slice(0, 2)).toEqual([
        createWord(WORD_ID_1, "密室").toSnapshot(),
        createWord(WORD_ID_2, "合鍵", true).toSnapshot(),
      ]);
      expect(existing).toHaveLength(2);
    });

    it("コピー元の作品が自身の作品の場合は throw し、自身を変更しないこと", () => {
      const aggregate = WordAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        words: [createWord(WORD_ID_1, "密室")],
      });

      expect(() => aggregate.copy({
        sourceWorkId: WorkId.of(WORK_ID),
        words: [createWord(SOURCE_WORD_ID_1, "足跡")],
      })).toThrow();
      expect(aggregate.toSnapshot().words).toEqual([createWord(WORD_ID_1, "密室").toSnapshot()]);
    });

    it("コピー元の作品に属さないワードが含まれる場合は throw し、自身を変更しないこと", () => {
      const aggregate = WordAggregate.reconstruct({
        workId: WorkId.of(WORK_ID),
        words: [createWord(WORD_ID_1, "密室")],
      });

      expect(() => aggregate.copy({
        sourceWorkId: WorkId.of(SOURCE_WORK_ID),
        words: [createSourceWord(SOURCE_WORD_ID_1, "足跡"), createWord(SOURCE_WORD_ID_3, "毒薬", false, OTHER_WORK_ID)],
      })).toThrow();
      expect(aggregate.toSnapshot().words).toEqual([createWord(WORD_ID_1, "密室").toSnapshot()]);
    });
  });
});
