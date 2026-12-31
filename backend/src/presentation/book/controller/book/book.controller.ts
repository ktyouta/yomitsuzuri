import { Hono } from "hono";
import type { AppEnv } from "../../../../types";
import { copyWorkContent } from "../copy-work-content";
import { createBook } from "../create-book";
import { createCharacter } from "../create-character";
import { createCharacterRelation } from "../create-character-relation";
import { createEvent } from "../create-event";
import { createWord } from "../create-word";
import { createWork } from "../create-work";
import { deleteBook } from "../delete-book";
import { deleteCharacter } from "../delete-character";
import { deleteCharacterRelation } from "../delete-character-relation";
import { deleteEvent } from "../delete-event";
import { deleteWord } from "../delete-word";
import { deleteWork } from "../delete-work";
import { getBook } from "../get-book";
import { getCharacter } from "../get-character";
import { getDeletedBook } from "../get-deleted-book";
import { getEvent } from "../get-event";
import { getListBook } from "../get-list-book";
import { getListContentCopySource } from "../get-list-content-copy-source";
import { getListDeletedBook } from "../get-list-deleted-book";
import { getListBookTag } from "../get-list-book-tag";
import { getListDeletedBookTag } from "../get-list-deleted-book-tag";
import { getListCharacter } from "../get-list-character";
import { getListCharacterIcon } from "../get-list-character-icon";
import { getListCharacterRelation } from "../get-list-character-relation";
import { getCharacterRelationGraph } from "../get-character-relation-graph";
import { getListEvent } from "../get-list-event";
import { getListGender } from "../get-list-gender";
import { getListIcon } from "../get-list-icon";
import { getListReadingStatus } from "../get-list-reading-status";
import { getListTag } from "../get-list-tag";
import { getListWord } from "../get-list-word";
import { getWord } from "../get-word";
import { getWork } from "../get-work";
import { hardDeleteBook } from "../hard-delete-book";
import { hardDeleteCharacter } from "../hard-delete-character";
import { hardDeleteCharacterRelation } from "../hard-delete-character-relation";
import { hardDeleteEvent } from "../hard-delete-event";
import { hardDeleteWord } from "../hard-delete-word";
import { hardDeleteWork } from "../hard-delete-work";
import { restoreBook } from "../restore-book";
import { restoreCharacter } from "../restore-character";
import { restoreCharacterRelation } from "../restore-character-relation";
import { restoreEvent } from "../restore-event";
import { restoreWord } from "../restore-word";
import { restoreWork } from "../restore-work";
import { updateBook } from "../update-book";
import { updateCharacter } from "../update-character";
import { updateCharacterRelation } from "../update-character-relation";
import { updateEvent } from "../update-event";
import { updateEventOrder } from "../update-event-order";
import { updateWord } from "../update-word";
import { updateWork } from "../update-work";

const book = new Hono<AppEnv>()
    .route("/", getListBook)
    .route("/", getListDeletedBook)
    .route("/", getListBookTag)
    .route("/", getListDeletedBookTag)
    .route("/", getDeletedBook)
    .route("/", hardDeleteBook)
    .route("/", getBook)
    .route("/", getWork)
    .route("/", createWork)
    .route("/", updateWork)
    .route("/", deleteWork)
    .route("/", restoreWork)
    .route("/", hardDeleteWork)
    .route("/", copyWorkContent)
    .route("/", getListContentCopySource)
    .route("/", getListCharacter)
    .route("/", getCharacter)
    .route("/", getListCharacterRelation)
    .route("/", createCharacterRelation)
    .route("/", updateCharacterRelation)
    .route("/", deleteCharacterRelation)
    .route("/", restoreCharacterRelation)
    .route("/", hardDeleteCharacterRelation)
    .route("/", getCharacterRelationGraph)
    .route("/", getListWord)
    .route("/", getListEvent)
    .route("/", getListTag)
    .route("/", getListIcon)
    .route("/", getListCharacterIcon)
    .route("/", getListGender)
    .route("/", getListReadingStatus)
    .route("/", getEvent)
    .route("/", createEvent)
    .route("/", deleteEvent)
    .route("/", updateEvent)
    .route("/", updateEventOrder)
    .route("/", restoreEvent)
    .route("/", hardDeleteEvent)
    .route("/", getWord)
    .route("/", createWord)
    .route("/", updateWord)
    .route("/", deleteWord)
    .route("/", restoreWord)
    .route("/", hardDeleteWord)
    .route("/", createCharacter)
    .route("/", updateCharacter)
    .route("/", deleteCharacter)
    .route("/", restoreCharacter)
    .route("/", hardDeleteCharacter)
    .route("/", createBook)
    .route("/", updateBook)
    .route("/", deleteBook)
    .route("/", restoreBook);

export { book };
