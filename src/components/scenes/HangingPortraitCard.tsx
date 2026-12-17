'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';

const CARD_MODEL_URL = '/models/portrait-card.glb';
const PORTRAIT_URL = '/me.png';
const LANYARD_URL = '/models/card-lanyard.png';
const RIBBON_SEGMENTS = 36;

type CardModel = {
  nodes: {
    card: THREE.Mesh;
    clip: THREE.Mesh;
    clamp: THREE.Mesh;
  };
  materials: {
    base: THREE.MeshStandardMaterial;
    metal: THREE.MeshStandardMaterial;
  };
};

type HangingPortraitCardProps = {
  compact: boolean;
};

function createRibbonGeometry() {
  const geometry = new THREE.BufferGeometry();
  const vertexCount = (RIBBON_SEGMENTS + 1) * 2;
  const positions = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const indices: number[] = [];

  for (let index = 0; index <= RIBBON_SEGMENTS; index += 1) {
    const vertex = index * 2;
    const u = (index / RIBBON_SEGMENTS) * 2.4;
    uvs[vertex * 2] = u;
    uvs[vertex * 2 + 1] = 0;
    uvs[(vertex + 1) * 2] = u;
    uvs[(vertex + 1) * 2 + 1] = 1;

    if (index < RIBBON_SEGMENTS) {
      const a = vertex;
      const b = vertex + 1;
      const c = vertex + 2;
      const d = vertex + 3;
      indices.push(a, b, c, b, d, c);
    }
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 8);
  return geometry;
}

