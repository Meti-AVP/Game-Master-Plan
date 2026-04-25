import { useMemo } from "react";
import * as THREE from "three";

interface ArenaProps {
  size: number;
}

export function Arena({ size }: ArenaProps) {
  const half = size / 2;

  const tiles = useMemo(() => {
    const list: { x: number; z: number; light: boolean }[] = [];
    const tileSize = 2;
    const count = Math.ceil(size / tileSize);
    const offset = -((count * tileSize) / 2) + tileSize / 2;
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < count; j++) {
        list.push({
          x: offset + i * tileSize,
          z: offset + j * tileSize,
          light: (i + j) % 2 === 0,
        });
      }
    }
    return list;
  }, [size]);

  const wallHeight = 1.5;
  const wallThickness = 0.5;

  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[size, size]} />
        <meshStandardMaterial
          color="#1a1530"
          roughness={0.85}
          metalness={0.05}
        />
      </mesh>

      {tiles.map((t, i) => (
        <mesh
          key={i}
          position={[t.x, 0.005, t.z]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[1.95, 1.95]} />
          <meshStandardMaterial
            color={t.light ? "#221a3d" : "#1a1530"}
            roughness={0.9}
            metalness={0.05}
            transparent
            opacity={0.9}
          />
        </mesh>
      ))}

      {([
        [0, wallHeight / 2, half, size, wallHeight, wallThickness],
        [0, wallHeight / 2, -half, size, wallHeight, wallThickness],
        [half, wallHeight / 2, 0, wallThickness, wallHeight, size],
        [-half, wallHeight / 2, 0, wallThickness, wallHeight, size],
      ] as const).map((w, i) => (
        <mesh
          key={`wall-${i}`}
          position={[w[0], w[1], w[2]]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[w[3], w[4], w[5]]} />
          <meshStandardMaterial
            color="#3d2a6b"
            roughness={0.4}
            metalness={0.6}
            emissive="#5a3aa8"
            emissiveIntensity={0.15}
          />
        </mesh>
      ))}

      {[
        [-half, half],
        [half, half],
        [-half, -half],
        [half, -half],
      ].map(([x, z], i) => (
        <group key={`pillar-${i}`} position={[x, 0, z]}>
          <mesh position={[0, 1.5, 0]} castShadow>
            <cylinderGeometry args={[0.45, 0.5, 3, 8]} />
            <meshStandardMaterial
              color="#7a4ad6"
              emissive="#7a4ad6"
              emissiveIntensity={0.4}
              roughness={0.3}
              metalness={0.7}
            />
          </mesh>
          <pointLight
            position={[0, 3.2, 0]}
            color="#c08aff"
            intensity={1.2}
            distance={10}
          />
        </group>
      ))}

      <gridHelper
        args={[size, size / 2, "#5a3aa8", "#3d2a6b"]}
        position={[0, 0.01, 0]}
        material-opacity={0.15}
        material-transparent
      />

      <mesh
        position={[0, -0.5, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[size * 0.4, size * 0.7, 64]} />
        <meshBasicMaterial
          color="#7a4ad6"
          side={THREE.DoubleSide}
          transparent
          opacity={0.05}
        />
      </mesh>
    </group>
  );
}
