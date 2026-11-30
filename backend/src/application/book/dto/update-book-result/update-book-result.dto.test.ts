import { describe, expect, it } from "vitest";
import { UpdateBookResultDto } from "..";
import { AuthorEntity, AuthorId, AuthorName, AuthorSortOrder, BookAggregate, BookId, BookMemo, BookTagId, BookTitle, CurrentPage, IconId, PublishedDate, ReadingStatusId, TagId, TagName, TagSortOrder, Timestamp, UserId, WorkEntity, WorkId, WorkMemo, WorkSort, WorkTitle } from "../../../../domain";

describe("UpdateBookResultDto", () => {
  it("書籍集約から、書籍の userId・削除フラグを除いた項目（更新日時を含む）と、削除済みを含む作品（削除フラグ付き）と、著者一覧（表示順）と、タグ一覧（表示順）でDTOを生成できること", () => {
    const book = BookAggregate.reconstruct({
      id: BookId.of("01BX5ZZKBKACTAV9WEVGEMMVRZ"),
      userId: UserId.of("01ARZ3NDEKTSV4RRFFQ69G5FAV"),
      title: BookTitle.of("テスト書籍"),
      publishedDate: PublishedDate.of("2026-10"),
      readingStatusId: ReadingStatusId.of(2),
      currentPage: CurrentPage.of(120),
      memo: BookMemo.of("書籍メモ"),
      iconId: IconId.of(3),
      deleteFlg: false,
      works: [
        WorkEntity.reconstruct({ id: WorkId.of("01BX5ZZKBKACTAV9WEVGEMMVS0"), title: WorkTitle.of("作品1"), sort: WorkSort.of(1), memo: WorkMemo.of(null), iconId: IconId.of(4), deleteFlg: false, updatedAt: Timestamp.of("2025-12-01T00:00:00.000Z") }),
        WorkEntity.reconstruct({ id: WorkId.of("01BX5ZZKBKACTAV9WEVGEMMVS1"), title: WorkTitle.of("作品2"), sort: WorkSort.of(2), memo: WorkMemo.of("作品メモ"), iconId: IconId.of(5), deleteFlg: false, updatedAt: Timestamp.of("2025-12-01T00:00:00.000Z") }),
        WorkEntity.reconstruct({ id: WorkId.of("01BX5ZZKBKACTAV9WEVGEMMVS2"), title: WorkTitle.of("削除済み作品"), sort: WorkSort.of(3), memo: WorkMemo.of(null), iconId: IconId.of(6), deleteFlg: true, updatedAt: Timestamp.of("2025-12-01T00:00:00.000Z") }),
      ],
      updatedAt: Timestamp.of("2026-01-02T00:00:00.000Z"),
      authors: [
        AuthorEntity.reconstruct({ id: AuthorId.of("01BX5ZZKBKACTAV9WEVGEMMVT0"), name: AuthorName.of("著者A"), sortOrder: AuthorSortOrder.of(1), deleteFlg: false }),
        AuthorEntity.reconstruct({ id: AuthorId.of("01BX5ZZKBKACTAV9WEVGEMMVT1"), name: AuthorName.of("著者B"), sortOrder: AuthorSortOrder.of(2), deleteFlg: false }),
      ],
      tags: [
        { id: BookTagId.of("01BX5ZZKBKACTAV9WEVGEMMVT2"), tagId: TagId.of("01BX5ZZKBKACTAV9WEVGEMMVT4"), name: TagName.of("ミステリー"), sortOrder: TagSortOrder.of(1) },
        { id: BookTagId.of("01BX5ZZKBKACTAV9WEVGEMMVT3"), tagId: TagId.of("01BX5ZZKBKACTAV9WEVGEMMVT5"), name: TagName.of("本格"), sortOrder: TagSortOrder.of(2) },
      ],
    });

    const dto = new UpdateBookResultDto(book);

    expect(dto.value).toEqual({
      id: "01BX5ZZKBKACTAV9WEVGEMMVRZ",
      title: "テスト書籍",
      publishedDate: "2026-10",
      readingStatusId: 2,
      currentPage: 120,
      memo: "書籍メモ",
      iconId: 3,
      updatedAt: "2026-01-02T00:00:00.000Z",
      works: [
        { id: "01BX5ZZKBKACTAV9WEVGEMMVS0", title: "作品1", sort: 1, memo: null, iconId: 4, deleteFlg: false },
        { id: "01BX5ZZKBKACTAV9WEVGEMMVS1", title: "作品2", sort: 2, memo: "作品メモ", iconId: 5, deleteFlg: false },
        { id: "01BX5ZZKBKACTAV9WEVGEMMVS2", title: "削除済み作品", sort: 3, memo: null, iconId: 6, deleteFlg: true },
      ],
      authors: [{ name: "著者A" }, { name: "著者B" }],
      // タグの id は、書籍とタグの紐づけの ID ではなくタグの ID
      tags: [
        { id: "01BX5ZZKBKACTAV9WEVGEMMVT4", name: "ミステリー", sort: 1 },
        { id: "01BX5ZZKBKACTAV9WEVGEMMVT5", name: "本格", sort: 2 },
      ],
    });
  });
});
