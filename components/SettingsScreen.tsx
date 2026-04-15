"use client";

import { clearAllNotes } from "@/lib/db";

interface SettingsScreenProps {
  selectedModel: string;
  onModelChange: (model: string) => void;
}

const MODELS = [
  {
    id: "Xenova/whisper-tiny.en",
    label: "Tiny (39 MB)",
    description: "Fastest, least accurate",
    badge: "Fast",
    badgeColor: "text-emerald-400 bg-emerald-400/10",
  },
  {
    id: "Xenova/whisper-base.en",
    label: "Base (77 MB)",
    description: "Balanced speed & accuracy",
    badge: "Default",
    badgeColor: "text-[#A855F7] bg-[#A855F7]/10",
  },
  {
    id: "Xenova/whisper-small.en",
    label: "Small (244 MB)",
    description: "Most accurate, slower",
    badge: "Accurate",
    badgeColor: "text-amber-400 bg-amber-400/10",
  },
];

export default function SettingsScreen({
  selectedModel,
  onModelChange,
}: SettingsScreenProps) {
  const handleClearAll = async () => {
    if (confirm("Delete all notes? This cannot be undone.")) {
      await clearAllNotes();
    }
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-24">
      <div className="px-4 pt-6 space-y-6">
        {/* Model selector */}
        <section>
          <h2 className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-3 px-1">
            Transcription Model
          </h2>
          <div className="space-y-2">
            {MODELS.map((model) => {
              const isSelected = selectedModel === model.id;
              return (
                <button
                  key={model.id}
                  onClick={() => onModelChange(model.id)}
                  className={`w-full text-left rounded-2xl p-4 border transition-all ${
                    isSelected
                      ? "bg-[#7E3E9E]/20 border-[#A855F7]/40"
                      : "bg-white/5 border-white/8 hover:border-white/15"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                          isSelected
                            ? "border-[#A855F7] bg-[#A855F7]"
                            : "border-white/20"
                        }`}
                      >
                        {isSelected && (
                          <div className="w-2 h-2 rounded-full bg-white" />
                        )}
                      </div>
                      <div>
                        <p
                          className={`font-medium text-sm ${
                            isSelected ? "text-white" : "text-white/70"
                          }`}
                        >
                          {model.label}
                        </p>
                        <p className="text-white/35 text-xs mt-0.5">
                          {model.description}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${model.badgeColor}`}
                    >
                      {model.badge}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
          <p className="text-white/25 text-xs px-1 mt-3">
            Models are downloaded once and cached in your browser. Switching
            models will re-download if not already cached.
          </p>
        </section>

        {/* Data */}
        <section>
          <h2 className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-3 px-1">
            Data
          </h2>
          <button
            onClick={handleClearAll}
            className="w-full text-left rounded-2xl p-4 bg-red-500/8 border border-red-500/20 hover:bg-red-500/12 transition-colors"
          >
            <p className="text-red-400 font-medium text-sm">Clear All Notes</p>
            <p className="text-red-400/50 text-xs mt-0.5">
              Permanently delete all saved notes
            </p>
          </button>
        </section>

        {/* About */}
        <section>
          <h2 className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-3 px-1">
            About
          </h2>
          <div className="rounded-2xl bg-white/5 border border-white/8 p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#7E3E9E] flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="white" className="w-6 h-6">
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M12 2a4 4 0 0 0-4 4v6a4 4 0 0 0 8 0V6a4 4 0 0 0-4-4zm-2 4a2 2 0 1 1 4 0v6a2 2 0 1 1-4 0V6z"
                  />
                  <path d="M5 11a1 1 0 0 0-2 0 9 9 0 0 0 8 8.944V21H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-1.056A9 9 0 0 0 21 11a1 1 0 1 0-2 0 7 7 0 0 1-14 0z" />
                </svg>
              </div>
              <div>
                <p className="text-white font-semibold">Whisper Notes</p>
                <p className="text-white/40 text-xs">Version 1.0</p>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <div className="flex items-start gap-2">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-4 h-4 text-[#A855F7] mt-0.5 shrink-0"
                >
                  <path
                    fillRule="evenodd"
                    d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25z"
                  />
                </svg>
                <p className="text-white/50 text-xs leading-relaxed">
                  <span className="text-white/70">On-device transcription</span>{" "}
                  — your audio never leaves your device
                </p>
              </div>
              <div className="flex items-start gap-2">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-4 h-4 text-[#A855F7] mt-0.5 shrink-0"
                >
                  <path
                    fillRule="evenodd"
                    d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25z"
                  />
                </svg>
                <p className="text-white/50 text-xs leading-relaxed">
                  <span className="text-white/70">Powered by Whisper</span>{" "}
                  via Transformers.js — runs entirely in your browser
                </p>
              </div>
              <div className="flex items-start gap-2">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-4 h-4 text-[#A855F7] mt-0.5 shrink-0"
                >
                  <path
                    fillRule="evenodd"
                    d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25z"
                  />
                </svg>
                <p className="text-white/50 text-xs leading-relaxed">
                  <span className="text-white/70">Notes stored locally</span>{" "}
                  in your browser&apos;s IndexedDB — no account required
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
