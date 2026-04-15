import { pipeline, env } from "@xenova/transformers";

// Use browser cache, don't try local models
(env as any).allowLocalModels = false;
(env as any).useBrowserCache = true;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let transcriber: any = null;
let loadedModel: string | null = null;

self.onmessage = async (e: MessageEvent) => {
  const { type } = e.data;

  if (type === "load") {
    const modelId: string = e.data.model;
    if (loadedModel === modelId && transcriber) {
      self.postMessage({ type: "ready" });
      return;
    }
    try {
      transcriber = await pipeline(
        "automatic-speech-recognition",
        modelId,
        {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          progress_callback: (p: any) => {
            self.postMessage({ type: "progress", data: p });
          },
        }
      );
      loadedModel = modelId;
      self.postMessage({ type: "ready" });
    } catch (err) {
      self.postMessage({ type: "error", data: String(err) });
    }
  } else if (type === "transcribe") {
    if (!transcriber) {
      self.postMessage({ type: "error", data: "Model not loaded" });
      return;
    }
    try {
      const result = await transcriber(e.data.audio, {
        chunk_length_s: 30,
        stride_length_s: 5,
        language: "english",
        task: "transcribe",
      });
      self.postMessage({ type: "result", data: result.text });
    } catch (err) {
      self.postMessage({ type: "error", data: String(err) });
    }
  }
};
