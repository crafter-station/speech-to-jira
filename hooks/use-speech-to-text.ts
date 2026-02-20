"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useScribe } from "@elevenlabs/react";

async function fetchToken(): Promise<string> {
  const res = await fetch("/api/elevenlabs/token");
  if (!res.ok) throw new Error("Failed to get token");
  const data = await res.json();
  return data.token;
}

export type SpeechPhase = "idle" | "recording";

export function useSpeechToText() {
  const [phase, setPhase] = useState<SpeechPhase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const cachedTokenRef = useRef<string | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const scribe = useScribe({
    modelId: "scribe_v2_realtime",
    languageCode: undefined,
    onConnect: () => {
      setPhase("recording");
      setError(null);
    },
    onDisconnect: () => {},
    onError: (err) => {
      console.error("Scribe error:", err);
      setError("Recording error. Please try again.");
      setPhase("idle");
    },
  });

  const fullTranscript =
    scribe.committedTranscripts.map((s) => s.text).join(" ") +
    (scribe.partialTranscript ? " " + scribe.partialTranscript : "");

  const clearTimers = useCallback(() => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    setElapsedSeconds(0);
  }, []);

  const startRecording = useCallback(async () => {
    setError(null);

    try {
      let token = cachedTokenRef.current;
      if (!token) {
        token = await fetchToken();
      }
      cachedTokenRef.current = null;

      await scribe.connect({
        token,
        microphone: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      const startTime = Date.now();
      countdownRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        setElapsedSeconds(elapsed);
      }, 1000);

      // Pre-fetch next token
      fetchToken()
        .then((t) => {
          cachedTokenRef.current = t;
        })
        .catch(() => {});
    } catch (err) {
      console.error("Failed to start recording:", err);
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("Permission") || msg.includes("NotAllowed")) {
        setError("Could not access microphone. Check browser permissions.");
      } else if (msg.includes("token") || msg.includes("Token")) {
        setError("Error getting recording token. Please try again.");
      } else {
        setError(`Error starting: ${msg}`);
      }
      setPhase("idle");
    }
  }, [scribe, clearTimers]);

  const stopRecording = useCallback(() => {
    clearTimers();
    scribe.disconnect();
    setPhase("idle");
  }, [scribe, clearTimers]);

  const reset = useCallback(() => {
    clearTimers();
    scribe.disconnect();
    scribe.clearTranscripts();
    setPhase("idle");
    setError(null);
  }, [scribe, clearTimers]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  return {
    phase,
    fullTranscript,
    error,
    elapsedSeconds,
    isRecording: scribe.isConnected,
    committedTranscripts: scribe.committedTranscripts,
    partialTranscript: scribe.partialTranscript,
    startRecording,
    stopRecording,
    reset,
  };
}
