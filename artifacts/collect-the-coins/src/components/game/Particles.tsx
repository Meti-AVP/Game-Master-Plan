import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface BackgroundParticlesProps {
  count?: number;
  bounds?: number;
}

export function BackgroundParticles({
  count = 80,
  bounds = 20,
}: BackgroundParticlesProps) {
  const ref = useRef<THREE.Points>(null);

  const { positions, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * bounds * 2;
      positions[i * 3 + 1] = Math.random() * 8 + 1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * bounds * 2;
      speeds[i] = 0.2 + Math.random() * 0.4;
    }
    return { positions, speeds };
  }, [count, bounds]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const geom = ref.current.geometry;
    const arr = geom.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += speeds[i] * delta;
      if (arr[i * 3 + 1] > 9) {
        arr[i * 3 + 1] = 0.5;
        arr[i * 3] = (Math.random() - 0.5) * bounds * 2;
        arr[i * 3 + 2] = (Math.random() - 0.5) * bounds * 2;
      }
    }
    geom.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={count}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.08}
        color="#c08aff"
        transparent
        opacity={0.6}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}
