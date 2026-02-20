"use client";

import { useSpeechToText } from "@/hooks/use-speech-to-text";
import { useKanbanBoard } from "@/hooks/use-kanban-board";
import { SpeechRecorder } from "@/components/speech-recorder";
import { KanbanBoard } from "@/components/kanban-board";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

export function SpeechToJira() {
  const speech = useSpeechToText();
  const board = useKanbanBoard(speech.fullTranscript, speech.isRecording);

  const handleReset = () => {
    speech.reset();
    board.clearBoard();
  };

  return (
    <div className="flex flex-col gap-3 h-full">
      {/* Recorder + clear */}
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
          className={`h-7 w-7 p-0 text-muted-foreground/40 hover:text-[#cc2233] transition-all ${
            board.tasks.length > 0
              ? "opacity-100"
              : "opacity-0 pointer-events-none"
          }`}
          onClick={handleReset}
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* Board */}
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