export function HangingPortraitCard({ compact }: HangingPortraitCardProps) {
  const cardRoot = useRef<THREE.Group>(null);
  const animationStart = useRef<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const viewportWidth = useThree((state) => state.viewport.width);

  const { nodes, materials } = useGLTF(CARD_MODEL_URL) as unknown as CardModel;
  const portraitSource = useTexture(PORTRAIT_URL);
  const lanyardSource = useTexture(LANYARD_URL);

  const modelScale = compact ? 1.02 : 1.38;
  const basePosition = useMemo(
    () => ({
      x: compact ? -1.12 : Math.min(-0.02, viewportWidth * 0.015),
      y: compact ? -0.08 : -0.58,
      z: compact ? 1.42 : 1.52,
    }),
    [compact, viewportWidth],
  );
  const anchor = useMemo(
    () => new THREE.Vector3(basePosition.x - modelScale * 0.1, basePosition.y + modelScale * 2.08, basePosition.z - 0.02),
    [basePosition, modelScale],
  );

  const portraitTexture = useMemo(() => {
    const texture = portraitSource.clone();
    // Crop the transparent canvas to the actual cut-out while keeping the portrait proportions.
    texture.offset.set(0.095, 0);
    texture.repeat.set(0.81, 0.97);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }, [portraitSource]);

  const lanyardTexture = useMemo(() => {
    const texture = lanyardSource.clone();
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
    return texture;
  }, [lanyardSource]);

  const portraitMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: portraitTexture,
        transparent: true,
        alphaTest: 0.025,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
    [portraitTexture],
  );

  const lanyardMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: lanyardTexture,
        metalness: 0.22,
        roughness: 0.42,
        side: THREE.DoubleSide,
      }),
    [lanyardTexture],
  );

  const ribbonGeometry = useMemo(() => createRibbonGeometry(), []);
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()],
        false,
        'catmullrom',
        0.45,
      ),
    [],
  );
  const scratch = useMemo(
    () => ({
      cardTop: new THREE.Vector3(),
      topOffset: new THREE.Vector3(),
      controlA: new THREE.Vector3(),
      controlB: new THREE.Vector3(),
      point: new THREE.Vector3(),
      tangent: new THREE.Vector3(),
      side: new THREE.Vector3(),
    }),
    [],
  );

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = () => setReducedMotion(motionQuery.matches);
    updateMotionPreference();
    motionQuery.addEventListener?.('change', updateMotionPreference);
    return () => motionQuery.removeEventListener?.('change', updateMotionPreference);
  }, []);

  useEffect(() => {
    return () => {
      portraitTexture.dispose();
      lanyardTexture.dispose();
      portraitMaterial.dispose();
      lanyardMaterial.dispose();
      ribbonGeometry.dispose();
    };
  }, [lanyardMaterial, lanyardTexture, portraitMaterial, portraitTexture, ribbonGeometry]);

  useFrame((state) => {
    const card = cardRoot.current;
    if (!card) return;

    if (animationStart.current === null) animationStart.current = state.clock.elapsedTime;
    const elapsed = Math.max(0, state.clock.elapsedTime - animationStart.current);
    const damping = reducedMotion ? 0 : Math.exp(-elapsed * 1.72);
    const settledSway = reducedMotion ? 0 : Math.min(1, Math.max(0, (elapsed - 1.15) / 0.9));

    // A damped spring gives the badge a clear drop, a soft rebound, then a tiny idle wobble.
    const drop = reducedMotion ? 0 : modelScale * 0.96 * damping * Math.cos(elapsed * 4.9);
    const drift = reducedMotion ? 0 : modelScale * 0.16 * damping * Math.sin(elapsed * 4.15);
    const idle = reducedMotion ? 0 : settledSway;
    const idleSwing = Math.sin(elapsed * 1.55 + 0.35) * 0.042 * idle;
    const idleTwist = Math.sin(elapsed * 1.12 + 0.8) * 0.026 * idle;

    card.position.set(basePosition.x + drift + Math.sin(elapsed * 1.55 + 0.35) * 0.035 * idle, basePosition.y + drop + Math.sin(elapsed * 0.86) * 0.012 * idle, basePosition.z);
    card.rotation.set(
      0.055 * damping * Math.sin(elapsed * 4.7) + Math.sin(elapsed * 1.38) * 0.018 * idle,
      0.085 * damping * Math.sin(elapsed * 4.25) + idleTwist * 0.45,
      0.16 * damping * Math.cos(elapsed * 4.85) + idleSwing + idleTwist,
    );

    scratch.topOffset.set(0, modelScale * 0.7, 0).applyQuaternion(card.quaternion);
    scratch.cardTop.copy(card.position).add(scratch.topOffset);
    scratch.controlA.copy(anchor).lerp(scratch.cardTop, 0.34);
    scratch.controlA.x -= drift * 0.16;
    scratch.controlA.z += 0.05;
    scratch.controlB.copy(anchor).lerp(scratch.cardTop, 0.72);
    scratch.controlB.x += drift * 0.42;
    scratch.controlB.z += 0.08;

    curve.points[0].copy(anchor);
    curve.points[1].copy(scratch.controlA);
    curve.points[2].copy(scratch.controlB);
    curve.points[3].copy(scratch.cardTop);

    const positionAttribute = ribbonGeometry.attributes.position as THREE.BufferAttribute;
    const ribbonWidth = modelScale * 0.062;
    for (let index = 0; index <= RIBBON_SEGMENTS; index += 1) {
      const t = index / RIBBON_SEGMENTS;
      curve.getPoint(t, scratch.point);
      curve.getTangent(t, scratch.tangent).normalize();
      scratch.side.set(-scratch.tangent.y, scratch.tangent.x, 0).normalize().multiplyScalar(ribbonWidth * 0.5);
      positionAttribute.setXYZ(index * 2, scratch.point.x + scratch.side.x, scratch.point.y + scratch.side.y, scratch.point.z + scratch.side.z);
      positionAttribute.setXYZ(index * 2 + 1, scratch.point.x - scratch.side.x, scratch.point.y - scratch.side.y, scratch.point.z - scratch.side.z);
    }
    positionAttribute.needsUpdate = true;
    ribbonGeometry.computeVertexNormals();
  });

  return (
    <>
      <mesh position={anchor} rotation={[0.3, 0.1, 0.22]}>
        <torusGeometry args={[modelScale * 0.075, modelScale * 0.012, 10, 28]} />
        <meshPhysicalMaterial color="#C4B5FD" metalness={0.92} roughness={0.18} clearcoat={1} />
      </mesh>

      <mesh geometry={ribbonGeometry} material={lanyardMaterial} frustumCulled={false} />

      <group
        ref={cardRoot}
        position={[basePosition.x, basePosition.y + modelScale * 0.96, basePosition.z]}
      >
        <group scale={modelScale} position={[0, -0.52, -0.05]}>
          <mesh geometry={nodes.card.geometry}>
            <meshPhysicalMaterial
              map={materials.base.map}
              clearcoat={1}
              clearcoatRoughness={0.15}
              roughness={0.3}
              metalness={0.5}
            />
          </mesh>

          {/* A dark inset keeps the supplied cut-out portrait readable on the original card. */}
          <mesh position={[0, 0.51, 0.012]}>
            <planeGeometry args={[0.635, 0.81]} />
            <meshPhysicalMaterial color="#17172D" metalness={0.32} roughness={0.38} clearcoat={0.55} />
          </mesh>
          <mesh position={[0, 0.51, 0.021]} material={portraitMaterial}>
            <planeGeometry args={[0.585, 0.705]} />
          </mesh>

          <mesh geometry={nodes.clip.geometry} material={materials.metal} />
          <mesh geometry={nodes.clamp.geometry} material={materials.metal} />
        </group>
      </group>
    </>
  );
}

useGLTF.preload(CARD_MODEL_URL);
