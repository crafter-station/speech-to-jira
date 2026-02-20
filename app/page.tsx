import { SpeechToJira } from "@/components/speech-to-jira";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/40 px-6 py-3">
        <div className="max-w-[1400px] mx-auto flex items-center gap-2">
          <div className="h-6 w-6 bg-foreground flex items-center justify-center">
            <span className="text-background font-bold text-[10px]">SJ</span>
          </div>
          <span className="text-sm font-medium">Speech to Jira</span>
          <span className="text-[11px] text-muted-foreground/50">
            Speak your tasks, watch the board build itself
          </span>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 py-4 h-[calc(100vh-53px)]">
        <SpeechToJira />
      </main>
    </div>
  );
}
