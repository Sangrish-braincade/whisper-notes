"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { getAllNotes, deleteNote, Note } from "@/lib/db";
import NoteView from "./NoteView";

interface NotesListProps {
  refreshTrigger?: number;
}

function formatRelativeDate(d: Date) {
  const now = Date.now();
  const then = new Date(d).getTime();
  const diff = now - then;
  if (diff < 60_000) return "Just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  if (diff < 7 * 86_400_000) return `${Math.floor(diff / 86_400_000)}d ago`;
  return new Date(d).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function formatDuration(secs: number) {
  if (!secs) return "";
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

const MODEL_SHORT: Record<string, string> = {
  "Xenova/whisper-tiny.en": "tiny",
  "Xenova/whisper-base.en": "base",
  "Xenova/whisper-small.en": "small",
};

export default function NotesList({ refreshTrigger }: NotesListProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState("");
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadNotes = useCallback(async () => {
    const all = await getAllNotes();
    setNotes(all);
  }, []);

  useEffect(() => {
    loadNotes();
  }, [loadNotes, refreshTrigger]);

  const handleDelete = async (id: string) => {
    await deleteNote(id);
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleLongPressStart = (id: string) => {
    longPressTimer.current = setTimeout(() => {
      setDeletingId(id);
    }, 600);
  };

  const handleLongPressEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const filtered = notes.filter(
    (n) =>
      !search ||
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.fullText.toLowerCase().includes(search.toLowerCase())
  );

  if (selectedNote) {
    return (
      <NoteView
        note={selectedNote}
        onClose={() => setSelectedNote(null)}
        onDelete={(id) => {
          handleDelete(id);
          setSelectedNote(null);
        }}
      />
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Search bar */}
      <div className="px-4 pt-4 pb-3">
        <div className="relative">
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none"
          >
            <path
              fillRule="evenodd"
              d="M10.5 3.75a6.75 6.75 0 1 0 0 13.5 6.75 6.75 0 0 0 0-13.5zM2.25 10.5a8.25 8.25 0 1 1 14.59 5.28l4.69 4.69a.75.75 0 1 1-1.06 1.06l-4.69-4.69A8.25 8.25 0 0 1 2.25 10.5z"
            />
          </svg>
          <input
            type="search"
            placeholder="Search notes…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#A855F7]/40 transition-colors"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-4 pb-24">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 py-16 text-center">
            {notes.length === 0 ? (
              <>
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-8 h-8 text-white/20"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M12 2a4 4 0 0 0-4 4v6a4 4 0 0 0 8 0V6a4 4 0 0 0-4-4zm-2 4a2 2 0 1 1 4 0v6a2 2 0 1 1-4 0V6z"
                    />
                    <path d="M5 11a1 1 0 0 0-2 0 9 9 0 0 0 8 8.944V21H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-1.056A9 9 0 0 0 21 11a1 1 0 1 0-2 0 7 7 0 0 1-14 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-white/50 font-medium">No notes yet</p>
                  <p className="text-white/25 text-sm mt-1">
                    Record your first voice note to get started
                  </p>
                </div>
              </>
            ) : (
              <p className="text-white/40 text-sm">
                No notes match &ldquo;{search}&rdquo;
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((note) => (
              <div key={note.id} className="relative">
                {deletingId === note.id ? (
                  /* Delete confirmation overlay */
                  <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 flex items-center justify-between">
                    <p className="text-red-400 text-sm">Delete this note?</p>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setDeletingId(null)}
                        className="text-white/50 text-sm hover:text-white px-3 py-1"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          handleDelete(note.id);
                          setDeletingId(null);
                        }}
                        className="text-red-400 text-sm font-semibold px-3 py-1"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setSelectedNote(note)}
                    onMouseDown={() => handleLongPressStart(note.id)}
                    onMouseUp={handleLongPressEnd}
                    onMouseLeave={handleLongPressEnd}
                    onTouchStart={() => handleLongPressStart(note.id)}
                    onTouchEnd={handleLongPressEnd}
                    onTouchCancel={handleLongPressEnd}
                    className="w-full text-left bg-white/5 hover:bg-white/8 border border-white/8 rounded-2xl p-4 transition-colors active:bg-white/10"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-white font-medium text-sm leading-snug line-clamp-2 flex-1">
                        {note.title || "Untitled"}
                      </p>
                      <span className="text-white/30 text-xs whitespace-nowrap shrink-0 mt-0.5">
                        {formatRelativeDate(note.createdAt)}
                      </span>
                    </div>
                    <p className="text-white/40 text-xs mt-2 line-clamp-2 leading-relaxed">
                      {note.fullText}
                    </p>
                    <div className="flex items-center gap-3 mt-3">
                      {note.duration > 0 && (
                        <span className="text-white/25 text-xs">
                          {formatDuration(note.duration)}
                        </span>
                      )}
                      <span className="text-[#A855F7]/50 text-xs bg-[#A855F7]/10 px-2 py-0.5 rounded-full">
                        {MODEL_SHORT[note.model] ?? note.model}
                      </span>
                      <span className="text-white/20 text-xs ml-auto">
                        Hold to delete
                      </span>
                    </div>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
