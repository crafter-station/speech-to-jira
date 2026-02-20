import { NextResponse } from "next/server";
import { getIpFingerprint, checkRateLimit, standardLimit } from "@/lib/ratelimit";
import { getOrCreateSession } from "@/lib/session";

// GET: Retrieve current session (with board state if any)
export async function GET(request: Request) {
  const blocked = await checkRateLimit(request, standardLimit);
  if (blocked) return blocked;

  const ip = getIpFingerprint(request);
  const session = await getOrCreateSession(ip);

  return NextResponse.json({
    sessionId: session.id,
    boardState: session.boardState,
    transcriptCount: session.transcriptHistory.length,
    createdAt: session.createdAt,
    lastActiveAt: session.lastActiveAt,
  });
}
