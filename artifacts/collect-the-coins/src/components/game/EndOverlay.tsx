import { useGameStore } from "@/lib/store";

const formatTime = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
};

export function EndOverlay() {
  const phase = useGameStore((s) => s.phase);
  const score = useGameStore((s) => s.score);
  const highScore = useGameStore((s) => s.highScore);
  const coinsCollected = useGameStore((s) => s.coinsCollected);
  const totalCoins = useGameStore((s) => s.totalCoins);
  const timeElapsed = useGameStore((s) => s.timeElapsed);
  const difficulty = useGameStore((s) => s.difficulty);
  const start = useGameStore((s) => s.start);
  const goToMenu = useGameStore((s) => s.goToMenu);

  if (phase !== "won" && phase !== "lost") return null;

  const isWin = phase === "won";
  const isNewBest = score > 0 && score >= highScore;

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-6 bg-background/85 backdrop-blur-md">
      <div
        className={`w-full max-w-md rounded-3xl border-2 p-8 sm:p-10 shadow-2xl backdrop-blur-xl text-center ${
          isWin
            ? "border-primary/60 bg-card/90 shadow-[0_0_60px_-10px_hsl(45_100%_55%/0.6)]"
            : "border-destructive/60 bg-card/90 shadow-[0_0_60px_-10px_hsl(0_85%_55%/0.5)] shake"
        }`}
      >
        <div className="text-xs font-mono uppercase tracking-[0.3em] mb-2 text-muted-foreground">
          {isWin ? "Victory" : "Game Over"}
        </div>
        <h2
          className={`text-5xl font-bold tracking-tight mb-1 ${
            isWin ? "shimmer-text" : "text-destructive"
          }`}
        >
          {isWin ? "You Win!" : "Caught!"}
        </h2>
        <p className="text-muted-foreground text-sm mb-6">
          {isWin
            ? `You cleared the arena on ${difficulty} mode.`
            : "A hunter got you. Try again?"}
        </p>

        {isNewBest && isWin && (
          <div className="mb-6 inline-block rounded-full border border-primary bg-primary/10 px-4 py-1.5 font-mono text-xs uppercase tracking-widest text-primary">
            ★ New Best Score ★
          </div>
        )}

        <div className="grid grid-cols-3 gap-3 mb-8">
          <div className="rounded-xl border border-border bg-muted/40 p-3">
            <div className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground">
              Score
            </div>
            <div className="font-mono text-xl font-bold text-primary mt-1">
              {score.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-muted/40 p-3">
            <div className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground">
              Coins
            </div>
            <div className="font-mono text-xl font-bold text-secondary mt-1">
              {coinsCollected}/{totalCoins}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-muted/40 p-3">
            <div className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground">
              Time
            </div>
            <div className="font-mono text-xl font-bold text-accent mt-1">
              {formatTime(timeElapsed)}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => start(difficulty)}
            className="flex-1 rounded-xl bg-primary px-6 py-3 font-mono text-sm font-bold uppercase tracking-widest text-primary-foreground transition hover:brightness-110 hover:-translate-y-0.5 glow-button"
          >
            Play Again
          </button>
          <button
            onClick={goToMenu}
            className="flex-1 rounded-xl border border-border bg-card px-6 py-3 font-mono text-sm font-bold uppercase tracking-widest text-foreground transition hover:bg-muted"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
