"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { BoardAnalysis } from "@/app/api/board/analyze/route";

export interface KanbanTask {
  id: string;
  title: string;
  description: string;
  status: "todo" | "in_progress" | "done";
  priority: "low" | "medium" | "high" | "critical";
  assignee: string | null;
}

export interface AutoMove {
  taskId: string;
  from: "todo" | "in_progress" | "done";
  to: "todo" | "in_progress" | "done";
  reason: string;
}

const POLL_INTERVAL = 10_000; // 10 seconds

export function useKanbanBoard(transcript: string, isRecording: boolean) {
  const [tasks, setTasks] = useState<KanbanTask[]>([]);
  const [autoMoves, setAutoMoves] = useState<AutoMove[]>([]);
  const [summary, setSummary] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastAnalyzedAt, setLastAnalyzedAt] = useState<number | null>(null);
  const [sessionRestored, setSessionRestored] = useState(false);

  // Refs so the polling loop always sees latest values without re-creating
  const transcriptRef = useRef(transcript);
  const tasksRef = useRef(tasks);
  const isAnalyzingRef = useRef(false);
  const lastAnalyzedTextRef = useRef("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Keep refs in sync
  useEffect(() => { transcriptRef.current = transcript; }, [transcript]);
  useEffect(() => { tasksRef.current = tasks; }, [tasks]);

  // Restore session on mount
  useEffect(() => {
    async function restoreSession() {
      try {
        const res = await fetch("/api/session");
        if (!res.ok) return;
        const data = await res.json();
        if (data.boardState?.tasks?.length) {
          setTasks(data.boardState.tasks);
          tasksRef.current = data.boardState.tasks;
          setSummary(data.boardState.summary || "");
          setSessionRestored(true);
        }
      } catch {
        // Silently fail
      }
    }
    restoreSession();
  }, []);

  // Core analysis — non-blocking, skips if already running
  const runAnalysis = useCallback(async () => {
    const text = transcriptRef.current.trim();

    // Skip if empty, already analyzing, or no new text
    if (!text || isAnalyzingRef.current || text === lastAnalyzedTextRef.current) {
      return;
    }

    isAnalyzingRef.current = true;
    setIsAnalyzing(true);
    lastAnalyzedTextRef.current = text;

    try {
      const res = await fetch("/api/board/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: text,
          currentBoard: tasksRef.current.length > 0 ? tasksRef.current : undefined,
        }),
      });

      if (!res.ok) throw new Error("Failed to analyze");

      const data: BoardAnalysis = await res.json();

      // Merge: preserve all existing "done" tasks (FIFO), then layer AI results
      const prevDone = tasksRef.current.filter((t) => t.status === "done");
      const newTaskIds = new Set(data.tasks.map((t) => t.id));
      // Keep done tasks the AI dropped, append at front (oldest first = FIFO)
      const preservedDone = prevDone.filter((t) => !newTaskIds.has(t.id));
      const merged = [...data.tasks, ...preservedDone.map((t) => ({ ...t, status: "done" as const }))];
      // Sort done tasks: existing done first (FIFO order), then newly done
      const doneOrder = prevDone.map((t) => t.id);
      merged.sort((a, b) => {
        if (a.status === "done" && b.status === "done") {
          const ai = doneOrder.indexOf(a.id);
          const bi = doneOrder.indexOf(b.id);
          // both in previous done list → keep FIFO
          if (ai !== -1 && bi !== -1) return ai - bi;
          // existing done before newly done
          if (ai !== -1) return -1;
          if (bi !== -1) return 1;
          return 0;
        }
        return 0;
      });

      setTasks(merged);
      tasksRef.current = merged;
      setSummary(data.summary);
      setAutoMoves(data.autoMoves);
      setLastAnalyzedAt(Date.now());
    } catch (err) {
      console.error("Analysis failed:", err);
    } finally {
      isAnalyzingRef.current = false;
      setIsAnalyzing(false);
    }
  }, []);

  // Start/stop the 5s polling loop when recording starts/stops
  useEffect(() => {
    if (isRecording) {
      // Fire immediately once there's text, then every 5s
      const id = setInterval(() => {
        runAnalysis();
      }, POLL_INTERVAL);
      intervalRef.current = id;

      return () => {
        clearInterval(id);
        intervalRef.current = null;
      };
    }

    // Recording just stopped — do one final analysis
    if (transcriptRef.current.trim() && transcriptRef.current.trim() !== lastAnalyzedTextRef.current) {
      runAnalysis();
    }

    return undefined;
  }, [isRecording, runAnalysis]);

  const moveTask = useCallback((taskId: string, newStatus: KanbanTask["status"]) => {
    setTasks((prev) => {
      const next = prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t));
      tasksRef.current = next;
      return next;
    });
  }, []);

  const clearBoard = useCallback(() => {
    setTasks([]);
    tasksRef.current = [];
    setAutoMoves([]);
    setSummary("");
    setLastAnalyzedAt(null);
    lastAnalyzedTextRef.current = "";
  }, []);

  return {
    tasks,
    autoMoves,
    summary,
    isAnalyzing,
    lastAnalyzedAt,
    sessionRestored,
    moveTask,
    clearBoard,
    analyzeTranscript: runAnalysis,
  };
}
