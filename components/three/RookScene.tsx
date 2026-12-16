"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { Merlons, useFinish } from "./Piece";
import { ROOK_SLICES, latheFromProfile } from "./geometry";
import { scrollState } from "@/lib/store";
import { explodeAmount } from "@/lib/explode";
import { getTier } from "@/lib/perf";

/** Gap added between consecutive slices when fully exploded. */
export const GAP = 0.5;

function Slices() {
  const bone = useFinish("bone");
  const blood = useFinish("oxblood");
  const group = useRef<THREE.Group>(null);
  const parts = useRef<(THREE.Group | null)[]>([]);
  const geos = useMemo(() => ROOK_SLICES.map((s) => latheFromProfile(s.profile)), []);
  const lookY = useRef(0.8);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30);
    const e = explodeAmount(scrollState.rook);
    const eased = e * e * (3 - 2 * e);
    // slices are ordered crown → plinth; the plinth stays put
    const n = ROOK_SLICES.length;
    ROOK_SLICES.forEach((s, i) => {
      const g = parts.current[i];
      if (!g) return;
      const lift = (n - 1 - i) * GAP * eased;
      g.position.y = THREE.MathUtils.damp(g.position.y, s.y + lift, 6, dt);
      g.rotation.y = THREE.MathUtils.damp(g.rotation.y, eased * (i % 2 ? 0.5 : -0.5), 4, dt);
    });
    if (group.current) {
      group.current.rotation.y += dt * 0.15;
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, scrollState.pointer.y * 0.12, 3, dt);
    }
    // aim at the rook's vertical centre: ~0.8 assembled, ~1.8 fully exploded (top slice lifts 2 units)
    lookY.current = THREE.MathUtils.damp(lookY.current, 0.8 + eased * 1.0, 6, dt);
    state.camera.lookAt(0, lookY.current, 0);
  });

  return (
    <group ref={group}>
      {ROOK_SLICES.map((s, i) => (
        <group key={i} ref={(el) => {
                  parts.current[i] = el;
                }} position={[0, s.y, 0]}>
          <mesh geometry={geos[i]} material={i === 1 || i === 3 ? blood : bone} castShadow />
          {i === 0 && <Merlons material={bone} y={0.08} />}
        </group>
      ))}
    </group>
  );
}

export default function RookScene({ active }: { active: boolean }) {
  const [high] = useState(() => getTier() === "high");
  return (
    <Canvas
      shadows={high}
      dpr={[1, high ? 1.75 : 1.3]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 30, position: [0, 2.6, 9.5] }}
      gl={{ antialias: high, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, alpha: true }}
    >
      <ambientLight intensity={0.25} />
      <spotLight position={[3, 8, 4]} angle={0.5} penumbra={0.9} intensity={160} color="#ffe3d2" castShadow={high} />
      <Environment resolution={high ? 256 : 128} frames={1}>
        <Lightformer form="rect" intensity={2.4} color="#ffe9dc" position={[0, 5, 2]} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={2} color="#c0392b" position={[-5, 1, 0]} rotation-y={Math.PI / 2} scale={[4, 6, 1]} />
        <Lightformer form="rect" intensity={1} color="#ffffff" position={[5, 2, 0]} rotation-y={-Math.PI / 2} scale={[4, 6, 1]} />
      </Environment>
      <Slices />
      {/* the plinth never moves and the rook is round, so the contact shadow is baked once instead of re-rendered every frame */}
      <ContactShadows position={[0, -0.01, 0]} opacity={0.6} scale={6} blur={2.4} far={4} color="#000000" frames={1} resolution={high ? 512 : 256} />
    </Canvas>
  );
}
