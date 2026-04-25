import { useGameStore, type Difficulty } from "@/lib/store";
import { unlockAudio } from "@/lib/audio";

const DIFFICULTIES: { id: Difficulty; label: string; desc: string }[] = [
  { id: "easy", label: "Easy", desc: "8 coins · 2 enemies" },
  { id: "normal", label: "Normal", desc: "12 coins · 4 enemies" },
  { id: "hard", label: "Hard", desc: "16 coins · 6 enemies" },
];

export function MenuOverlay() {
  const start = useGameStore((s) => s.start);
  const highScore = useGameStore((s) => s.highScore);

  const handleStart = (d: Difficulty) => {
    unlockAudio();
    start(d);
  };

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-6 bg-background/85 backdrop-blur-md">
      <div className="w-full max-w-xl rounded-3xl border border-primary/30 bg-card/90 p-8 sm:p-10 shadow-2xl backdrop-blur-xl">
        <div className="text-center mb-8">
          <div className="text-xs font-mono uppercase tracking-[0.3em] text-secondary mb-2">
            A 3D Arcade Adventure
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight shimmer-text leading-tight">
            Collect the Coins
          </h1>
          <p className="mt-4 text-muted-foreground text-sm sm:text-base max-w-md mx-auto">
            Glide through the neon arena, snatch every glowing coin, and outrun
            the crimson hunters. One touch — game over.
          </p>
        </div>

        <div className="mb-8">
          <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-3 text-center">
            Choose your challenge
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.id}
                onClick={() => handleStart(d.id)}
                className="group rounded-2xl border border-border bg-muted/40 p-4 text-center transition-all hover:border-primary hover:bg-muted hover:-translate-y-0.5 hover:shadow-[0_8px_30px_-8px_hsl(45_100%_55%/0.5)]"
              >
                <div className="text-lg font-bold text-foreground group-hover:text-primary transition">
                  {d.label}
                </div>
                <div className="mt-1 text-[11px] font-mono text-muted-foreground">
                  {d.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-center mb-8">
          <div className="rounded-xl border border-border bg-muted/30 p-3">
            <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
              Best Score
            </div>
            <div className="font-mono text-2xl font-bold text-primary">
              {highScore.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-muted/30 p-3">
            <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
              Controls
            </div>
            <div className="font-mono text-sm text-foreground mt-1">
              ↑ ↓ ← → / WASD
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-2 text-[11px] font-mono text-muted-foreground">
          <span className="rounded-full border border-border px-3 py-1">
            Press ESC to pause
          </span>
          <span className="rounded-full border border-border px-3 py-1">
            Avoid the red hunters
          </span>
          <span className="rounded-full border border-border px-3 py-1">
            Collect every coin to win
          </span>
        </div>
      </div>
    </div>
  );
}
