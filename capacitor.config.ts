import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.whisper.notes",
  appName: "Whisper Notes",
  webDir: "out",
  server: {
    // Use https scheme so Service Workers and cache APIs work in the WebView
    androidScheme: "https",
  },
  android: {
    minWebViewVersion: 87,
  },
};

export default config;
