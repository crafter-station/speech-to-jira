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

  // Auto-scroll to bottom when transcript updates
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [fullTranscript, partialTranscript]);

  return (
    <div className="border border-border/60 bg-card/50">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-border/40">
        <Button
          variant={isRecording ? "destructive" : "default"}
          size="sm"
          className="h-7 gap-1.5 px-2.5 text-xs"
          onClick={isRecording ? onStop : onStart}
        >
          {isRecording ? (
            <>
              <Square className="h-3 w-3" />
              Stop
            </>
          ) : (
            <>
              <Mic className="h-3 w-3" />
              Record
            </>
          )}
        </Button>

        {isRecording && (
          <div className="flex items-center gap-2">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500" />
            </span>
            <span className="text-[11px] font-mono text-muted-foreground">
              {formatTime(elapsedSeconds)}
            </span>
          </div>
        )}

        {phase === "idle" && !fullTranscript && (
          <span className="text-[11px] text-muted-foreground">
            Ready to record
          </span>
        )}

        {error && (
          <span className="text-[11px] text-destructive">{error}</span>
        )}

        <div className="ml-auto flex items-center gap-1">
          {fullTranscript && !isRecording && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={onReset}
            >
              <RotateCcw className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>

      {/* Transcript area — fixed height, auto-scroll */}
      <div
        ref={scrollRef}
        className="h-[100px] overflow-y-auto px-3 py-2 scrollbar-thin"
      >
        {!fullTranscript && !partialTranscript ? (
          <p className="text-[11px] text-muted-foreground/50 select-none">
            Transcript will appear here...
          </p>
        ) : (
          <p className="text-[12px] leading-relaxed text-foreground/70 font-mono">
            {fullTranscript}
            {partialTranscript && (
              <span className="text-foreground/40">{" "}{partialTranscript}</span>
            )}
            {isRecording && (
              <span className="inline-block w-[2px] h-[13px] bg-foreground/40 ml-0.5 animate-pulse align-text-bottom" />
            )}
          </p>
        )}
      </div>
    </div>
  );
}
