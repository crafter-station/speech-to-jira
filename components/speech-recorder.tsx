"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Mic, Square, RotateCcw } from "lucide-react";
import type { SpeechPhase } from "@/hooks/use-speech-to-text";

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

interface SpeechRecorderProps {
  phase: SpeechPhase;
  fullTranscript: string;
  partialTranscript: string | undefined;
  error: string | null;
  elapsedSeconds: number;
  isRecording: boolean;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
}

export function SpeechRecorder({
  phase,
  fullTranscript,
  partialTranscript,
  error,
  elapsedSeconds,
  isRecording,
  onStart,
  onStop,
  onReset,
}: SpeechRecorderProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [fullTranscript, partialTranscript]);

  return (
    <div className="border border-border bg-card">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-border">
        <Button
          variant={isRecording ? "destructive" : "default"}
          size="sm"
          className={`h-7 gap-1.5 px-3 text-xs font-mono uppercase tracking-wider ${
            isRecording ? "rec-pulse" : ""
          }`}
          onClick={isRecording ? onStop : onStart}
        >
          {isRecording ? (
            <>
              <Square className="h-2.5 w-2.5" />
              Stop
            </>
          ) : (
            <>
              <Mic className="h-3 w-3" />
              Rec
            </>
          )}
        </Button>

        {isRecording && (
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-1.5 bg-[#cc2233]" />
            <span className="text-[11px] font-mono text-[#cc2233] tabular-nums">
              {formatTime(elapsedSeconds)}
            </span>
          </div>
        )}

        {phase === "idle" && !fullTranscript && (
          <span className="text-[10px] text-muted-foreground font-mono">
            READY
          </span>
        )}

        {error && (
          <span className="text-[10px] text-[#cc2233] font-mono">{error}</span>
        )}

        <div className="ml-auto flex items-center gap-1">
          {fullTranscript && !isRecording && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
              onClick={onReset}
            >
              <RotateCcw className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>

      {/* Transcript area */}
      <div
        ref={scrollRef}
        className="h-[100px] overflow-y-auto px-3 py-2 scrollbar-thin"
      >
        {!fullTranscript && !partialTranscript ? (
          <p className="text-[10px] text-muted-foreground/30 select-none font-mono uppercase">
            Transcript output...
          </p>
        ) : (
          <p className="text-[12px] leading-relaxed text-foreground/60 font-mono">
            {fullTranscript}
            {partialTranscript && (
              <span className="text-[#2a3fff]/60">{" "}{partialTranscript}</span>
            )}
            {isRecording && (
              <span className="inline-block w-[6px] h-[12px] bg-[#2a3fff] ml-1 animate-pulse align-text-bottom" />
            )}
          </p>
        )}
      </div>
    </div>
  );
}
