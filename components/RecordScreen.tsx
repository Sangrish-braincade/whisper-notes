"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { saveNote } from "@/lib/db";

type AppState =
  | "loading-model"
  | "idle"
  | "recording"
  | "stopping"
  | "transcribing"
  | "done"
  | "error";

interface ProgressData {
  status: string;
  file?: string;
  progress?: number;
  loaded?: number;
  total?: number;
}

interface RecordScreenProps {
  selectedModel: string;
  onNoteSaved?: () => void;
}

const MODEL_LABELS: Record<string, string> = {
  "Xenova/whisper-tiny.en": "whisper-tiny.en",
  "Xenova/whisper-base.en": "whisper-base.en",
  "Xenova/whisper-small.en": "whisper-small.en",
};

export default function RecordScreen({
  selectedModel,
  onNoteSaved,
}: RecordScreenProps) {
  const [appState, setAppState] = useState<AppState>("loading-model");
  const [elapsed, setElapsed] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const workerRef = useRef<Worker | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const elapsedAtStopRef = useRef<number>(0);
  const mimeTypeRef = useRef<string>("audio/webm");

  // Initialize / reload worker when model changes
  useEffect(() => {
    setAppState("loading-model");
    setProgress(null);
    setError(null);

    if (workerRef.current) {
      workerRef.current.terminate();
    }

    const worker = new Worker(
      new URL("../lib/worker.ts", import.meta.url),
      { type: "module" }
    );
    workerRef.current = worker;

    worker.onmessage = (e: MessageEvent) => {
      const { type, data } = e.data;

      if (type === "progress") {
        const p: ProgressData = data;
        if (p.status === "progress" || p.status === "downloading") {
          setProgress(p);
        }
      } else if (type === "ready") {
        setProgress(null);
        setAppState("idle");
      } else if (type === "result") {
        setTranscript(data as string);
        setAppState("done");
      } else if (type === "error") {
        setError(data as string);
        setAppState("error");
      }
    };

    worker.postMessage({ type: "load", model: selectedModel });

    return () => {
      worker.terminate();
    };
  }, [selectedModel]);

  const startRecording = useCallback(async () => {
    setError(null);
    setTranscript("");
    setIsSaved(false);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, sampleRate: 16000 },
      });

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "";

      mimeTypeRef.current = mimeType;

      const mediaRecorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.start(250);
      setAppState("recording");
      startTimeRef.current = Date.now();
      setElapsed(0);

      timerRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 500);
    } catch (err) {
      setError(
        "Microphone access denied. Please allow microphone access and try again."
      );
      setAppState("idle");
    }
  }, []);

  const stopRecording = useCallback(async () => {
    if (!mediaRecorderRef.current) return;

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    elapsedAtStopRef.current = Math.floor(
      (Date.now() - startTimeRef.current) / 1000
    );
    setAppState("stopping");

    const recorder = mediaRecorderRef.current;

    await new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
      recorder.stop();
    });

    recorder.stream.getTracks().forEach((t) => t.stop());

    const blob = new Blob(audioChunksRef.current, {
      type: recorder.mimeType || "audio/webm",
    });

    setAppState("transcribing");

    try {
      const arrayBuffer = await blob.arrayBuffer();
      const ctx = new AudioContext({ sampleRate: 16000 });
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      const float32 = audioBuffer.getChannelData(0);
      await ctx.close();

      if (workerRef.current) {
        workerRef.current.postMessage(
          { type: "transcribe", audio: float32 },
          [float32.buffer]
        );
      }
    } catch (err) {
      setError(`Failed to process audio: ${String(err)}`);
      setAppState("idle");
    }
  }, []);

  const handleButton = useCallback(() => {
    if (appState === "idle" || appState === "done") {
      startRecording();
    } else if (appState === "recording") {
      stopRecording();
    }
  }, [appState, startRecording, stopRecording]);

  const handleSave = async () => {
    if (!transcript.trim() || isSaved) return;
    const title = transcript.trim().slice(0, 40);
    await saveNote({
      title,
      fullText: transcript.trim(),
      duration: elapsedAtStopRef.current,
      model: selectedModel,
    });
    setIsSaved(true);
    onNoteSaved?.();
  };

  const handleDiscard = () => {
    setTranscript("");
    setAppState("idle");
    setIsSaved(false);
    setError(null);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const isRecording = appState === "recording";
  const isProcessing =
    appState === "stopping" || appState === "transcribing";
  const isLoadingModel = appState === "loading-model";
  const canRecord = appState === "idle" || appState === "done";
  const showTranscript = appState === "done" || appState === "transcribing";

  return (
    <div className="flex flex-col items-center justify-between h-full px-6 py-8">
      {/* Model badge */}
      <div className="flex items-center gap-2 text-white/50 text-sm">
        <span className="w-2 h-2 rounded-full bg-[#A855F7] inline-block" />
        {MODEL_LABELS[selectedModel] ?? selectedModel}
      </div>

      {/* Center content */}
      <div className="flex flex-col items-center gap-6 w-full">
        {/* Model loading */}
        {isLoadingModel && (
          <div className="w-full max-w-xs">
            <p className="text-white/70 text-center text-sm mb-3">
              {progress?.status === "progress" || progress?.status === "downloading"
                ? `Downloading model…`
                : "Loading model…"}
            </p>
            <div className="w-full bg-white/10 rounded-full h-2">
              <div
                className="bg-[#A855F7] h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${
                    progress?.progress != null
                      ? Math.round(progress.progress * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
            {progress?.progress != null && (
              <p className="text-white/40 text-center text-xs mt-2">
                {Math.round(progress.progress * 100)}%
              </p>
            )}
            {progress?.file && (
              <p className="text-white/30 text-center text-xs mt-1 truncate">
                {progress.file.split("/").pop()}
              </p>
            )}
          </div>
        )}

        {/* Timer */}
        {(isRecording || appState === "stopping") && (
          <div className="text-center">
            <span className="text-6xl font-mono font-bold text-white tabular-nums">
              {formatTime(elapsed)}
            </span>
            <div className="flex items-center justify-center gap-2 mt-3">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-red-400 text-sm font-medium">
                Recording
              </span>
            </div>
          </div>
        )}

        {/* Transcribing spinner */}
        {appState === "transcribing" && (
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 border-4 border-[#A855F7]/30 border-t-[#A855F7] rounded-full animate-spin" />
            <p className="text-white/60 text-sm">Transcribing…</p>
          </div>
        )}

        {/* Record button */}
        {!isLoadingModel && !isProcessing && (
          <button
            onClick={handleButton}
            disabled={isLoadingModel || isProcessing}
            className={`relative w-28 h-28 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg select-none
              ${
                isRecording
                  ? "bg-red-500 hover:bg-red-600 shadow-red-500/40 scale-110"
                  : canRecord
                  ? "bg-[#7E3E9E] hover:bg-[#9B4FBF] shadow-[#7E3E9E]/50 active:scale-95"
                  : "bg-white/10 cursor-not-allowed"
              }`}
          >
            {isRecording ? (
              /* Stop square */
              <span className="w-10 h-10 bg-white rounded-md" />
            ) : (
              /* Mic icon */
              <svg
                viewBox="0 0 24 24"
                fill="white"
                className="w-12 h-12"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2a4 4 0 0 0-4 4v6a4 4 0 0 0 8 0V6a4 4 0 0 0-4-4zm-2 4a2 2 0 1 1 4 0v6a2 2 0 1 1-4 0V6z"
                />
                <path d="M5 11a1 1 0 0 0-2 0 9 9 0 0 0 8 8.944V21H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-1.056A9 9 0 0 0 21 11a1 1 0 1 0-2 0 7 7 0 0 1-14 0z" />
              </svg>
            )}
            {/* Pulse ring while recording */}
            {isRecording && (
              <span className="absolute inset-0 rounded-full bg-red-500/30 animate-ping" />
            )}
          </button>
        )}

        {/* Idle hint */}
        {appState === "idle" && (
          <p className="text-white/30 text-sm">Tap to start recording</p>
        )}

        {/* Error */}
        {appState === "error" && error && (
          <div className="w-full max-w-xs bg-red-500/10 border border-red-500/30 rounded-xl p-4">
            <p className="text-red-400 text-sm text-center">{error}</p>
            <button
              onClick={handleDiscard}
              className="mt-3 w-full text-red-400 text-sm underline"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* Transcript area */}
      {showTranscript && (
        <div className="w-full max-w-lg space-y-3">
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder={
              appState === "transcribing" ? "Transcribing…" : "Edit transcript…"
            }
            rows={5}
            className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder-white/30 text-sm resize-none focus:outline-none focus:border-[#A855F7]/50 transition-colors"
            disabled={appState === "transcribing"}
          />
          <div className="flex gap-3">
            <button
              onClick={handleDiscard}
              className="flex-1 py-3 rounded-xl border border-white/10 text-white/50 text-sm font-medium hover:border-white/20 hover:text-white/70 transition-colors"
            >
              Discard
            </button>
            <button
              onClick={handleSave}
              disabled={!transcript.trim() || isSaved}
              className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-all ${
                isSaved
                  ? "bg-green-600/30 text-green-400 border border-green-600/30"
                  : transcript.trim()
                  ? "bg-[#7E3E9E] hover:bg-[#9B4FBF] text-white shadow-lg shadow-[#7E3E9E]/30"
                  : "bg-white/5 text-white/20 cursor-not-allowed"
              }`}
            >
              {isSaved ? "✓ Saved" : "Save Note"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
