import { SpeechToJira } from "@/components/speech-to-jira";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border px-6 py-3">
        <div className="max-w-[1400px] mx-auto flex items-center gap-3">
          <div className="h-6 w-6 bg-[#2a3fff] flex items-center justify-center">
            <span className="text-white font-bold text-[10px] font-mono">SJ</span>
          </div>
          <span className="text-sm font-semibold tracking-tight glitch-hover">
            Speech to Jira
          </span>
          <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest">
            Live Board
          </span>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 py-4 h-[calc(100vh-49px)]">
        <SpeechToJira />
      </main>
    </div>
  );
}
