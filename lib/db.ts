import { openDB, DBSchema, IDBPDatabase } from "idb";

export interface Note {
  id: string;
  title: string;
  fullText: string;
  audioBlob?: Blob;
  duration: number;
  createdAt: Date;
  model: string;
}

interface WhisperNotesDB extends DBSchema {
  notes: {
    key: string;
    value: Note;
    indexes: { by_createdAt: Date };
  };
}

const DB_NAME = "whisper-notes-db";
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<WhisperNotesDB>> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<WhisperNotesDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore("notes", { keyPath: "id" });
        store.createIndex("by_createdAt", "createdAt");
      },
    });
  }
  return dbPromise;
}

export async function saveNote(
  note: Omit<Note, "id" | "createdAt">
): Promise<Note> {
  const db = await getDB();
  const newNote: Note = {
    ...note,
    id: crypto.randomUUID(),
    createdAt: new Date(),
  };
  await db.put("notes", newNote);
  return newNote;
}

export async function getAllNotes(): Promise<Note[]> {
  const db = await getDB();
  const notes = await db.getAll("notes");
  return notes.sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function deleteNote(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("notes", id);
}

export async function clearAllNotes(): Promise<void> {
  const db = await getDB();
  await db.clear("notes");
}
