"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import type { KanbanTask } from "@/hooks/use-kanban-board";
import { CircleDot, Loader2, CheckCircle2, GripVertical } from "lucide-react";
import { motion, LayoutGroup } from "framer-motion";

const STATUS_CONFIG = {
  todo: {
    label: "To Do",
    icon: CircleDot,
    color: "text-muted-foreground",
    bgColor: "bg-muted/30",
  },
  in_progress: {
    label: "In Progress",
    icon: Loader2,
    color: "text-blue-500",
    bgColor: "bg-blue-500/5",
  },
  done: {
    label: "Done",
    icon: CheckCircle2,
    color: "text-green-500",
    bgColor: "bg-green-500/5",
  },
};

const PRIORITY_COLORS = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-yellow-500/15 text-yellow-500",
  high: "bg-orange-500/15 text-orange-500",
  critical: "bg-red-500/15 text-red-500",
};

interface KanbanColumnProps {
  status: KanbanTask["status"];
  tasks: KanbanTask[];
  onDrop: (taskId: string, newStatus: KanbanTask["status"]) => void;
}

export function KanbanColumn({ status, tasks, onDrop }: KanbanColumnProps) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;
  const [dragOver, setDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const taskId = e.dataTransfer.getData("text/plain");
    if (taskId) {
      onDrop(taskId, status);
    }
  };

  return (
    <div className="flex flex-col flex-1 min-w-0 min-h-0">
      {/* Column header — fixed height */}
      <div className="flex items-center gap-2 mb-2 px-1 h-5 shrink-0">
        <Icon className={`h-3.5 w-3.5 ${config.color}`} />
        <span className="text-xs font-medium tracking-wide uppercase text-muted-foreground">
          {config.label}
        </span>
        <span className="text-[10px] text-muted-foreground/60 ml-auto tabular-nums">
          {tasks.length}
        </span>
      </div>

      {/* Drop zone — fills remaining height */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex-1 ${config.bgColor} border p-1.5 overflow-y-auto transition-colors duration-150 ${
          dragOver ? "border-foreground/20 bg-foreground/5" : "border-border/30"
        }`}
      >
        <LayoutGroup>
          {tasks.length === 0 && (
            <p className="text-[10px] text-muted-foreground/40 text-center py-10 select-none">
              Drop tasks here
            </p>
          )}
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </LayoutGroup>
      </div>
    </div>
  );
}

function TaskCard({ task }: { task: KanbanTask }) {
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData("text/plain", task.id);
    e.dataTransfer.effectAllowed = "move";
  };

  return (
    <motion.div
      layout="position"
      layoutId={task.id}
      initial={false}
      animate={{ opacity: 1 }}
      transition={{ layout: { duration: 0.2, ease: "easeOut" } }}
      draggable
      onDragStart={handleDragStart as unknown as (event: MouseEvent | TouchEvent | PointerEvent) => void}
      className="bg-card border border-border/50 p-2.5 mb-1.5 cursor-grab active:cursor-grabbing hover:border-border/80 transition-colors group"
    >
      <div className="flex items-start gap-1.5">
        <GripVertical className="h-3.5 w-3.5 text-muted-foreground/30 mt-0.5 shrink-0 group-hover:text-muted-foreground/60 transition-colors" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-[9px] text-muted-foreground/60 font-mono">
              {task.id}
            </span>
            <span
              className={`text-[9px] px-1 py-px font-medium ${PRIORITY_COLORS[task.priority]}`}
            >
              {task.priority}
            </span>
          </div>
          <p className="text-[12px] font-medium leading-snug text-foreground/90">
            {task.title}
          </p>
          <p className="text-[10px] text-muted-foreground/70 mt-1 line-clamp-2 leading-relaxed">
            {task.description}
          </p>
          {task.assignee && (
            <Badge
              variant="outline"
              className="text-[9px] h-4 px-1 mt-1.5 border-border/40"
            >
              {task.assignee}
            </Badge>
          )}
        </div>
      </div>
    </motion.div>
  );
}
