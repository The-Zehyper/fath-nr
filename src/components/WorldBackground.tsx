'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, Lightformer, Sparkles, Stars } from '@react-three/drei';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

type Shape = 'knot' | 'ico' | 'torus' | 'octa' | 'dodeca';
// side: -1 left / 1 right edge of the viewport, y: depth down the page, z: distance behind content.
const OBJECTS: { shape: Shape; side: number; y: number; z: number; size: number; tone: 'silver' | 'purple' | 'dark' }[] = [
  { shape: 'knot', side: -1, y: -3, z: -2, size: 0.8, tone: 'silver' },
  { shape: 'ico', side: 1, y: -7, z: -3, size: 1, tone: 'purple' },
  { shape: 'torus', side: -1, y: -11, z: -2, size: 1, tone: 'silver' },
  { shape: 'dodeca', side: 1, y: -15, z: -2.5, size: 0.8, tone: 'dark' },
  { shape: 'octa', side: -1, y: -19, z: -3, size: 0.9, tone: 'purple' },
  { shape: 'knot', side: 1, y: -23, z: -2, size: 0.7, tone: 'silver' },
  { shape: 'ico', side: -1, y: -27, z: -3, size: 0.9, tone: 'silver' },
];
const TONES = {
  silver: { color: '#C9CED8', metalness: 1, roughness: 0.18, emissive: '#000000' },
  purple: { color: '#8B5CF6', metalness: 0.9, roughness: 0.22, emissive: '#3B1A8C' },
  dark: { color: '#1B1A2B', metalness: 1, roughness: 0.28, emissive: '#000000' },
};

function Geo({ shape }: { shape: Shape }) {
  if (shape === 'knot') return <torusKnotGeometry args={[0.6, 0.18, 160, 24, 2, 3]} />;
  if (shape === 'torus') return <torusGeometry args={[0.7, 0.07, 24, 120]} />;
  if (shape === 'octa') return <octahedronGeometry args={[0.8, 0]} />;
  if (shape === 'dodeca') return <dodecahedronGeometry args={[0.75, 0]} />;
  return <icosahedronGeometry args={[0.75, 1]} />;
}

function World({ still }: { still: boolean }) {
  const rig = useRef<THREE.Group>(null);
  const { viewport } = useThree();
  const small = viewport.width < 5;
  const scrollRef = useRef(0);
  useFrame((state, delta) => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const target = window.scrollY / max;
    scrollRef.current += (target - scrollRef.current) * Math.min(1, delta * 3);
    const span = 27 * (small ? 0.8 : 1);
    state.camera.position.y += (-scrollRef.current * span - state.camera.position.y) * Math.min(1, delta * 4);
    state.camera.position.x += (state.pointer.x * 0.35 - state.camera.position.x) * Math.min(1, delta * 2);
    state.camera.lookAt(0, state.camera.position.y, 0);
    if (rig.current) rig.current.rotation.y += delta * 0.02;
  });
  return (
    <>
      <fog attach="fog" args={['#07070f', 8, 26]} />
      <ambientLight intensity={0.25} />
      <pointLight position={[4, 2, 4]} intensity={30} color="#A78BFA" />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={4} position={[0, 4, 3]} scale={[8, 2, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={3} position={[-5, 0, 2]} scale={[2, 6, 1]} color="#8B5CF6" />
        <Lightformer form="ring" intensity={2} position={[5, -1, -3]} scale={4} color="#C9CED8" />
      </Environment>
      <Stars radius={40} depth={30} count={small ? 500 : 1400} factor={3} fade speed={still ? 0 : 0.4} />
      <group ref={rig}>
        {OBJECTS.map((o, i) => {
          const t = TONES[o.tone];
          const x = o.side * viewport.width * (small ? 0.46 : 0.38);
          const k = o.size * (small ? 0.55 : 1);
          return (
            <Float key={i} speed={still ? 0 : 0.9} rotationIntensity={still ? 0 : 0.7} floatIntensity={0.5}>
              <mesh position={[x, o.y, o.z]} scale={k}>
                <Geo shape={o.shape} />
                <meshPhysicalMaterial color={t.color} metalness={t.metalness} roughness={t.roughness} emissive={t.emissive} emissiveIntensity={0.35} clearcoat={1} envMapIntensity={1.4} />
              </mesh>
            </Float>
          );
        })}
      </group>
      <Sparkles count={small ? 30 : 90} scale={[14, 60, 8]} position={[0, -13, -1]} size={2} speed={still ? 0 : 0.25} color="#C4B5FD" opacity={0.5} />
    </>
  );
}

/** One fixed WebGL canvas behind the whole page. The camera travels down the world as the page scrolls. */
export function WorldBackground() {
  const [still, setStill] = useState(false);
  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)');
    setStill(m.matches);
  }, []);
  return (
    <div className="world-bg" aria-hidden="true">
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 8], fov: 45 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }} frameloop={still ? 'demand' : 'always'}>
        <World still={still} />
      </Canvas>
    </div>
  );
}
