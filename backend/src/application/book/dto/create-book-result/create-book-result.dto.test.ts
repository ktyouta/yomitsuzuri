import { describe, it, expect } from "vitest";
import { CreateBookResultDto } from "..";
import { AuthorName, BookAggregate, BookMemo, BookTitle, CurrentPage, IconId, PublishedDate, TagEntity, TagId, TagName, Timestamp, UserId } from "../../../../domain";

describe("CreateBookResultDto", () => {
  it("書籍集約から、ユーザーID・削除フラグを除いた書籍の項目（更新日時を含む）と作品一覧・著者一覧（表示順）・タグ一覧（表示順。タグの ID・名前・表示順）を写像すること", () => {
    const book = BookAggregate.create({
      userId: UserId.of("01ARZ3NDEKTSV4RRFFQ69G5FAV"),
      title: BookTitle.of("容疑者Xの献身"),
      publishedDate: PublishedDate.of("2005-08"),
      currentPage: CurrentPage.of(120),
      memo: BookMemo.of("メモ"),
      iconId: IconId.of(2),
      updatedAt: Timestamp.of("2026-01-02T00:00:00.000Z"),
      authorNames: [AuthorName.of("著者A"), AuthorName.of("著者B")],
      tags: [
        TagEntity.reconstruct({ id: TagId.of("01BX5ZZKBKACTAV9WEVGEMMVT2"), name: TagName.of("ミステリー") }),
        TagEntity.reconstruct({ id: TagId.of("01BX5ZZKBKACTAV9WEVGEMMVT3"), name: TagName.of("本格") }),
      ],
    })._unsafeUnwrap();
    const snapshot = book.toSnapshot();

    const dto = new CreateBookResultDto(book);

    expect(dto.value).toEqual({
      id: snapshot.id,
      title: "容疑者Xの献身",
      publishedDate: "2005-08",
      readingStatusId: 1,
      currentPage: 120,
      memo: "メモ",
      iconId: 2,
      updatedAt: "2026-01-02T00:00:00.000Z",
      works: [
        {
          id: snapshot.works[0]?.id,
          title: "容疑者Xの献身",
          sort: 1,
          memo: null,
          iconId: 2,
        },
      ],
      authors: [{ name: "著者A" }, { name: "著者B" }],
      tags: [
        { id: "01BX5ZZKBKACTAV9WEVGEMMVT2", name: "ミステリー", sort: 1 },
        { id: "01BX5ZZKBKACTAV9WEVGEMMVT3", name: "本格", sort: 2 },
      ],
    });
  });
});
