"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { PROFILES, latheFromProfile, marbleTexture } from "./geometry";
import { getTier } from "@/lib/perf";

export type PieceKind = "pawn" | "bishop" | "queen" | "king" | "rook";
export type Finish = "bone" | "oxblood";

/**
 * One material per finish, shared by every piece on the page.
 * Low-tier devices get MeshStandardMaterial: clearcoat + sheen roughly double
 * the fragment cost and phones feel it.
 */
const materialCache = new Map<Finish, THREE.Material>();

function makeFinish(finish: Finish): THREE.Material {
  const low = getTier() === "low";
  if (finish === "bone") {
    return low
      ? new THREE.MeshStandardMaterial({ color: "#f1e6d6", map: marbleTexture(), roughness: 0.25, metalness: 0.05 })
      : new THREE.MeshPhysicalMaterial({
          color: "#f1e6d6",
          map: marbleTexture(),
          roughness: 0.22,
          clearcoat: 1,
          clearcoatRoughness: 0.08,
          sheen: 0.3,
          sheenColor: new THREE.Color("#ffd9c4"),
        });
  }
  return low
    ? new THREE.MeshStandardMaterial({ color: "#3a0b0b", roughness: 0.28, metalness: 0.1 })
    : new THREE.MeshPhysicalMaterial({
        color: "#3a0b0b",
        roughness: 0.3,
        metalness: 0.05,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
      });
}

export function useFinish(finish: Finish) {
  return useMemo(() => {
    let m = materialCache.get(finish);
    if (!m) {
      m = makeFinish(finish);
      materialCache.set(finish, m);
    }
    return m;
  }, [finish]);
}

/** Lathe geometry per piece kind, built once. */
const geoCache = new Map<PieceKind, THREE.BufferGeometry>();
function pieceGeometry(kind: PieceKind) {
  let g = geoCache.get(kind);
  if (!g) {
    g = latheFromProfile(PROFILES[kind], getTier() === "low" ? 40 : 72);
    geoCache.set(kind, g);
  }
  return g;
}

const queenBead = new THREE.SphereGeometry(0.055, 12, 10);
const kingCollar = new THREE.CylinderGeometry(0.07, 0.12, 0.1, 20);
const kingPost = new THREE.BoxGeometry(0.1, 0.42, 0.1);
const kingBar = new THREE.BoxGeometry(0.3, 0.1, 0.1);
const merlon = new THREE.BoxGeometry(0.13, 0.16, 0.26);

export default function Piece({
  kind,
  finish = "bone",
  ...props
}: { kind: PieceKind; finish?: Finish } & JSX.IntrinsicElements["group"]) {
  const material = useFinish(finish);
  const geometry = pieceGeometry(kind);

  return (
    <group {...props}>
      <mesh geometry={geometry} material={material} castShadow receiveShadow />
      {kind === "queen" &&
        Array.from({ length: 9 }).map((_, i) => {
          const a = (i / 9) * Math.PI * 2;
          return (
            <mesh
              key={i}
              geometry={queenBead}
              position={[Math.cos(a) * 0.41, 2.31, Math.sin(a) * 0.41]}
              material={material}
              castShadow
            />
          );
        })}
      {kind === "king" && (
        <group position={[0, 2.62, 0]}>
          <mesh geometry={kingCollar} material={material} position={[0, -0.16, 0]} castShadow />
          <mesh geometry={kingPost} material={material} castShadow />
          <mesh geometry={kingBar} material={material} position={[0, 0.06, 0]} castShadow />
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
            geometry={merlon}
            material={material}
            position={[Math.cos(a) * 0.4, y + 0.08, Math.sin(a) * 0.4]}
            rotation={[0, -a, 0]}
            castShadow
          />
        );
      })}
    </>
  );
}
