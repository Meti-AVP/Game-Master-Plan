import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface CoinProps {
  position: [number, number, number];
  collected: boolean;
  spinOffset: number;
}

export function Coin({ position, collected, spinOffset }: CoinProps) {
  const group = useRef<THREE.Group>(null);
  const fadeRef = useRef(1);

  useFrame((state, delta) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime + spinOffset;
    if (collected) {
      fadeRef.current = Math.max(0, fadeRef.current - delta * 4);
      group.current.position.y = position[1] + 0.6 + (1 - fadeRef.current) * 1.5;
      group.current.scale.setScalar(fadeRef.current);
    } else {
      fadeRef.current = 1;
      group.current.position.y = position[1] + 0.6 + Math.sin(t * 2.5) * 0.1;
      group.current.scale.setScalar(1);
    }
    group.current.rotation.y = t * 3;
  });

  if (collected && fadeRef.current <= 0.01) return null;

  return (
    <group
      ref={group}
      position={[position[0], position[1] + 0.6, position[2]]}
    >
      <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.08, 24]} />
        <meshStandardMaterial
          color="#ffd86b"
          metalness={0.95}
          roughness={0.15}
          emissive="#ffb347"
          emissiveIntensity={0.5}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.045]}>
        <cylinderGeometry args={[0.22, 0.22, 0.085, 24]} />
        <meshStandardMaterial
          color="#fff5cc"
          metalness={0.9}
          roughness={0.2}
          emissive="#ffd86b"
          emissiveIntensity={0.3}
        />
      </mesh>
      <pointLight color="#ffd86b" intensity={0.6} distance={2.5} />
    </group>
  );
}
