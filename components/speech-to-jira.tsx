"use client";

import { useSpeechToText } from "@/hooks/use-speech-to-text";
import { useKanbanBoard } from "@/hooks/use-kanban-board";
import { SpeechRecorder } from "@/components/speech-recorder";
import { KanbanBoard } from "@/components/kanban-board";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

export function SpeechToJira() {
  const speech = useSpeechToText();
  const board = useKanbanBoard(speech.fullTranscript, speech.isRecording);

  const handleReset = () => {
    speech.reset();
    board.clearBoard();
  };

  return (
    <div className="flex flex-col gap-3 h-full">
      {/* Recorder + clear — fixed row height */}
      <div className="flex items-start gap-2 shrink-0">
        <div className="flex-1">
          <SpeechRecorder
            phase={speech.phase}
            fullTranscript={speech.fullTranscript}
            partialTranscript={speech.partialTranscript}
            error={speech.error}
            elapsedSeconds={speech.elapsedSeconds}
            isRecording={speech.isRecording}
            onStart={speech.startRecording}
            onStop={speech.stopRecording}
            onReset={speech.reset}
          />
        </div>
        <Button
          variant="ghost"
          size="sm"
          className={`h-7 gap-1.5 text-[11px] text-muted-foreground transition-opacity ${
            board.tasks.length > 0 ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
          onClick={handleReset}
        >
          <Trash2 className="h-3 w-3" />
          Clear
        </Button>
      </div>

      {/* Board — fills remaining space */}
      <KanbanBoard
        tasks={board.tasks}
        autoMoves={board.autoMoves}
        summary={board.summary}
        isAnalyzing={board.isAnalyzing}
        lastAnalyzedAt={board.lastAnalyzedAt}
        onMoveTask={board.moveTask}
      />
    </div>
  );
}
