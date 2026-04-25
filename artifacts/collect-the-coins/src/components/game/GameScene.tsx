import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  KeyboardControls,
  useKeyboardControls,
  Stars,
  Environment,
} from "@react-three/drei";
import * as THREE from "three";
import { Arena } from "./Arena";
import { Player, type PlayerHandle } from "./Player";
import { Coin } from "./Coin";
import { Enemy } from "./Enemy";
import { FollowCamera } from "./FollowCamera";
import { BackgroundParticles } from "./Particles";
import { Controls, keyMap } from "./controls";
import { useGameStore } from "@/lib/store";
import { LEVELS, generateCoins, generateEnemies } from "@/lib/levels";
import { playSound, unlockAudio } from "@/lib/audio";

function PauseHotkey() {
  const [, getKeys] = useKeyboardControls<Controls>();
  const phase = useGameStore((s) => s.phase);
  const pause = useGameStore((s) => s.pause);
  const resume = useGameStore((s) => s.resume);
  const lastState = useRef(false);

  useFrame(() => {
    const k = getKeys();
    if (k.pause && !lastState.current) {
      if (phase === "playing") pause();
      else if (phase === "paused") resume();
    }
    lastState.current = !!k.pause;
  });

  return null;
}

function TimeTicker() {
  const tick = useGameStore((s) => s.tick);
  useFrame((_, delta) => tick(delta));
  return null;
}

interface SceneInnerProps {
  seed: number;
}

function SceneInner({ seed }: SceneInnerProps) {
  const phase = useGameStore((s) => s.phase);
  const difficulty = useGameStore((s) => s.difficulty);
  const muted = useGameStore((s) => s.muted);
  const collectCoin = useGameStore((s) => s.collectCoin);
  const setTotalCoins = useGameStore((s) => s.setTotalCoins);
  const win = useGameStore((s) => s.win);
  const lose = useGameStore((s) => s.lose);

  const config = LEVELS[difficulty];

  const playerRef = useRef<PlayerHandle | null>(null);
  const playerPos = useRef(new THREE.Vector3());

  const coins = useMemo(
    () => generateCoins(config.coinCount, config.arenaSize),
    [config.coinCount, config.arenaSize, seed],
  );
  const enemies = useMemo(
    () =>
      generateEnemies(config.enemyCount, config.arenaSize, config.enemySpeed),
    [config.enemyCount, config.arenaSize, config.enemySpeed, seed],
  );
  const spinOffsets = useMemo(
    () => coins.map(() => Math.random() * Math.PI * 2),
    [coins],
  );

  const [collected, setCollected] = useState<Set<number>>(new Set());
  const collectedRef = useRef<Set<number>>(new Set());
  const lostRef = useRef(false);

  useEffect(() => {
    setCollected(new Set());
    collectedRef.current = new Set();
    lostRef.current = false;
    setTotalCoins(coins.length);
  }, [coins, setTotalCoins]);

  const paused = phase !== "playing";

  const handlePlayerMove = (pos: THREE.Vector3) => {
    playerPos.current.copy(pos);
    if (paused) return;

    let madeChange = false;
    for (const c of coins) {
      if (collectedRef.current.has(c.id)) continue;
      const dx = pos.x - c.x;
      const dz = pos.z - c.z;
      if (dx * dx + dz * dz < 0.65 * 0.65) {
        collectedRef.current.add(c.id);
        madeChange = true;
        const screenX = window.innerWidth / 2;
        const screenY = window.innerHeight / 2 - 80;
        collectCoin(screenX, screenY, config.coinValue);
        playSound("coin", muted);
      }
    }
    if (madeChange) {
      setCollected(new Set(collectedRef.current));
      if (collectedRef.current.size >= coins.length) {
        playSound("win", muted);
        win();
      }
    }
  };

  const handleEnemyContact = () => {
    if (lostRef.current || paused) return;
    lostRef.current = true;
    playSound("hit", muted);
    lose();
  };

  return (
    <>
      <color attach="background" args={["#0a0618"]} />
      <fog attach="fog" args={["#0a0618", 18, 45]} />

      <ambientLight intensity={0.35} color="#8b6dc4" />
      <directionalLight
        position={[10, 18, 8]}
        intensity={0.9}
        color="#fff5cc"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={50}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />
      <pointLight
        position={[0, 10, 0]}
        color="#7a4ad6"
        intensity={1.5}
        distance={25}
      />

      <Stars
        radius={80}
        depth={50}
        count={2500}
        factor={4}
        saturation={0.5}
        fade
        speed={0.5}
      />

      <Environment preset="night" />

      <Arena size={config.arenaSize} />

      <Player
        ref={playerRef}
        speed={config.playerSpeed}
        arenaSize={config.arenaSize}
        paused={paused}
        onMove={handlePlayerMove}
      />

      {coins.map((c, i) => (
        <Coin
          key={c.id}
          position={[c.x, 0, c.z]}
          collected={collected.has(c.id)}
          spinOffset={spinOffsets[i] ?? 0}
        />
      ))}

      {enemies.map((e) => (
        <Enemy
          key={e.id}
          initialX={e.x}
          initialZ={e.z}
          initialVx={e.vx}
          initialVz={e.vz}
          arenaSize={config.arenaSize}
          speed={config.enemySpeed}
          paused={paused}
          playerPosition={playerPos}
          onContactPlayer={handleEnemyContact}
        />
      ))}

      <BackgroundParticles count={60} bounds={config.arenaSize / 2 + 4} />

      <FollowCamera target={playerRef} />
      <PauseHotkey />
      <TimeTicker />
    </>
  );
}

export function GameScene() {
  const phase = useGameStore((s) => s.phase);
  const [seed, setSeed] = useState(0);

  useEffect(() => {
    if (phase === "playing") setSeed((s) => s + 1);
  }, [phase]);

  useEffect(() => {
    unlockAudio();
  }, []);

  return (
    <KeyboardControls map={keyMap}>
      <Canvas
        shadows
        camera={{ position: [0, 14, 14], fov: 55 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        dpr={[1, 2]}
      >
        <SceneInner seed={seed} />
      </Canvas>
    </KeyboardControls>
  );
}
