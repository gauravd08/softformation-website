"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei/core/RoundedBox";
import { useEffect, useRef } from "react";
import type { Group } from "three";
function Assembly({
  open,
  dark,
  turn,
  running,
}: {
  open: boolean;
  dark: boolean;
  turn: number;
  running: boolean;
}) {
  const root = useRef<Group>(null),
    lid = useRef<Group>(null),
    base = useRef<Group>(null);
  const drift = useRef(0);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [open, dark, turn, running, invalidate]);
  useFrame((_, dt) => {
    if (!root.current || !lid.current || !base.current) return;
    const f = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 1
      : 1 - Math.exp(-Math.min(0.1, dt) * 7);
    if (running) drift.current += Math.min(dt, 0.05) * 0.24;
    const angle = turn + drift.current;
    const target = open ? 0.99 : 0.24;
    lid.current.position.y += (target - lid.current.position.y) * f;
    base.current.position.y = -lid.current.position.y;
    root.current.rotation.y += (angle - root.current.rotation.y) * f;
    if (
      running ||
      Math.abs(target - lid.current.position.y) +
        Math.abs(angle - root.current.rotation.y) >
        0.001
    )
      invalidate();
  });
  const shell = dark ? "#425166" : "#c2d7e2";
  return (
    <group rotation={[0.59, 0, -0.18]}>
      <group ref={root}>
        <group ref={lid}>
          <RoundedBox args={[2.65, 0.36, 1.82]} radius={0.17} smoothness={5}>
            <meshStandardMaterial
              color={shell}
              metalness={0.49}
              roughness={0.28}
            />
          </RoundedBox>
          {[0.24, 0.36, 0.49].map((r) => (
            <mesh
              key={r}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[-0.46, 0.181, 0]}
            >
              <ringGeometry args={[r - 0.016, r, 56]} />
              <meshBasicMaterial color={dark ? "#90efff" : "#265369"} />
            </mesh>
          ))}
          <mesh position={[0.89, 0.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.055, 32]} />
            <meshBasicMaterial color="#14ffef" />
          </mesh>
        </group>
        <RoundedBox args={[2.38, 0.07, 1.56]} radius={0.03}>
          <meshStandardMaterial color="#005455" />
        </RoundedBox>
        {Array.from({ length: 22 }, (_, i) => (
          <mesh key={i} position={[-1 + i * 0.094, 0.045, 0.62]}>
            <boxGeometry args={[0.05, 0.015, 0.14]} />
            <meshStandardMaterial color="#ffcf87" metalness={0.46} />
          </mesh>
        ))}
        <mesh position={[-0.5, 0.07, 0]}>
          <cylinderGeometry args={[0.49, 0.49, 0.1, 64]} />
          <meshStandardMaterial color="#cad7df" metalness={0.65} />
        </mesh>
        <mesh position={[0.49, 0.09, 0]}>
          <boxGeometry args={[0.66, 0.11, 0.69]} />
          <meshStandardMaterial color="#172435" />
        </mesh>
        {Array.from({ length: 10 }, (_, i) => (
          <mesh key={i} position={[0.23 + i * 0.057, 0.05, 0]}>
            <boxGeometry args={[0.023, 0.023, 0.87]} />
            <meshStandardMaterial color="#dfb475" />
          </mesh>
        ))}
        <group ref={base}>
          <RoundedBox args={[2.65, 0.32, 1.82]} radius={0.15}>
            <meshStandardMaterial
              color={shell}
              metalness={0.45}
              roughness={0.3}
            />
          </RoundedBox>
          <RoundedBox
            position={[0, 0.15, 0]}
            args={[2.55, 0.08, 1.77]}
            radius={0.04}
          >
            <meshStandardMaterial color="#0b1823" />
          </RoundedBox>
        </group>
      </group>
    </group>
  );
}
export default function Device(props: {
  open: boolean;
  dark: boolean;
  turn: number;
  running: boolean;
}) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6.7], fov: 34 }}
      gl={{ alpha: true, antialias: true }}
    >
      <ambientLight intensity={0.85} />
      <directionalLight position={[-3, 5, 2]} intensity={3.8} />
      <directionalLight position={[1, 1, -2]} color="#5deaff" intensity={5} />
      <pointLight position={[1, 0, 2]} color="#3099ff" intensity={6} />
      <Assembly {...props} />
    </Canvas>
  );
}
