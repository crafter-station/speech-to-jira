"use client";

import { KanbanColumn } from "@/components/kanban-column";
import { Loader2, ArrowRight } from "lucide-react";
import type { KanbanTask, AutoMove } from "@/hooks/use-kanban-board";

interface KanbanBoardProps {
  tasks: KanbanTask[];
  autoMoves: AutoMove[];
  summary: string;
  isAnalyzing: boolean;
  lastAnalyzedAt: number | null;
  onMoveTask: (taskId: string, newStatus: KanbanTask["status"]) => void;
}

const STATUS_LABELS: Record<KanbanTask["status"], string> = {
  todo: "TODO",
  in_progress: "WIP",
  done: "DONE",
};

export function KanbanBoard({
  tasks,
  autoMoves,
  summary,
  isAnalyzing,
  lastAnalyzedAt,
  onMoveTask,
}: KanbanBoardProps) {
  const todoTasks = tasks.filter((t) => t.status === "todo");
  const inProgressTasks = tasks.filter((t) => t.status === "in_progress");
  const doneTasks = tasks.filter((t) => t.status === "done");

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Header */}
      <div className="flex items-center justify-between h-7 shrink-0">
        <div className="flex items-center gap-3">
          <h2 className="text-[11px] font-mono font-medium uppercase tracking-widest text-muted-foreground">
            Board
          </h2>
          <div className="w-16">
            {isAnalyzing && (
              <Loader2 className="h-3 w-3 animate-spin text-[#2a3fff]" />
            )}
          </div>
          {summary && (
            <span className="text-[10px] text-muted-foreground/50 hidden md:inline truncate max-w-[500px] font-mono">
              {summary}
            </span>
          )}
        </div>
        <span className="text-[9px] text-muted-foreground/30 tabular-nums font-mono shrink-0">
          {lastAnalyzedAt
            ? new Date(lastAnalyzedAt).toLocaleTimeString()
            : "\u00A0"}
        </span>
      </div>

      {/* Auto-moves strip */}
      <div className="h-5 shrink-0 flex items-center overflow-hidden">
        {autoMoves.length > 0 && (
          <div className="flex items-center gap-2 text-[9px] font-mono text-muted-foreground/40 truncate">
            <span className="text-[#2a3fff]/50">AUTO</span>
            {autoMoves.map((move, i) => (
              <span key={move.taskId} className="flex items-center gap-1 shrink-0">
                {i > 0 && <span className="text-border">|</span>}
                <code>{move.taskId}</code>
                <span>{STATUS_LABELS[move.from]}</span>
                <ArrowRight className="h-2 w-2" />
                <span>{STATUS_LABELS[move.to]}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 flex-1 min-h-0">
        <KanbanColumn status="todo" tasks={todoTasks} onDrop={onMoveTask} />
        <KanbanColumn
          status="in_progress"
          tasks={inProgressTasks}
          onDrop={onMoveTask}
        />
        <KanbanColumn status="done" tasks={doneTasks} onDrop={onMoveTask} />
      </div>
    </div>
  );
}
