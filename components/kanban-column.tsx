"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import type { KanbanTask } from "@/hooks/use-kanban-board";
import { GripVertical } from "lucide-react";
import { motion, LayoutGroup } from "framer-motion";

const STATUS_CONFIG = {
  todo: {
    label: "Todo",
    accentColor: "#666670",
    bgColor: "bg-muted/20",
    borderActive: "border-[#666670]/40",
  },
  in_progress: {
    label: "In Progress",
    accentColor: "#2a3fff",
    bgColor: "bg-[#2a3fff]/5",
    borderActive: "border-[#2a3fff]/40",
  },
  done: {
    label: "Done",
    accentColor: "#33cc66",
    bgColor: "bg-[#33cc66]/5",
    borderActive: "border-[#33cc66]/40",
  },
};

const PRIORITY_STYLES = {
  low: "border-muted-foreground/20 text-muted-foreground",
  medium: "border-[#cccc44]/30 text-[#cccc44]",
  high: "border-[#cc8822]/30 text-[#cc8822]",
  critical: "border-[#cc2233]/30 text-[#cc2233]",
};

interface KanbanColumnProps {
  status: KanbanTask["status"];
  tasks: KanbanTask[];
  onDrop: (taskId: string, newStatus: KanbanTask["status"]) => void;
}

export function KanbanColumn({ status, tasks, onDrop }: KanbanColumnProps) {
  const config = STATUS_CONFIG[status];
  const [dragOver, setDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const taskId = e.dataTransfer.getData("text/plain");
    if (taskId) onDrop(taskId, status);
  };

  return (
    <div className="flex flex-col flex-1 min-w-0 min-h-0">
      {/* Column header */}
      <div className="flex items-center gap-2 mb-2 px-1 h-5 shrink-0">
        <div
          className="h-2 w-2 shrink-0"
          style={{ backgroundColor: config.accentColor }}
        />
        <span className="text-[10px] font-mono font-medium tracking-widest uppercase text-muted-foreground">
          {config.label}
        </span>
        <span
          className="text-[10px] font-mono ml-auto tabular-nums"
          style={{ color: config.accentColor }}
        >
          {tasks.length}
        </span>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex-1 ${config.bgColor} border p-1.5 overflow-y-auto scrollbar-thin transition-colors duration-150 ${
          dragOver
            ? `${config.borderActive} bg-foreground/[0.03]`
            : "border-border"
        }`}
      >
        <LayoutGroup>
          {tasks.length === 0 && (
            <p className="text-[9px] text-muted-foreground/25 text-center py-12 select-none font-mono uppercase tracking-widest">
              Empty
            </p>
          )}
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} status={status} />
          ))}
        </LayoutGroup>
      </div>
    </div>
  );
}

function TaskCard({
  task,
  status,
}: {
  task: KanbanTask;
  status: KanbanTask["status"];
}) {
  const config = STATUS_CONFIG[status];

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
      onDragStart={
        handleDragStart as unknown as (
          event: MouseEvent | TouchEvent | PointerEvent
        ) => void
      }
      className="bg-card border border-border p-2.5 mb-1.5 cursor-grab active:cursor-grabbing hover:bg-card/80 transition-colors group"
      style={{ borderLeftColor: config.accentColor, borderLeftWidth: "2px" }}
    >
      <div className="flex items-start gap-1.5">
        <GripVertical className="h-3.5 w-3.5 text-muted-foreground/20 mt-0.5 shrink-0 group-hover:text-muted-foreground/50 transition-colors" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-[9px] text-muted-foreground/40 font-mono">
              {task.id}
            </span>
            <span
              className={`text-[9px] px-1 py-px font-mono border ${PRIORITY_STYLES[task.priority]}`}
            >
              {task.priority}
            </span>
          </div>
          <p className="text-[12px] font-medium leading-snug text-foreground/90">
            {task.title}
          </p>
          <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
            {task.description}
          </p>
          {task.assignee && (
            <Badge
              variant="outline"
              className="text-[9px] h-4 px-1 mt-1.5 border-border font-mono"
            >
              {task.assignee}
            </Badge>
          )}
        </div>
      </div>
    </motion.div>
  );
}
