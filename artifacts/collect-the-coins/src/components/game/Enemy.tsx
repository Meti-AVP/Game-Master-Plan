import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface EnemyProps {
  initialX: number;
  initialZ: number;
  initialVx: number;
  initialVz: number;
  arenaSize: number;
  speed: number;
  paused: boolean;
  playerPosition: React.MutableRefObject<THREE.Vector3>;
  onContactPlayer: () => void;
  contactRadius?: number;
}

export function Enemy({
  initialX,
  initialZ,
  initialVx,
  initialVz,
  arenaSize,
  speed,
  paused,
  playerPosition,
  onContactPlayer,
  contactRadius = 0.85,
}: EnemyProps) {
  const group = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const position = useRef(new THREE.Vector2(initialX, initialZ));
  const velocity = useRef(new THREE.Vector2(initialVx, initialVz));
  const phase = useRef(Math.random() * Math.PI * 2);

  useFrame((state, delta) => {
    if (paused || !group.current) return;
    const t = state.clock.elapsedTime;

    const player = playerPosition.current;
    const toPlayer = new THREE.Vector2(
      player.x - position.current.x,
      player.z - position.current.y,
    );
    const dist = toPlayer.length();

    const chaseRange = 6;
    if (dist < chaseRange && dist > 0.001) {
      toPlayer.normalize();
      const desired = toPlayer.multiplyScalar(speed * 1.2);
      velocity.current.lerp(desired, 0.1);
    } else {
      velocity.current.setLength(speed);
    }

    position.current.x += velocity.current.x * delta;
    position.current.y += velocity.current.y * delta;

    const half = arenaSize / 2 - 1;
    if (position.current.x > half) {
      position.current.x = half;
      velocity.current.x = -Math.abs(velocity.current.x);
    } else if (position.current.x < -half) {
      position.current.x = -half;
      velocity.current.x = Math.abs(velocity.current.x);
    }
    if (position.current.y > half) {
      position.current.y = half;
      velocity.current.y = -Math.abs(velocity.current.y);
    } else if (position.current.y < -half) {
      position.current.y = -half;
      velocity.current.y = Math.abs(velocity.current.y);
    }

    phase.current += delta * 8;
    const hover = Math.sin(phase.current) * 0.1;

    group.current.position.set(
      position.current.x,
      0.55 + hover,
      position.current.y,
    );
    const angle = Math.atan2(velocity.current.x, velocity.current.y);
    group.current.rotation.y = angle;
    group.current.rotation.z = Math.sin(t * 5) * 0.1;

    if (eyes.current) {
      eyes.current.rotation.y = Math.sin(t * 2) * 0.15;
    }

    if (dist < contactRadius) {
      onContactPlayer();
    }
  });

  return (
    <group ref={group} position={[initialX, 0.55, initialZ]}>
      <mesh castShadow>
        <icosahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial
          color="#ff3d6e"
          roughness={0.3}
          metalness={0.4}
          emissive="#ff1a4f"
          emissiveIntensity={0.5}
          flatShading
        />
      </mesh>

      <group ref={eyes}>
        <mesh position={[0.2, 0.05, 0.35]}>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshStandardMaterial color="#fff5cc" />
        </mesh>
        <mesh position={[-0.2, 0.05, 0.35]}>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshStandardMaterial color="#fff5cc" />
        </mesh>
        <mesh position={[0.2, 0.05, 0.42]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshStandardMaterial
            color="#1a0010"
            emissive="#ff0033"
            emissiveIntensity={1.5}
          />
        </mesh>
        <mesh position={[-0.2, 0.05, 0.42]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshStandardMaterial
            color="#1a0010"
            emissive="#ff0033"
            emissiveIntensity={1.5}
          />
        </mesh>
      </group>

      <mesh position={[0, 0.65, 0]} castShadow>
        <coneGeometry args={[0.12, 0.3, 8]} />
        <meshStandardMaterial
          color="#5a0020"
          roughness={0.5}
          emissive="#ff1a4f"
          emissiveIntensity={0.3}
        />
      </mesh>

      <pointLight color="#ff3d6e" intensity={0.9} distance={3.5} />

      <mesh position={[0, -0.54, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.45, 0.65, 24]} />
        <meshBasicMaterial color="#ff3d6e" transparent opacity={0.4} />
      </mesh>
    </group>
  );
}
