import { forwardRef, useRef, useImperativeHandle } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { Controls } from "./controls";

export interface PlayerHandle {
  position: THREE.Vector3;
  group: THREE.Group | null;
}

interface PlayerProps {
  speed: number;
  arenaSize: number;
  paused: boolean;
  onMove?: (pos: THREE.Vector3) => void;
}

export const Player = forwardRef<PlayerHandle, PlayerProps>(function Player(
  { speed, arenaSize, paused, onMove },
  ref,
) {
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Mesh>(null);
  const eyes = useRef<THREE.Group>(null);
  const position = useRef(new THREE.Vector3(0, 0.5, 0));
  const velocity = useRef(new THREE.Vector3());
  const facing = useRef(0);
  const bobPhase = useRef(0);
  const [, getKeys] = useKeyboardControls<Controls>();

  useImperativeHandle(
    ref,
    () => ({
      position: position.current,
      group: group.current,
    }),
    [],
  );

  useFrame((_, delta) => {
    if (paused || !group.current) return;
    const k = getKeys();
    let dx = 0;
    let dz = 0;
    if (k.forward) dz -= 1;
    if (k.back) dz += 1;
    if (k.left) dx -= 1;
    if (k.right) dx += 1;

    const len = Math.hypot(dx, dz);
    const moving = len > 0;
    if (moving) {
      dx /= len;
      dz /= len;
      facing.current = Math.atan2(dx, dz);
    }

    velocity.current.set(dx * speed, 0, dz * speed);
    position.current.x += velocity.current.x * delta;
    position.current.z += velocity.current.z * delta;

    const half = arenaSize / 2 - 0.7;
    position.current.x = Math.max(-half, Math.min(half, position.current.x));
    position.current.z = Math.max(-half, Math.min(half, position.current.z));

    if (moving) {
      bobPhase.current += delta * 12;
    } else {
      bobPhase.current *= 0.9;
    }
    const bob = Math.abs(Math.sin(bobPhase.current)) * 0.12;

    group.current.position.set(
      position.current.x,
      0.5 + bob,
      position.current.z,
    );
    group.current.rotation.y = THREE.MathUtils.lerp(
      group.current.rotation.y,
      facing.current,
      0.18,
    );

    if (body.current) {
      body.current.rotation.x = Math.sin(bobPhase.current) * 0.1;
    }
    if (eyes.current) {
      eyes.current.rotation.y = Math.sin(bobPhase.current * 0.5) * 0.05;
    }

    if (onMove) onMove(position.current);
  });

  return (
    <group ref={group} position={[0, 0.5, 0]}>
      <mesh ref={body} castShadow>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial
          color="#ffd86b"
          roughness={0.25}
          metalness={0.5}
          emissive="#ffb347"
          emissiveIntensity={0.4}
        />
      </mesh>

      <mesh position={[0, 0.55, 0]} castShadow>
        <coneGeometry args={[0.18, 0.35, 16]} />
        <meshStandardMaterial
          color="#ff5599"
          emissive="#ff5599"
          emissiveIntensity={0.6}
          roughness={0.3}
        />
      </mesh>

      <group ref={eyes}>
        <mesh position={[0.18, 0.1, 0.4]} castShadow>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color="#ffffff" roughness={0.2} />
        </mesh>
        <mesh position={[-0.18, 0.1, 0.4]} castShadow>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color="#ffffff" roughness={0.2} />
        </mesh>
        <mesh position={[0.18, 0.1, 0.46]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshStandardMaterial color="#1a1530" />
        </mesh>
        <mesh position={[-0.18, 0.1, 0.46]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshStandardMaterial color="#1a1530" />
        </mesh>
      </group>

      <pointLight
        position={[0, 0.5, 0]}
        color="#ffb347"
        intensity={1.4}
        distance={5}
      />

      <mesh position={[0, -0.49, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.45, 0.7, 32]} />
        <meshBasicMaterial color="#ffd86b" transparent opacity={0.4} />
      </mesh>
    </group>
  );
});
