import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const LANE_WIDTH = 3.5;
export const TRACK_START_Z = 0;
export const TRACK_FINISH_Z = -320;
export const TRACK_LENGTH = Math.abs(TRACK_FINISH_Z - TRACK_START_Z);

export function getLaneX(laneIndex, laneCount = 2) {
  const count = Math.max(2, Math.min(6, laneCount));
  return (laneIndex - (count - 1) / 2) * LANE_WIDTH;
}

const THEME_PALETTES = {
  neon_coast: {
    sky: '#070b1a',
    fog: '#0a1126',
    asphalt: '#111827',
    shoulder: '#0b1220',
    rail: '#38bdf8',
    accent: '#c084fc',
    ground: '#060a16',
    buildingA: '#0f172a',
    buildingB: '#1e1b4b',
  },
  cyber_district: {
    sky: '#080714',
    fog: '#120a24',
    asphalt: '#11131f',
    shoulder: '#17152b',
    rail: '#f43f5e',
    accent: '#22d3ee',
    ground: '#070611',
    buildingA: '#131126',
    buildingB: '#1f1638',
  },
  mountain_pass: {
    sky: '#140c18',
    fog: '#1e1324',
    asphalt: '#18181b',
    shoulder: '#27272a',
    rail: '#f59e0b',
    accent: '#38bdf8',
    ground: '#120d17',
    buildingA: '#23192b',
    buildingB: '#312038',
  },
};

