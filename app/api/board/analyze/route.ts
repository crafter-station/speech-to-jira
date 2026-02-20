import { createGateway, generateObject } from "ai";
import { z } from "zod";
import { checkRateLimit, expensiveLimit, getIpFingerprint } from "@/lib/ratelimit";
import { updateSessionBoard } from "@/lib/session";

const gateway = createGateway({
  apiKey: process.env.AI_GATEWAY_API_KEY || "",
});

const TASK_STATUSES = ["todo", "in_progress", "done"] as const;
const TASK_PRIORITIES = ["low", "medium", "high", "critical"] as const;

const boardSchema = z.object({
  tasks: z.array(
    z.object({
      id: z.string().describe("A short unique identifier like TASK-1, TASK-2, etc."),
      title: z.string().describe("Short, actionable task title"),
      description: z.string().describe("Brief description of what needs to be done"),
      status: z.enum(TASK_STATUSES).describe(
        "Current status: 'todo' for new tasks, 'in_progress' if someone mentioned working on it, 'done' if completed"
      ),
      priority: z.enum(TASK_PRIORITIES).describe("Priority level based on urgency mentioned"),
      assignee: z.string().nullable().describe("Person assigned if mentioned, null otherwise"),
    })
  ),
  summary: z.string().describe("A one-line summary of what was discussed"),
  autoMoves: z.array(
    z.object({
      taskId: z.string(),
      from: z.enum(TASK_STATUSES),
      to: z.enum(TASK_STATUSES),
      reason: z.string().describe("Why this task should be moved"),
    })
  ).describe("Tasks that should be automatically moved based on conversation context"),
});

export type BoardAnalysis = z.infer<typeof boardSchema>;

export async function POST(request: Request) {
  const blocked = await checkRateLimit(request, expensiveLimit);
  if (blocked) return blocked;

  try {
    const { transcript, currentBoard } = await request.json();

    if (!transcript || typeof transcript !== "string") {
      return Response.json(
        { error: "Transcript is required" },
        { status: 400 }
      );
    }

    const currentBoardContext = currentBoard
      ? `\n\nCurrent board state:\n${JSON.stringify(currentBoard, null, 2)}`
      : "";

    const { object } = await generateObject({
      model: gateway("openai/gpt-4o-mini"),
      schema: boardSchema,
      prompt: `You are a smart project manager AI that analyzes meeting/conversation transcripts and manages a Jira-like kanban board.

Analyze the following conversation transcript and:
1. Extract actionable tasks mentioned in the conversation
2. Determine the status of each task based on context clues
3. Detect if any existing tasks should be moved between columns based on what was said
4. Assign priorities based on urgency cues

Status rules:
- "todo": New tasks, things that need to be done, backlog items
- "in_progress": Tasks someone said they're working on, started, or actively doing
- "done": Tasks mentioned as completed, finished, shipped, or resolved

CRITICAL RULES:
- NEVER remove tasks that are "done". Once a task reaches "done", it stays forever.
- Keep all existing tasks from the current board. You may add new tasks or change statuses, but NEVER delete existing tasks.
- Maintain the same task IDs for existing tasks.
- Use the same language as the transcript for task titles and descriptions (do not translate).

Auto-move detection:
- If someone says "I finished X" or "X is done" → move to done
- If someone says "I'm starting X" or "working on X" → move to in_progress
- If someone says "we need to revisit X" or "X broke again" → move back to todo (but NEVER move a "done" task backwards)
- Be smart about detecting implicit status changes

${currentBoardContext}

Transcript: "${transcript}"`,
    });

    // Store board state in session (keyed by IP)
    const ip = getIpFingerprint(request);
    await updateSessionBoard(
      ip,
      { tasks: object.tasks, summary: object.summary },
      transcript
    );

    return Response.json(object);
  } catch (error) {
    console.error("Failed to analyze transcript:", error);
    return Response.json(
      { error: "Failed to analyze transcript" },
      { status: 500 }
    );
  }
}
