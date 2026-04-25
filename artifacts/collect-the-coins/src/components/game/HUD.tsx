import { useEffect } from "react";
import { useGameStore } from "@/lib/store";

const formatTime = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
};

export function HUD() {
  const score = useGameStore((s) => s.score);
  const highScore = useGameStore((s) => s.highScore);
  const coinsCollected = useGameStore((s) => s.coinsCollected);
  const totalCoins = useGameStore((s) => s.totalCoins);
  const timeElapsed = useGameStore((s) => s.timeElapsed);
  const muted = useGameStore((s) => s.muted);
  const phase = useGameStore((s) => s.phase);
  const pause = useGameStore((s) => s.pause);
  const resume = useGameStore((s) => s.resume);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const floatingScores = useGameStore((s) => s.floatingScores);
  const removeFloatingScore = useGameStore((s) => s.removeFloatingScore);

  useEffect(() => {
    const timers = floatingScores.map((f) =>
      window.setTimeout(() => removeFloatingScore(f.id), 1000),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [floatingScores, removeFloatingScore]);

  const progress = totalCoins > 0 ? coinsCollected / totalCoins : 0;

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-between p-4 sm:p-6">
        <div className="pointer-events-auto flex flex-col gap-3">
          <div className="rounded-2xl border border-primary/30 bg-card/80 px-5 py-3 backdrop-blur-xl shadow-lg">
            <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
              Score
            </div>
            <div className="font-mono text-3xl font-bold text-primary">
              {score.toLocaleString()}
            </div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mt-1">
              Best: {highScore.toLocaleString()}
            </div>
          </div>

          <div className="rounded-2xl border border-secondary/30 bg-card/80 px-5 py-3 backdrop-blur-xl shadow-lg w-56">
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                Coins
              </span>
              <span className="font-mono text-sm font-bold text-secondary">
                {coinsCollected}/{totalCoins}
              </span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary via-accent to-secondary transition-[width] duration-300 ease-out"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className="pointer-events-auto flex flex-col items-end gap-3">
          <div className="rounded-2xl border border-accent/30 bg-card/80 px-5 py-3 backdrop-blur-xl shadow-lg">
            <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground text-right">
              Time
            </div>
            <div className="font-mono text-3xl font-bold text-accent">
              {formatTime(timeElapsed)}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={toggleMute}
              className="rounded-xl border border-border bg-card/80 px-3 py-2 backdrop-blur-xl shadow hover:bg-muted transition text-sm font-mono"
              aria-label={muted ? "Unmute" : "Mute"}
            >
              {muted ? "🔇" : "🔊"}
            </button>
            <button
              onClick={() => (phase === "paused" ? resume() : pause())}
              className="rounded-xl border border-border bg-card/80 px-3 py-2 backdrop-blur-xl shadow hover:bg-muted transition text-sm font-mono"
            >
              {phase === "paused" ? "▶ Resume" : "⏸ Pause"}
            </button>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-4">
        <div className="rounded-full border border-border/60 bg-card/70 px-6 py-2 backdrop-blur-xl text-xs font-mono text-muted-foreground">
          <span className="text-foreground">↑↓←→ / WASD</span> move ·{" "}
          <span className="text-foreground">ESC</span> pause
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 z-30">
        {floatingScores.map((f) => (
          <div
            key={f.id}
            className="absolute float-up font-mono text-2xl font-bold text-primary drop-shadow-[0_2px_8px_rgba(255,184,71,0.8)]"
            style={{
              left: f.x,
              top: f.y,
              transform: "translate(-50%, -50%)",
            }}
          >
            +{f.value}
          </div>
        ))}
      </div>
    </>
  );
}
