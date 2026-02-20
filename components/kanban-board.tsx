"use client";

import { KanbanColumn } from "@/components/kanban-column";
import { Badge } from "@/components/ui/badge";
import { Loader2, Sparkles, ArrowRight } from "lucide-react";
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
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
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
      {/* Header — fixed height */}
      <div className="flex items-center justify-between h-7 shrink-0">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-medium">Board</h2>
          <div className="w-20">
            {isAnalyzing && (
              <Badge variant="secondary" className="gap-1 text-[10px] h-5">
                <Loader2 className="h-3 w-3 animate-spin" />
                Analyzing
              </Badge>
            )}
          </div>
          {summary && (
            <span className="text-[11px] text-muted-foreground/70 hidden md:inline truncate max-w-[400px]">
              {summary}
            </span>
          )}
        </div>
        <span className="text-[10px] text-muted-foreground/50 tabular-nums shrink-0">
          {lastAnalyzedAt
            ? new Date(lastAnalyzedAt).toLocaleTimeString()
            : "\u00A0"}
        </span>
      </div>

      {/* Auto-moves — fixed slot, content fades only */}
      <div className="h-6 shrink-0 flex items-center overflow-hidden">
        {autoMoves.length > 0 && (
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground/60 truncate">
            <Sparkles className="h-3 w-3 text-blue-500/50 shrink-0" />
            {autoMoves.map((move, i) => (
              <span key={move.taskId} className="flex items-center gap-1 shrink-0">
                {i > 0 && <span className="text-border">|</span>}
                <code className="text-[9px] font-mono">{move.taskId}</code>
                <span>{STATUS_LABELS[move.from]}</span>
                <ArrowRight className="h-2.5 w-2.5" />
                <span>{STATUS_LABELS[move.to]}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Columns — fill remaining space */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 flex-1 min-h-0">
        <KanbanColumn status="todo" tasks={todoTasks} onDrop={onMoveTask} />
        <KanbanColumn status="in_progress" tasks={inProgressTasks} onDrop={onMoveTask} />
        <KanbanColumn status="done" tasks={doneTasks} onDrop={onMoveTask} />
      </div>
    </div>
  );
}
