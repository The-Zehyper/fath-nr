'use client';

import { Html, Sparkles, Float, useGLTF, useTexture } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import React, { Suspense, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  blobFragmentShader,
  blobVertexShader,
  portraitFragmentShader,
  portraitVertexShader,
  shadowFragmentShader,
} from '@/shaders/materials';
import { stack } from '@/lib/content';
import { HangingPortraitCard } from '@/components/scenes/HangingPortraitCard';

// Procedural torus, knot, icosahedron, and point-field primitives also reference the
// Three.js example ecosystem: https://threejs.org/examples/
const BOOMBOX_URL =
  'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/BoomBox/glTF-Binary/BoomBox.glb';

function useCompactScene() {
  return useThree((state) => state.size.width <= 760);
}

function PortraitMesh() {
  const texture = useTexture('/me.png');
  const pointer = useThree((state) => state.pointer);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: texture },
          uTime: { value: 0 },
          uMouse: { value: new THREE.Vector2(0, 0) },
        },
        vertexShader: portraitVertexShader,
        fragmentShader: portraitFragmentShader,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [texture],
  );

  texture.colorSpace = THREE.SRGBColorSpace;
  useFrame((state, delta) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    (material.uniforms.uMouse.value as THREE.Vector2).lerp(pointer, Math.min(1, delta * 1.8));
  });

  return (
    <mesh position={[0, 0, 0.72]} scale={[2.15, 2.15, 1]} material={material}>
      <planeGeometry args={[1, 1, 64, 64]} />
    </mesh>
  );
}

