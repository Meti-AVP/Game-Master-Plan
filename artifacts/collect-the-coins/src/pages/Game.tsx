import { GameScene } from "@/components/game/GameScene";
import { HUD } from "@/components/game/HUD";
import { MenuOverlay } from "@/components/game/MenuOverlay";
import { EndOverlay } from "@/components/game/EndOverlay";
import { PauseOverlay } from "@/components/game/PauseOverlay";
import { useGameStore } from "@/lib/store";

export default function GamePage() {
  const phase = useGameStore((s) => s.phase);
  const showHud = phase === "playing" || phase === "paused";

  return (
    <div className="relative h-screen w-full overflow-hidden bg-background">
      <GameScene />
      {showHud && <HUD />}
      {phase === "menu" && <MenuOverlay />}
      <PauseOverlay />
      <EndOverlay />
    </div>
  );
}
