import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { PlayerHandle } from "./Player";

interface FollowCameraProps {
  target: React.MutableRefObject<PlayerHandle | null>;
}

export function FollowCamera({ target }: FollowCameraProps) {
  const { camera } = useThree();
  const desired = new THREE.Vector3();
  const lookAt = new THREE.Vector3();

  useFrame(() => {
    const t = target.current?.position;
    if (!t) return;

    desired.set(t.x, 14, t.z + 12);
    camera.position.lerp(desired, 0.08);
    lookAt.set(t.x, 0.5, t.z);
    camera.lookAt(lookAt);
  });

  return null;
}
