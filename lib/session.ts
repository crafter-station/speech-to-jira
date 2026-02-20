import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();

const SESSION_PREFIX = "session:";
const SESSION_TTL = 60 * 60 * 24; // 24 hours

export interface Session {
  id: string;
  ip: string;
  createdAt: number;
  lastActiveAt: number;
  boardState: {
    tasks: Array<{
      id: string;
      title: string;
      description: string;
      status: "todo" | "in_progress" | "done";
      priority: "low" | "medium" | "high" | "critical";
      assignee: string | null;
    }>;
    summary: string;
  } | null;
  transcriptHistory: string[];
}

function ipToSessionId(ip: string): string {
  // Simple fingerprint: use IP as the session key
  return `${SESSION_PREFIX}${ip}`;
}

export async function getOrCreateSession(ip: string): Promise<Session> {
  const key = ipToSessionId(ip);
  const existing = await redis.get<Session>(key);

  if (existing) {
    // Update last active
    existing.lastActiveAt = Date.now();
    await redis.set(key, existing, { ex: SESSION_TTL });
    return existing;
  }

  const session: Session = {
    id: key,
    ip,
    createdAt: Date.now(),
    lastActiveAt: Date.now(),
    boardState: null,
    transcriptHistory: [],
  };

  await redis.set(key, session, { ex: SESSION_TTL });
  return session;
}

export async function updateSessionBoard(
  ip: string,
  boardState: Session["boardState"],
  transcript?: string
): Promise<Session> {
  const key = ipToSessionId(ip);
  const session = await getOrCreateSession(ip);

  session.boardState = boardState;
  session.lastActiveAt = Date.now();

  if (transcript && !session.transcriptHistory.includes(transcript)) {
    session.transcriptHistory.push(transcript);
    // Keep last 50 transcripts
    if (session.transcriptHistory.length > 50) {
      session.transcriptHistory = session.transcriptHistory.slice(-50);
    }
  }

  await redis.set(key, session, { ex: SESSION_TTL });
  return session;
}

export async function getSession(ip: string): Promise<Session | null> {
  const key = ipToSessionId(ip);
  return redis.get<Session>(key);
}
