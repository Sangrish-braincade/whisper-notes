"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import BottomNav from "@/components/BottomNav";

// Dynamically import heavy client-only components to avoid SSR issues
const RecordScreen = dynamic(() => import("@/components/RecordScreen"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="w-8 h-8 border-2 border-[#A855F7]/30 border-t-[#A855F7] rounded-full animate-spin" />
    </div>
  ),
});

const NotesList = dynamic(() => import("@/components/NotesList"), {
  ssr: false,
});

const SettingsScreen = dynamic(() => import("@/components/SettingsScreen"), {
  ssr: false,
});

type Tab = "record" | "notes" | "settings";

const DEFAULT_MODEL = "Xenova/whisper-base.en";
const MODEL_STORAGE_KEY = "whisper-notes-model";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("record");
  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL);
  const [notesRefreshKey, setNotesRefreshKey] = useState(0);

  // Register service worker
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // SW is optional
      });
    }
  }, []);

  // Persist model preference
  useEffect(() => {
    const stored = localStorage.getItem(MODEL_STORAGE_KEY);
    if (stored) setSelectedModel(stored);
  }, []);

  const handleModelChange = (model: string) => {
    setSelectedModel(model);
    localStorage.setItem(MODEL_STORAGE_KEY, model);
  };

  const handleNoteSaved = () => {
    setNotesRefreshKey((k) => k + 1);
  };

  const TAB_TITLES: Record<Tab, string> = {
    record: "Whisper Notes",
    notes: "Notes",
    settings: "Settings",
  };

  return (
    <div className="flex flex-col h-full max-w-lg mx-auto">
      {/* Header */}
      <header
        className="flex items-center px-5 border-b border-white/8 bg-[#0D0D1A]/95 backdrop-blur-md shrink-0"
        style={{
          paddingTop: "max(env(safe-area-inset-top, 0px), 14px)",
          paddingBottom: "14px",
        }}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#7E3E9E] flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="white" className="w-4 h-4">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2a4 4 0 0 0-4 4v6a4 4 0 0 0 8 0V6a4 4 0 0 0-4-4zm-2 4a2 2 0 1 1 4 0v6a2 2 0 1 1-4 0V6z"
              />
              <path d="M5 11a1 1 0 0 0-2 0 9 9 0 0 0 8 8.944V21H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-1.056A9 9 0 0 0 21 11a1 1 0 1 0-2 0 7 7 0 0 1-14 0z" />
            </svg>
          </div>
          <h1 className="text-white font-semibold text-lg tracking-tight">
            {TAB_TITLES[activeTab]}
          </h1>
        </div>
      </header>

      {/* Tab panels — keep RecordScreen mounted to preserve worker state */}
      <main className="flex-1 overflow-hidden relative">
        <div
          className={`absolute inset-0 transition-opacity duration-150 ${
            activeTab === "record"
              ? "opacity-100 z-10"
              : "opacity-0 z-0 pointer-events-none"
          }`}
        >
          <RecordScreen
            selectedModel={selectedModel}
            onNoteSaved={handleNoteSaved}
          />
        </div>

        <div
          className={`absolute inset-0 transition-opacity duration-150 ${
            activeTab === "notes"
              ? "opacity-100 z-10"
              : "opacity-0 z-0 pointer-events-none"
          }`}
        >
          <NotesList refreshTrigger={notesRefreshKey} />
        </div>

        <div
          className={`absolute inset-0 transition-opacity duration-150 overflow-y-auto ${
            activeTab === "settings"
              ? "opacity-100 z-10"
              : "opacity-0 z-0 pointer-events-none"
          }`}
        >
          <SettingsScreen
            selectedModel={selectedModel}
            onModelChange={handleModelChange}
          />
        </div>
      </main>

      {/* Bottom nav */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