function PhotoShadow() {
  const material = useMemo(
    () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fragmentShader: shadowFragmentShader, vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }` }),
    [],
  );
  return (
    <mesh position={[0, -1.05, 0.18]} scale={[2.2, 0.5, 1]} material={material}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}

function OrbitRings() {
  const group = useRef<THREE.Group>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  useFrame((state, delta) => {
    if (group.current) {
      group.current.rotation.y += delta * 0.12;
      group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.18) * 0.12;
    }
    if (ringA.current) ringA.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.24) * 0.18;
    if (ringB.current) ringB.current.rotation.y += delta * -0.18;
  });
  return (
    <group ref={group}>
      <mesh ref={ringA} rotation={[0.42, 0.15, 0.22]}>
        <torusGeometry args={[2.02, 0.009, 8, 220]} />
        <meshBasicMaterial color="#1E6FFF" transparent opacity={0.82} />
      </mesh>
      <mesh ref={ringB} rotation={[1.05, 0.6, -0.38]}>
        <torusGeometry args={[2.22, 0.006, 8, 220]} />
        <meshBasicMaterial color="#16C784" transparent opacity={0.75} />
      </mesh>
      <mesh rotation={[0.2, 0.1, 1.1]}>
        <torusGeometry args={[2.38, 0.003, 6, 220]} />
        <meshBasicMaterial color="#7FB3FF" transparent opacity={0.5} />
      </mesh>
    </group>
  );
}

function BoomBoxFallback() {
  return (
    <group scale={0.35}>
      <mesh>
        <boxGeometry args={[1.7, 0.75, 0.42]} />
        <meshStandardMaterial color="#0A2540" metalness={0.72} roughness={0.26} />
      </mesh>
      {[-0.48, 0.48].map((x) => (
        <group key={x} position={[x, 0, 0.24]}>
          <mesh>
            <cylinderGeometry args={[0.25, 0.25, 0.05, 32]} />
            <meshStandardMaterial color="#7FB3FF" metalness={0.65} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0, 0.035]}>
            <cylinderGeometry args={[0.16, 0.16, 0.06, 32]} />
            <meshStandardMaterial color="#0B3D2E" metalness={0.32} roughness={0.48} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function KhronosBoomBox() {
  // External model source: Khronos glTF-Sample-Assets / Models / BoomBox (CC0 1.0).
  // Source and license notes: https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/BoomBox
  const { scene } = useGLTF(BOOMBOX_URL);
  const clone = useMemo(() => scene.clone(true), [scene]);
  return <primitive object={clone} scale={0.38} />;
}

class AssetBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function FloatingBoomBox() {
  const ref = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.22;
    ref.current.position.y = -1.42 + Math.sin(state.clock.elapsedTime * 0.8) * 0.07;
  });
  return (
    <group ref={ref} position={[-1.55, -1.42, 0.65]} rotation={[0.1, -0.3, -0.12]}>
      <AssetBoundary fallback={<BoomBoxFallback />}>
        <Suspense fallback={<BoomBoxFallback />}>
          <KhronosBoomBox />
        </Suspense>
      </AssetBoundary>
    </group>
  );
}

export function HeroScene() {
  const compact = useCompactScene();
  const viewport = useThree((state) => state.viewport);
  // Stage placement: portrait sits right on desktop, lower-centre on mobile; never over the copy.
  const stage: [number, number, number] = compact ? [0.35, -viewport.height * 0.24, 0] : [viewport.width * 0.24, -0.1, 0];
  const stageScale = compact ? Math.min(0.95, viewport.width / 3.2) : 1;
  return (
    <>
      <ambientLight intensity={1.15} />
      <pointLight position={[3, 2, 4]} intensity={28} color="#7FB3FF" />
      <pointLight position={[-3, -2, -2]} intensity={18} color="#16C784" />
      <group position={stage} scale={stageScale}>
        <OrbitRings />
        <PhotoShadow />
        <PortraitMesh />
        <FloatingBoomBox />
        <HangingPortraitCard compact={compact} />
        <Float speed={1.3} rotationIntensity={0.3} floatIntensity={0.22}>
          <mesh position={[-2.02, 1.15, 0.3]}>
            <icosahedronGeometry args={[0.13, 1]} />
            <meshStandardMaterial color="#16C784" metalness={0.55} roughness={0.24} />
          </mesh>
        </Float>
        <Float speed={1.05} rotationIntensity={0.45} floatIntensity={0.18}>
          <mesh position={[2.0, 0.95, -0.3]}>
            <octahedronGeometry args={[0.17, 0]} />
            <meshStandardMaterial color="#1E6FFF" metalness={0.55} roughness={0.22} />
          </mesh>
        </Float>
        <Float speed={0.72} rotationIntensity={0.55} floatIntensity={0.24}>
          <mesh position={[-2.28, -0.55, 0.25]} rotation={[0.3, 0.2, 0.4]}>
            <torusKnotGeometry args={[0.34, 0.075, 96, 12, 2, 3]} />
            <meshPhysicalMaterial color="#A78BFA" metalness={0.86} roughness={0.16} clearcoat={1} emissive="#4C1D95" emissiveIntensity={0.22} />
          </mesh>
        </Float>
        <Float speed={0.9} rotationIntensity={0.42} floatIntensity={0.2}>
          <mesh position={[2.18, -0.62, 0.15]} rotation={[0.4, 0.6, 0.2]}>
            <dodecahedronGeometry args={[0.34, 0]} />
            <meshPhysicalMaterial color="#D8D4FE" metalness={0.92} roughness={0.12} clearcoat={1} />
          </mesh>
        </Float>
        <Float speed={0.65} rotationIntensity={0.38} floatIntensity={0.16}>
          <mesh position={[-1.85, 1.72, -0.25]} rotation={[0.8, 0.3, 0.5]}>
            <torusGeometry args={[0.36, 0.035, 12, 72]} />
            <meshStandardMaterial color="#8B5CF6" metalness={0.78} roughness={0.2} emissive="#6D28D9" emissiveIntensity={0.3} />
          </mesh>
        </Float>
        <Float speed={0.8} rotationIntensity={0.5} floatIntensity={0.22}>
          <mesh position={[2.35, 1.72, -0.45]} rotation={[0.3, 0.7, 0.1]}>
            <octahedronGeometry args={[0.28, 1]} />
            <meshPhysicalMaterial color="#64748B" metalness={0.94} roughness={0.14} wireframe />
          </mesh>
        </Float>
      </group>
      <Sparkles count={compact ? 18 : 42} scale={[5.2, 5.2, 2.2]} size={1.5} speed={0.18} color="#7FB3FF" opacity={0.56} />
    </>
  );
}

function BlobMesh() {
  const ref = useRef<THREE.Mesh>(null);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: blobVertexShader,
        fragmentShader: blobFragmentShader,
      }),
    [],
  );
  useFrame((state, delta) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    if (ref.current) {
      ref.current.rotation.y += delta * 0.12;
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.23) * 0.14;
    }
  });
  return (
    <mesh ref={ref} material={material} scale={1.52}>
      <icosahedronGeometry args={[1, 7]} />
    </mesh>
  );
}

export function AboutScene() {
  const compact = useCompactScene();
  const orbit = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (orbit.current) orbit.current.rotation.z += delta * 0.08;
  });
  return (
    <>
      <ambientLight intensity={0.8} />
      <pointLight position={[2, 3, 4]} intensity={35} color="#7FB3FF" />
      <pointLight position={[-3, -2, 1]} intensity={26} color="#16C784" />
      <Float speed={1.15} rotationIntensity={0.16} floatIntensity={0.25}>
        <BlobMesh />
      </Float>
      <group ref={orbit}>
        <mesh rotation={[1.15, 0.2, 0.4]}>
          <torusGeometry args={[2.05, 0.009, 8, 180]} />
          <meshBasicMaterial color="#1E6FFF" transparent opacity={0.7} />
        </mesh>
        <mesh rotation={[0.25, 1.1, 0.1]}>
          <torusGeometry args={[2.2, 0.006, 8, 180]} />
          <meshBasicMaterial color="#16C784" transparent opacity={0.65} />
        </mesh>
      </group>
      <Sparkles count={compact ? 14 : 32} scale={[4.8, 4.8, 3]} size={1.4} speed={0.2} color="#7FB3FF" opacity={0.45} />
    </>
  );
}

function TechOrbit() {
  const group = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const nodes = useMemo(
    () =>
      stack.map((item, index) => {
        const angle = (index / stack.length) * Math.PI * 2;
        const radius = index % 2 === 0 ? 1.92 : 2.08;
        return {
          ...item,
          position: [Math.cos(angle) * radius, Math.sin(angle) * radius * 0.74, Math.sin(angle) * 0.48] as [number, number, number],
          size: index === 2 ? 0.2 : 0.16,
        };
      }),
    [],
  );

  useFrame((state, delta) => {
    if (group.current) {
      group.current.rotation.z += delta * (hovered ? 0.018 : 0.075);
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.18) * 0.12;
    }
  });

  return (
    <group ref={group}>
      <mesh rotation={[0.4, 0.2, 0.3]}>
        <torusGeometry args={[1.55, 0.009, 8, 200]} />
        <meshBasicMaterial color="#1E6FFF" transparent opacity={0.74} />
      </mesh>
      <mesh rotation={[1.25, 0.2, -0.6]}>
        <torusGeometry args={[2.35, 0.005, 8, 200]} />
        <meshBasicMaterial color="#16C784" transparent opacity={0.58} />
      </mesh>
      <Float speed={0.8} rotationIntensity={0.28} floatIntensity={0.13}>
        <mesh>
          <icosahedronGeometry args={[0.78, 2]} />
          <meshPhysicalMaterial color="#0A2540" metalness={0.72} roughness={0.18} clearcoat={0.9} />
        </mesh>
      </Float>
      {nodes.map((node, index) => (
        <group key={node.name} position={node.position}>
          <mesh
            onPointerOver={(event) => {
              event.stopPropagation();
              setHovered(node.name);
            }}
            onPointerOut={() => setHovered(null)}
            scale={hovered === node.name ? 1.42 : 1}
          >
            <sphereGeometry args={[node.size, 32, 32]} />
            <meshPhysicalMaterial
              color={index % 2 === 0 ? '#1E6FFF' : '#16C784'}
              metalness={0.52}
              roughness={0.2}
              emissive={hovered === node.name ? (index % 2 === 0 ? '#1E6FFF' : '#16C784') : '#0A2540'}
              emissiveIntensity={hovered === node.name ? 0.36 : 0.06}
            />
          </mesh>
          <Html position={[0, -0.33, 0]} center distanceFactor={8}>
            <span className={`scene-label ${hovered === node.name ? 'is-hot' : ''}`}>{node.name}</span>
          </Html>
        </group>
      ))}
    </group>
  );
}

export function SkillsScene() {
  const compact = useCompactScene();
  return (
    <>
      <ambientLight intensity={0.8} />
      <pointLight position={[3, 3, 4]} intensity={28} color="#7FB3FF" />
      <pointLight position={[-3, -2, 1]} intensity={25} color="#16C784" />
      <TechOrbit />
      <Sparkles count={compact ? 20 : 44} scale={[5.5, 5.5, 3]} size={1.5} speed={0.22} color="#7FB3FF" opacity={0.5} />
    </>
  );
}

export function ProjectsScene() {
  const compact = useCompactScene();
  const ref = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.x += delta * 0.11;
    ref.current.rotation.y += delta * 0.16;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.55) * 0.12;
  });
  return (
    <>
      <ambientLight intensity={0.7} />
      <pointLight position={[2, 3, 4]} intensity={32} color="#7FB3FF" />
      <pointLight position={[-3, -1, -2]} intensity={22} color="#16C784" />
      <group ref={ref}>
        <mesh>
          <torusKnotGeometry args={[1.25, 0.035, 180, 16, 2, 5]} />
          <meshPhysicalMaterial color="#0A2540" metalness={0.82} roughness={0.18} clearcoat={1} />
        </mesh>
        <mesh rotation={[1.1, 0.2, 0.5]}>
          <torusGeometry args={[1.72, 0.008, 8, 160]} />
          <meshBasicMaterial color="#1E6FFF" transparent opacity={0.76} />
        </mesh>
      </group>
      <Sparkles count={compact ? 18 : 40} scale={[5, 4.5, 3]} size={1.5} speed={0.16} color="#16C784" opacity={0.4} />
    </>
  );
}

function ParticleField({ count = 130 }: { count?: number }) {
  const points = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const data = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      data[index * 3] = (Math.random() - 0.5) * 6.2;
      data[index * 3 + 1] = (Math.random() - 0.5) * 4.7;
      data[index * 3 + 2] = (Math.random() - 0.5) * 2.6;
    }
    return data;
  }, [count]);

  useFrame((state) => {
    if (!points.current) return;
    const attr = points.current.geometry.attributes.position as THREE.BufferAttribute;
    const array = attr.array as Float32Array;
    for (let index = 0; index < count; index += 1) {
      const yIndex = index * 3 + 1;
      array[yIndex] = positions[yIndex] + Math.sin(state.clock.elapsedTime * 0.36 + index * 0.71) * 0.055;
    }
    attr.needsUpdate = true;
    points.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.12) * 0.08;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#1E6FFF" size={0.025} transparent opacity={0.75} sizeAttenuation />
    </points>
  );
}

export function ContactScene() {
  const compact = useCompactScene();
  const rings = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (!rings.current) return;
    rings.current.rotation.y += delta * 0.09;
    rings.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.18) * 0.1;
  });
  return (
    <>
      <ambientLight intensity={0.65} />
      <pointLight position={[0, 2, 4]} intensity={28} color="#7FB3FF" />
      <ParticleField count={compact ? 54 : 150} />
      <group ref={rings}>
        {[1.15, 1.48, 1.82].map((radius, index) => (
          <mesh key={radius} rotation={[0.6 + index * 0.4, index * 0.3, index * 0.2]}>
            <torusGeometry args={[radius, 0.007, 8, 180]} />
            <meshBasicMaterial color={index === 1 ? '#16C784' : '#1E6FFF'} transparent opacity={0.48} />
          </mesh>
        ))}
      </group>
      <Float speed={0.9} rotationIntensity={0.3} floatIntensity={0.2}>
        <mesh position={[0.1, 0, 0.1]}>
          <icosahedronGeometry args={[0.72, 3]} />
          <meshPhysicalMaterial color="#0A2540" metalness={0.82} roughness={0.19} clearcoat={1} />
        </mesh>
      </Float>
    </>
  );
}

export function FooterScene() {
  const compact = useCompactScene();
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.x += delta * 0.2;
    ref.current.rotation.y += delta * 0.26;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.08;
  });
  return (
    <>
      <ambientLight intensity={0.8} />
      <pointLight position={[2, 2, 3]} intensity={20} color="#7FB3FF" />
      <mesh ref={ref}>
        <torusKnotGeometry args={[0.72, 0.025, 120, 14, 2, 3]} />
        <meshPhysicalMaterial color="#16C784" metalness={0.7} roughness={0.2} clearcoat={1} />
      </mesh>
      <Sparkles count={compact ? 10 : 24} scale={[3.5, 2.7, 2.4]} size={1.3} speed={0.17} color="#7FB3FF" opacity={0.5} />
    </>
  );
}
