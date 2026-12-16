"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";
import Piece, { type PieceKind, type Finish } from "./Piece";
import { scrollState } from "@/lib/store";

/** The four stops the camera visits, in scroll order. Must match SHOWROOM_STOPS. */
const STOPS: { kind: PieceKind; pos: [number, number, number] }[] = [
  { kind: "pawn", pos: [0, 0, 0] },
  { kind: "bishop", pos: [3.2, 0, -4] },
  { kind: "king", pos: [-0.6, 0, -8] },
  { kind: "queen", pos: [2.8, 0, -12] },
];

/** Background pieces, kept out of the camera's corridor. */
const DECOR: { kind: PieceKind; finish: Finish; pos: [number, number, number] }[] = [
  { kind: "pawn", finish: "oxblood", pos: [-4.4, 0, -1.2] },
  { kind: "rook", finish: "oxblood", pos: [-3.6, 0, -3.4] },
  { kind: "pawn", finish: "oxblood", pos: [1.9, 0, -6.4] },
  { kind: "rook", finish: "bone", pos: [6.6, 0, -6.6] },
  { kind: "bishop", finish: "oxblood", pos: [-4.2, 0, -7.4] },
  { kind: "king", finish: "oxblood", pos: [5.6, 0, -10.4] },
  { kind: "queen", finish: "oxblood", pos: [-3.4, 0, -11.2] },
  { kind: "pawn", finish: "bone", pos: [5.2, 0, -14.2] },
  { kind: "rook", finish: "oxblood", pos: [0.6, 0, -15.6] },
  { kind: "pawn", finish: "bone", pos: [-1.8, 0, -15] },
];

function smooth(t: number) {
  return t * t * (3 - 2 * t);
}

function checkerTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  for (let y = 0; y < 2; y++)
    for (let x = 0; x < 2; x++) {
      ctx.fillStyle = (x + y) % 2 ? "#3a0e0e" : "#120707";
      ctx.fillRect(x * 128, y * 128, 128, 128);
    }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(14, 14);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Rig() {
  const { camera, size } = useThree();
  const spot = useRef<THREE.SpotLight>(null);
  const look = useRef(new THREE.Vector3());
  const tmpCam = useMemo(() => new THREE.Vector3(), []);
  const tmpLook = useMemo(() => new THREE.Vector3(), []);
  const a = useMemo(() => new THREE.Vector3(), []);
  const b = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const narrow = size.width / size.height < 0.9;
    const camOff = narrow ? new THREE.Vector3(0, 2.4, 7.4) : new THREE.Vector3(-1.1, 1.8, 5.4);
    const lookOff = narrow ? new THREE.Vector3(0, 2.1, 0) : new THREE.Vector3(-1.35, 1.15, 0);

    // dwell on each stop, glide between them
    const seg = scrollState.hero * (STOPS.length - 1);
    const i = Math.min(STOPS.length - 2, Math.floor(seg));
    const f = smooth(Math.min(1, Math.max(0, seg - i)));
    a.set(...STOPS[i].pos);
    b.set(...STOPS[i + 1].pos);
    const base = a.lerp(b, f);

    // the intro hands over: camera drops in from high above the board
    const r = 1 - scrollState.reveal;
    tmpCam.copy(base).add(camOff).add(new THREE.Vector3(r * 1.5, r * 6, r * 6));
    // crane up and back between stops so the camera clears the pieces it passes
    const travel = Math.sin(f * Math.PI);
    tmpCam.y += travel * 2.6;
    tmpCam.z += travel * 1.6;
    tmpCam.x += scrollState.pointer.x * 0.35;
    tmpCam.y += scrollState.pointer.y * 0.2;
    tmpLook.copy(base).add(lookOff);

    const k = 1 - Math.exp(-dt * 4);
    camera.position.lerp(tmpCam, k);
    look.current.lerp(tmpLook, k);
    camera.lookAt(look.current);

    if (spot.current) {
      spot.current.position.set(base.x + 1.2, 7, base.z + 2);
      spot.current.target.position.copy(base);
      spot.current.target.updateMatrixWorld();
    }
    state.scene.rotation.y = 0;
  });

  return (
    <spotLight
      ref={spot}
      angle={0.42}
      penumbra={0.85}
      intensity={180}
      decay={2}
      color="#ffe3d2"
      castShadow
      shadow-mapSize={[1024, 1024]}
      shadow-bias={-0.0004}
    />
  );
}

function Spinner({ children, speed = 0.12 }: { children: React.ReactNode; speed?: number }) {
  const g = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * speed;
  });
  return <group ref={g}>{children}</group>;
}

function Floor() {
  const map = useMemo(() => checkerTexture(), []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2, 0, -8]} receiveShadow>
      <planeGeometry args={[60, 60]} />
      <MeshReflectorMaterial
        map={map}
        blur={[400, 120]}
        resolution={1024}
        mixBlur={1}
        mixStrength={18}
        roughness={0.9}
        depthScale={1.1}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#2a0c0c"
        metalness={0.4}
        mirror={0.75}
      />
    </mesh>
  );
}

export default function ShowroomScene({ active }: { active: boolean }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 32, position: [0, 6, 10], near: 0.1, far: 60 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
    >
      <color attach="background" args={["#0e0b0a"]} />
      <fog attach="fog" args={["#0e0b0a", 6, 22]} />
      <ambientLight intensity={0.12} />
      <Rig />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.2} color="#ffe9dc" position={[0, 5, -2]} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#c0392b" position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[5, 3, 4]} scale={2} />
      </Environment>

      {STOPS.map((s, i) => (
        <group key={s.kind} position={s.pos}>
          <Spinner speed={i % 2 ? -0.1 : 0.1}>
            <Piece kind={s.kind} finish="bone" />
          </Spinner>
        </group>
      ))}
      {DECOR.map((d, i) => (
        <Piece key={i} kind={d.kind} finish={d.finish} position={d.pos} />
      ))}
      <Floor />
    </Canvas>
  );
}
