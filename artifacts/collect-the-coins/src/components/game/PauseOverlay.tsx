import { useGameStore } from "@/lib/store";

export function PauseOverlay() {
  const phase = useGameStore((s) => s.phase);
  const resume = useGameStore((s) => s.resume);
  const goToMenu = useGameStore((s) => s.goToMenu);

  if (phase !== "paused") return null;

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-background/70 backdrop-blur-sm">
      <div className="rounded-3xl border border-border bg-card/90 p-8 backdrop-blur-xl shadow-2xl text-center">
        <div className="text-xs font-mono uppercase tracking-[0.3em] text-muted-foreground mb-2">
          Paused
        </div>
        <h3 className="text-3xl font-bold mb-6 shimmer-text">Take a breath</h3>
        <div className="flex flex-col gap-3">
          <button
            onClick={resume}
            className="rounded-xl bg-primary px-8 py-3 font-mono text-sm font-bold uppercase tracking-widest text-primary-foreground transition hover:brightness-110"
          >
            ▶ Resume
          </button>
          <button
            onClick={goToMenu}
            className="rounded-xl border border-border bg-card px-8 py-3 font-mono text-sm font-bold uppercase tracking-widest text-foreground transition hover:bg-muted"
          >
            Quit to Menu
          </button>
        </div>
      </div>
    </div>
  );
}