let cachedCheckerTexture = null;
function getCheckerTexture() {
  if (cachedCheckerTexture) return cachedCheckerTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const size = 16;
  for (let y = 0; y < 64; y += size) {
    for (let x = 0; x < 256; x += size) {
      const even = ((x / size) + (y / size)) % 2 === 0;
      ctx.fillStyle = even ? '#f8fafc' : '#0f172a';
      ctx.fillRect(x, y, size, size);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedCheckerTexture = tex;
  return tex;
}

function InstancedDashes({ laneCount, roadColor }) {
  const meshRef = useRef(null);
  const dividerCount = Math.max(1, laneCount - 1);
  const dashesPerDivider = 36;
  const totalInstances = dividerCount * dashesPerDivider;

  useEffect(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let d = 0; d < dividerCount; d++) {
      const x = ((d + 0.5) - (laneCount - 1) / 2) * LANE_WIDTH;
      for (let s = 0; s < dashesPerDivider; s++) {
        const z = TRACK_START_Z - 6 - s * 9.2;
        dummy.position.set(x, 0.025, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(idx++, dummy.matrix);
      }
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [dividerCount, laneCount, totalInstances]);

  return (
    <instancedMesh ref={meshRef} args={[null, null, totalInstances]}>
      <boxGeometry args={[0.14, 0.02, 4.2]} />
      <meshStandardMaterial color={roadColor} emissive={roadColor} emissiveIntensity={0.7} roughness={0.4} />
    </instancedMesh>
  );
}

function InstancedStreetLamps({ roadHalfWidth, railColor }) {
  const postRef = useRef(null);
  const bulbRef = useRef(null);
  const pairs = 20;
  const total = pairs * 2;

  useEffect(() => {
    if (!postRef.current || !bulbRef.current) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let i = 0; i < pairs; i++) {
      const z = TRACK_START_Z + 12 - i * 18.5;
      for (const side of [-1, 1]) {
        const x = side * (roadHalfWidth + 1.1);
        dummy.position.set(x, 3.1, z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        postRef.current.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(x - side * 0.7, 6.0, z);
        dummy.updateMatrix();
        bulbRef.current.setMatrixAt(idx, dummy.matrix);
        idx++;
      }
    }
    postRef.current.instanceMatrix.needsUpdate = true;
    bulbRef.current.instanceMatrix.needsUpdate = true;
  }, [roadHalfWidth]);

  return (
    <>
      <instancedMesh ref={postRef} args={[null, null, total]}>
        <boxGeometry args={[0.18, 6.2, 0.18]} />
        <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={bulbRef} args={[null, null, total]}>
        <boxGeometry args={[1.25, 0.12, 0.35]} />
        <meshStandardMaterial color="#f8fafc" emissive={railColor} emissiveIntensity={2.8} />
      </instancedMesh>
    </>
  );
}

function InstancedScenery({ roadHalfWidth, theme, palette }) {
  const blockRef = useRef(null);
  const stripRef = useRef(null);

  const items = useMemo(() => {
    const arr = [];
    const countPerSide = 26;
    for (let i = 0; i < countPerSide; i++) {
      const z = TRACK_START_Z + 22 - i * 15;
      for (const side of [-1, 1]) {
        // Pseudo-deterministic heights & offsets without Math.random in render
        const seed = (i * 17 + (side > 0 ? 7 : 3)) % 11;
        const distOut = roadHalfWidth + 8 + seed * 1.4;
        const height =
          theme === 'cyber_district'
            ? 14 + seed * 3.4
            : theme === 'mountain_pass'
              ? 8 + seed * 2.1
              : 7 + seed * 2.2;
        const width = theme === 'mountain_pass' ? 9 + seed * 0.7 : 4.5 + (seed % 4) * 1.2;
        arr.push({
          x: side * distOut,
          z,
          height,
          width,
          depth: theme === 'mountain_pass' ? 10 : 5 + (seed % 3) * 1.5,
          isMountain: theme === 'mountain_pass',
        });
      }
    }
    return arr;
  }, [roadHalfWidth, theme]);

  useEffect(() => {
    if (!blockRef.current || !stripRef.current) return;
    const dummy = new THREE.Object3D();
    items.forEach((it, idx) => {
      dummy.position.set(it.x, it.height / 2, it.z);
      dummy.rotation.set(0, it.isMountain ? (idx % 5) * 0.3 : 0, 0);
      dummy.scale.set(it.width, it.height, it.depth);
      dummy.updateMatrix();
      blockRef.current.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(
        it.x - Math.sign(it.x) * (it.width * 0.48),
        Math.max(1.2, it.height * 0.65),
        it.z
      );
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.18, it.isMountain ? 0.5 : it.height * 0.4, it.depth * 0.65);
      dummy.updateMatrix();
      stripRef.current.setMatrixAt(idx, dummy.matrix);
    });
    blockRef.current.instanceMatrix.needsUpdate = true;
    stripRef.current.instanceMatrix.needsUpdate = true;
  }, [items]);

  return (
    <>
      <instancedMesh ref={blockRef} args={[null, null, items.length]}>
        {theme === 'mountain_pass' ? (
          <coneGeometry args={[0.7, 1, 5]} />
        ) : (
          <boxGeometry args={[1, 1, 1]} />
        )}
        <meshStandardMaterial color={palette.buildingA} metalness={0.35} roughness={0.65} />
      </instancedMesh>
      <instancedMesh ref={stripRef} args={[null, null, items.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={palette.accent}
          emissive={palette.accent}
          emissiveIntensity={theme === 'mountain_pass' ? 0.9 : 1.8}
        />
      </instancedMesh>
    </>
  );
}

function FinishConfetti({ active, reducedMotion, roadWidth }) {
  const meshRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const count = 90;

  const particles = useMemo(() => {
    const colors = ['#38bdf8', '#facc15', '#f43f5e', '#4ade80', '#c084fc'];
    return Array.from({ length: count }).map((_, i) => ({
      x: ((i % 15) - 7) * (roadWidth / 13),
      y: 2 + ((i * 7) % 10) * 0.9,
      z: TRACK_FINISH_Z - 4 + ((i * 3) % 12) - 6,
      speedY: 1.8 + (i % 5) * 0.65,
      rotSpeed: 1.5 + (i % 4) * 0.8,
      color: new THREE.Color(colors[i % colors.length]),
    }));
  }, [roadWidth]);

  useEffect(() => {
    if (!meshRef.current) return;
    particles.forEach((p, idx) => meshRef.current.setColorAt(idx, p.color));
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [particles]);

  useFrame((state, delta) => {
    if (!active || !meshRef.current) return;
    const dt = reducedMotion ? 0 : Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    particles.forEach((p, idx) => {
      if (!reducedMotion) {
        p.y -= p.speedY * dt;
        if (p.y < 0.2) p.y = 10.5;
      }
      dummy.position.set(
        p.x + (reducedMotion ? 0 : Math.sin(t * 2 + idx) * 0.35),
        p.y,
        p.z
      );
      dummy.rotation.set(t * p.rotSpeed, t * 0.7, idx);
      dummy.scale.set(0.28, 0.14, 0.05);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(idx, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.35} metalness={0.2} emissiveIntensity={0.4} />
    </instancedMesh>
  );
}

export default function TrackEnvironment3D({
  laneCount = 2,
  trackTheme = 'neon_coast',
  racePhase = 'lobby',
  countdownSeconds = 3,
  reducedMotion = false,
}) {
  const palette = THEME_PALETTES[trackTheme] || THEME_PALETTES.neon_coast;
  const roadWidth = Math.max(2, Math.min(6, laneCount)) * LANE_WIDTH + 2.8;
  const roadHalfWidth = roadWidth / 2;
  const checkerTex = useMemo(() => getCheckerTexture(), []);

  // Countdown gantry signal lights
  const isCountdown = racePhase === 'countdown';
  const isGo = racePhase === 'racing' || racePhase === 'finished';
  const redLit = isCountdown && countdownSeconds >= 2;
  const amberLit = isCountdown && countdownSeconds === 1;
  const greenLit = isGo || (isCountdown && countdownSeconds <= 0);

  return (
    <group>
      <color attach="background" args={[palette.sky]} />
      <fog attach="fog" args={[palette.fog, 55, 240]} />

      {/* Ground expanse */}
      <mesh position={[0, -0.08, -170]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[280, 480]} />
        <meshStandardMaterial color={palette.ground} roughness={0.95} />
      </mesh>

      {/* Main Asphalt Highway */}
      <mesh position={[0, 0, -170]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[roadWidth, 430]} />
        <meshStandardMaterial color={palette.asphalt} roughness={0.78} metalness={0.12} />
      </mesh>

      {/* Left & Right Curbs + Glowing Rails */}
      <mesh position={[-roadHalfWidth + 0.25, 0.06, -170]} receiveShadow>
        <boxGeometry args={[0.5, 0.12, 430]} />
        <meshStandardMaterial color={palette.shoulder} roughness={0.6} />
      </mesh>
      <mesh position={[roadHalfWidth - 0.25, 0.06, -170]} receiveShadow>
        <boxGeometry args={[0.5, 0.12, 430]} />
        <meshStandardMaterial color={palette.shoulder} roughness={0.6} />
      </mesh>
      <mesh position={[-roadHalfWidth + 0.05, 0.42, -170]}>
        <boxGeometry args={[0.12, 0.12, 430]} />
        <meshStandardMaterial color={palette.rail} emissive={palette.rail} emissiveIntensity={2.0} />
      </mesh>
      <mesh position={[roadHalfWidth - 0.05, 0.42, -170]}>
        <boxGeometry args={[0.12, 0.12, 430]} />
        <meshStandardMaterial color={palette.rail} emissive={palette.rail} emissiveIntensity={2.0} />
      </mesh>

      {/* Dashed Lane Dividers */}
      <InstancedDashes laneCount={laneCount} roadColor="#cbd5e1" />

      {/* Street Lamps */}
      <InstancedStreetLamps roadHalfWidth={roadHalfWidth} railColor={palette.rail} />

      {/* City / Coastal / Alpine Flanking Scenery */}
      <InstancedScenery roadHalfWidth={roadHalfWidth} theme={trackTheme} palette={palette} />

      {/* Start Line Strip & Countdown Gantry at Z = 0 */}
      <group position={[0, 0, TRACK_START_Z]}>
        <mesh position={[0, 0.03, -2.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[roadWidth - 1.2, 1.3]} />
          <meshStandardMaterial map={checkerTex} roughness={0.5} />
        </mesh>

        {/* Gantry Pillars & Crossbar */}
        <mesh position={[-roadHalfWidth - 0.2, 3.4, -2.4]}>
          <boxGeometry args={[0.45, 6.8, 0.45]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[roadHalfWidth + 0.2, 3.4, -2.4]}>
          <boxGeometry args={[0.45, 6.8, 0.45]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 6.5, -2.4]}>
          <boxGeometry args={[roadWidth + 1.2, 0.75, 0.55]} />
          <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.25} />
        </mesh>

        {/* 3 Countdown Signal Pods */}
        <mesh position={[-1.4, 6.5, -2.1]}>
          <sphereGeometry args={[0.26, 16, 16]} />
          <meshStandardMaterial
            color={redLit ? '#ef4444' : '#3f1d1d'}
            emissive="#ef4444"
            emissiveIntensity={redLit ? 3.5 : 0.15}
          />
        </mesh>
        <mesh position={[0, 6.5, -2.1]}>
          <sphereGeometry args={[0.26, 16, 16]} />
          <meshStandardMaterial
            color={amberLit ? '#f59e0b' : '#3d2a12'}
            emissive="#f59e0b"
            emissiveIntensity={amberLit ? 3.5 : 0.15}
          />
        </mesh>
        <mesh position={[1.4, 6.5, -2.1]}>
          <sphereGeometry args={[0.26, 16, 16]} />
          <meshStandardMaterial
            color={greenLit ? '#22c55e' : '#14331f'}
            emissive="#22c55e"
            emissiveIntensity={greenLit ? 3.8 : 0.15}
          />
        </mesh>
      </group>

      {/* Distance Checkpoint Strips at 50% and 75% */}
      {[0.5, 0.75].map((pct) => (
        <group key={pct} position={[0, 0, TRACK_START_Z - TRACK_LENGTH * pct]}>
          <mesh position={[-roadHalfWidth - 0.1, 2.8, 0]}>
            <boxGeometry args={[0.28, 5.6, 0.28]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} />
          </mesh>
          <mesh position={[roadHalfWidth + 0.1, 2.8, 0]}>
            <boxGeometry args={[0.28, 5.6, 0.28]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} />
          </mesh>
          <mesh position={[0, 5.5, 0]}>
            <boxGeometry args={[roadWidth + 0.5, 0.28, 0.25]} />
            <meshStandardMaterial
              color={palette.accent}
              emissive={palette.accent}
              emissiveIntensity={1.3}
            />
          </mesh>
        </group>
      ))}

      {/* Finish Line Checkered Portal at Z = TRACK_FINISH_Z */}
      <group position={[0, 0, TRACK_FINISH_Z]}>
        <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[roadWidth - 0.9, 2.6]} />
          <meshStandardMaterial map={checkerTex} roughness={0.4} />
        </mesh>
        <mesh position={[-roadHalfWidth - 0.25, 3.8, 0]}>
          <boxGeometry args={[0.6, 7.6, 0.6]} />
          <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[roadHalfWidth + 0.25, 3.8, 0]}>
          <boxGeometry args={[0.6, 7.6, 0.6]} />
          <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[0, 7.4, 0]}>
          <boxGeometry args={[roadWidth + 1.4, 1.05, 0.75]} />
          <meshStandardMaterial map={checkerTex} roughness={0.35} />
        </mesh>
        <mesh position={[0, 6.82, 0]}>
          <boxGeometry args={[roadWidth + 1.0, 0.12, 0.82]} />
          <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={2.6} />
        </mesh>
      </group>

      {/* Winner Confetti Celebration */}
      <FinishConfetti
        active={racePhase === 'finished'}
        reducedMotion={reducedMotion}
        roadWidth={roadWidth}
      />
    </group>
  );
}
