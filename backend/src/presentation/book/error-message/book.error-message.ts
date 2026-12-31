import type { AuthorNameError, BookListPaginationError, BookMemoError, BookTitleError, BookValidationError, CharacterAgeError, CharacterCharacteristicError, CharacterIconIdError, CharacterIdError, CharacterMemoError, CharacterNameError, CharacterOccupationError, CharacterRelationNameError, CurrentPageError, EventContentError, EventIdError, EventOccurredTimingError, EventSortOrderError, EventTimelineUpdateError, GenderIdError, IconIdError, PublishedDateError, ReadingStatusIdError, TagNameError, TimestampError, WordMemoError, WordPageError, WordTextError, WorkIdError, WorkMemoError, WorkSortError, WorkTitleError } from "../../../domain";

/**
 * 書籍コンテキストの入力値の違反（値オブジェクトの制約違反、集約の作品の指定の誤り・不変条件の違反）
 */
type BookInputError =
  | BookTitleError
  | PublishedDateError
  | ReadingStatusIdError
  | TimestampError
  | CurrentPageError
  | BookMemoError
  | IconIdError
  | WorkTitleError
  | WorkIdError
  | WorkSortError
  | WorkMemoError
  | BookValidationError
  | BookListPaginationError
  | CharacterNameError
  | CharacterIconIdError
  | CharacterAgeError
  | GenderIdError
  | CharacterOccupationError
  | CharacterCharacteristicError
  | CharacterMemoError
  | CharacterIdError
  | CharacterRelationNameError
  | WordTextError
  | WordMemoError
  | WordPageError
  | EventOccurredTimingError
  | EventContentError
  | EventIdError
  | EventSortOrderError
  | AuthorNameError
  | TagNameError
  | Extract<EventTimelineUpdateError, { type: "DUPLICATE_SORT_ORDER" }>;

/**
 * 入力値の違反を、利用者向けのメッセージに変換する
 * @param error ドメインが返した入力値の違反
 * @returns 利用者向けのメッセージ
 */
export function toInputErrorMessage(error: BookInputError): string {
  switch (error.type) {
    case "BOOK_TITLE_EMPTY":
      return "タイトルは必須です";
    case "BOOK_TITLE_TOO_LONG":
      return `タイトルは${error.max}文字以内で入力してください`;
    case "PUBLISHED_DATE_INVALID_FORMAT":
      return "出版日はYYYY / YYYY-MM / YYYY-MM-DDの形式で入力してください";
    case "PUBLISHED_DATE_NOT_EXIST":
      return "出版日は実在する日付を入力してください";
    case "READING_STATUS_ID_INVALID":
      return "読書状況が不正です";
    case "TIMESTAMP_INVALID":
      return "更新日時の形式が不正です。最新の情報を読み込み直してください。";
    case "CURRENT_PAGE_INVALID":
      return `現在のページ数は${error.min}以上の整数で入力してください`;
    case "BOOK_MEMO_TOO_LONG":
      return `メモは${error.max}文字以内で入力してください`;
    case "ICON_ID_INVALID":
      return "アイコンIDが不正です";
    case "WORK_TITLE_EMPTY":
      return "作品タイトルは必須です";
    case "WORK_TITLE_TOO_LONG":
      return `作品タイトルは${error.max}文字以内で入力してください`;
    case "WORK_ID_EMPTY":
      return "作品IDは必須です";
    case "WORK_SORT_INVALID":
      return `表示順は${error.min}以上の整数で入力してください`;
    case "WORK_MEMO_TOO_LONG":
      return `作品メモは${error.max}文字以内で入力してください`;
    case "DUPLICATE_WORK_ID":
      return "作品IDが重複しています。";
    case "DUPLICATE_WORK_SORT":
      return `表示順「${error.sort}」が重複しています。`;
    case "BOOK_LIST_PAGE_INVALID":
      return `ページ番号は${error.min}以上の整数で指定してください`;
    case "CHARACTER_NAME_EMPTY":
      return "名前は必須です";
    case "CHARACTER_NAME_TOO_LONG":
      return `名前は${error.max}文字以内で入力してください`;
    case "CHARACTER_ICON_ID_INVALID":
      return "アイコンIDが不正です";
    case "CHARACTER_AGE_TOO_LONG":
      return `年齢は${error.max}文字以内で入力してください`;
    case "GENDER_ID_INVALID":
      return "性別が不正です";
    case "CHARACTER_OCCUPATION_TOO_LONG":
      return `職業は${error.max}文字以内で入力してください`;
    case "CHARACTER_CHARACTERISTIC_TOO_LONG":
      return `特徴は${error.max}文字以内で入力してください`;
    case "CHARACTER_MEMO_TOO_LONG":
      return `メモは${error.max}文字以内で入力してください`;
    case "CHARACTER_ID_EMPTY":
      return "登場人物IDは必須です";
    case "CHARACTER_RELATION_NAME_EMPTY":
      return "関係名は必須です";
    case "CHARACTER_RELATION_NAME_TOO_LONG":
      return `関係名は${error.max}文字以内で入力してください`;
    case "WORD_EMPTY":
      return "ワードは必須です";
    case "WORD_TOO_LONG":
      return `ワードは${error.max}文字以内で入力してください`;
    case "WORD_MEMO_TOO_LONG":
      return `メモは${error.max}文字以内で入力してください`;
    case "WORD_PAGE_INVALID":
      return `ページは${error.min}以上の整数で入力してください`;
    case "EVENT_OCCURRED_TIMING_TOO_LONG":
      return `発生タイミングは${error.max}文字以内で入力してください`;
    case "EVENT_CONTENT_EMPTY":
      return "内容は必須です";
    case "EVENT_CONTENT_TOO_LONG":
      return `内容は${error.max}文字以内で入力してください`;
    case "EVENT_ID_EMPTY":
      return "出来事IDは必須です";
    case "EVENT_SORT_ORDER_INVALID":
      return `時系列順は${error.min}以上の整数で入力してください`;
    case "DUPLICATE_SORT_ORDER":
      return "時系列順が重複しています。";
    case "AUTHOR_NAME_EMPTY":
      return "著者名は必須です";
    case "AUTHOR_NAME_TOO_LONG":
      return `著者名は${error.max}文字以内で入力してください`;
    case "TAG_NAME_EMPTY":
      return "タグ名は必須です";
    case "TAG_NAME_TOO_LONG":
      return `タグ名は${error.max}文字以内で入力してください`;
    case "TAG_NAME_INVALID_CHARACTER":
      return "タグ名にカンマ（,）は使用できません";
    default: {
      // 全てのエラー種別を網羅していることを型で保証する
      error satisfies never;
      return "入力内容が不正です";
    }
  }
}
