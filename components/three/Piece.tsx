"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { PROFILES, latheFromProfile, marbleTexture } from "./geometry";

export type PieceKind = "pawn" | "bishop" | "queen" | "king" | "rook";
export type Finish = "bone" | "oxblood";

export function useFinish(finish: Finish) {
  return useMemo(() => {
    if (finish === "bone") {
      return new THREE.MeshPhysicalMaterial({
        color: "#f1e6d6",
        map: marbleTexture(),
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        sheen: 0.3,
        sheenColor: new THREE.Color("#ffd9c4"),
      });
    }
    return new THREE.MeshPhysicalMaterial({
      color: "#3a0b0b",
      roughness: 0.3,
      metalness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    });
  }, [finish]);
}

export default function Piece({
  kind,
  finish = "bone",
  ...props
}: { kind: PieceKind; finish?: Finish } & JSX.IntrinsicElements["group"]) {
  const material = useFinish(finish);
  const geometry = useMemo(() => latheFromProfile(PROFILES[kind]), [kind]);

  return (
    <group {...props}>
      <mesh geometry={geometry} material={material} castShadow receiveShadow />
      {kind === "queen" &&
        Array.from({ length: 9 }).map((_, i) => {
          const a = (i / 9) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.41, 2.31, Math.sin(a) * 0.41]} material={material} castShadow>
              <sphereGeometry args={[0.055, 16, 16]} />
            </mesh>
          );
        })}
      {kind === "king" && (
        <group position={[0, 2.62, 0]}>
          <mesh material={material} position={[0, -0.16, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.12, 0.1, 24]} />
          </mesh>
          <mesh material={material} castShadow>
            <boxGeometry args={[0.1, 0.42, 0.1]} />
          </mesh>
          <mesh material={material} position={[0, 0.06, 0]} castShadow>
            <boxGeometry args={[0.3, 0.1, 0.1]} />
          </mesh>
        </group>
      )}
      {kind === "rook" && <Merlons material={material} y={1.52} />}
    </group>
  );
}

export function Merlons({ material, y = 0 }: { material: THREE.Material; y?: number }) {
  return (
    <>
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh
            key={i}
            material={material}
            position={[Math.cos(a) * 0.4, y + 0.08, Math.sin(a) * 0.4]}
            rotation={[0, -a, 0]}
            castShadow
          >
            <boxGeometry args={[0.13, 0.16, 0.26]} />
          </mesh>
        );
      })}
    </>
  );
}
