"use client";

import { Note } from "@/lib/db";

interface NoteViewProps {
  note: Note;
  onClose: () => void;
  onDelete: (id: string) => void;
}

const MODEL_SHORT: Record<string, string> = {
  "Xenova/whisper-tiny.en": "tiny.en",
  "Xenova/whisper-base.en": "base.en",
  "Xenova/whisper-small.en": "small.en",
};

function formatDuration(secs: number) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
}

function formatDate(d: Date) {
  return new Date(d).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function NoteView({ note, onClose, onDelete }: NoteViewProps) {
  const handleDelete = () => {
    if (confirm("Delete this note?")) {
      onDelete(note.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-[#0D0D1A] flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-safe pt-4 pb-4 border-b border-white/10">
        <button
          onClick={onClose}
          className="p-2 -ml-2 text-white/60 hover:text-white transition-colors"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
            <path
              fillRule="evenodd"
              d="M11.03 3.97a.75.75 0 0 1 0 1.06l-6.22 6.22H21a.75.75 0 0 1 0 1.5H4.81l6.22 6.22a.75.75 0 1 1-1.06 1.06l-7.5-7.5a.75.75 0 0 1 0-1.06l7.5-7.5a.75.75 0 0 1 1.06 0z"
            />
          </svg>
        </button>
        <h1 className="flex-1 text-white font-semibold text-lg truncate">
          {note.title || "Untitled"}
        </h1>
        <button
          onClick={handleDelete}
          className="p-2 -mr-2 text-white/40 hover:text-red-400 transition-colors"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
            <path
              fillRule="evenodd"
              d="M16.5 4.478v.227a48.816 48.816 0 0 1 3.878.512.75.75 0 1 1-.256 1.478l-.209-.035-1.005 13.07a3 3 0 0 1-2.991 2.77H8.084a3 3 0 0 1-2.991-2.77L4.087 6.66l-.209.035a.75.75 0 0 1-.256-1.478A48.567 48.567 0 0 1 7.5 4.705v-.227c0-1.564 1.213-2.9 2.816-2.951a52.662 52.662 0 0 1 3.369 0c1.603.051 2.815 1.387 2.815 2.951zm-6.136-1.452a51.196 51.196 0 0 1 3.273 0C14.39 3.05 15 3.684 15 4.478v.113a49.488 49.488 0 0 0-6 0v-.113c0-.794.609-1.428 1.364-1.452zm-.355 5.945a.75.75 0 1 0-1.5.058l.347 9a.75.75 0 1 0 1.499-.058l-.346-9zm5.48.058a.75.75 0 1 0-1.498-.058l-.347 9a.75.75 0 0 0 1.5.058l.345-9z"
            />
          </svg>
        </button>
      </div>

      {/* Metadata */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5 flex-wrap">
        <span className="text-white/40 text-xs flex items-center gap-1">
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
            <path
              fillRule="evenodd"
              d="M6.75 2.25A.75.75 0 0 1 7.5 3v1.5h9V3A.75.75 0 0 1 18 3v1.5h.75a3 3 0 0 1 3 3v11.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3H6V3a.75.75 0 0 1 .75-.75zm13.5 9a1.5 1.5 0 0 0-1.5-1.5H5.25a1.5 1.5 0 0 0-1.5 1.5v7.5a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5v-7.5z"
            />
          </svg>
          {formatDate(note.createdAt)}
        </span>
        {note.duration > 0 && (
          <span className="text-white/40 text-xs flex items-center gap-1">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
              <path
                fillRule="evenodd"
                d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6z"
              />
            </svg>
            {formatDuration(note.duration)}
          </span>
        )}
        <span className="text-[#A855F7]/60 text-xs bg-[#A855F7]/10 px-2 py-0.5 rounded-full">
          {MODEL_SHORT[note.model] ?? note.model}
        </span>
      </div>

      {/* Full transcript */}
      <div className="flex-1 overflow-y-auto px-4 py-5">
        <p className="text-white/90 text-base leading-relaxed whitespace-pre-wrap">
          {note.fullText}
        </p>
      </div>
    </div>
  );
}
