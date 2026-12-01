import React, { forwardRef, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

// Shared module-level caches prevent GPU texture/geometry churn across re-renders
const decalTextureCache = new Map();
const plateTextureCache = new Map();

function getDecalTexture(paintColor = '#ef4444', decalId = 'none', accentColor = '#38bdf8') {
  if (!decalId || decalId === 'none') return null;
  const cacheKey = `${paintColor}|${decalId}|${accentColor}`;
  if (decalTextureCache.has(cacheKey)) {
    return decalTextureCache.get(cacheKey);
  }
  if (decalTextureCache.size > 48) {
    for (const tex of decalTextureCache.values()) tex.dispose?.();
    decalTextureCache.clear();
  }

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = paintColor;
  ctx.fillRect(0, 0, 256, 256);

  if (decalId === 'racing_stripes') {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(92, 0, 26, 256);
    ctx.fillRect(138, 0, 26, 256);
    ctx.fillStyle = accentColor;
    ctx.fillRect(86, 0, 4, 256);
    ctx.fillRect(166, 0, 4, 256);
  } else if (decalId === 'apex_chevron') {
    ctx.fillStyle = '#f8fafc';
    for (let y = 20; y < 240; y += 68) {
      ctx.beginPath();
      ctx.moveTo(46, y + 34);
      ctx.lineTo(128, y);
      ctx.lineTo(210, y + 34);
      ctx.lineTo(188, y + 48);
      ctx.lineTo(128, y + 20);
      ctx.lineTo(68, y + 48);
      ctx.closePath();
      ctx.fill();
    }
  } else if (decalId === 'cyber_grid') {
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.85;
    for (let x = 24; x < 256; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
    for (let y = 24; y < 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(118, 0, 20, 256);
  } else if (decalId === 'flame_fade') {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, accentColor);
    grad.addColorStop(0.38, '#f97316');
    grad.addColorStop(0.82, paintColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(20 + i * 38, 0);
      ctx.lineTo(42 + i * 38, 120 + (i % 2) * 35);
      ctx.lineTo(12 + i * 38, 0);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  decalTextureCache.set(cacheKey, texture);
  return texture;
}

function getLicensePlateTexture(plateText = 'RACER', accentColor = '#38bdf8') {
  const clean = String(plateText || 'RACER').toUpperCase().slice(0, 8);
  const key = `${clean}|${accentColor}`;
  if (plateTextureCache.has(key)) return plateTextureCache.get(key);
  if (plateTextureCache.size > 36) {
    for (const tex of plateTextureCache.values()) tex.dispose?.();
    plateTextureCache.clear();
  }

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 72;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 72);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 64);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(clean, 128, 38);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  plateTextureCache.set(key, tex);
  return tex;
}

const CAR_SPECS = {
  street_phantom: {
    length: 4.3,
    width: 1.94,
    cabinOffsetZ: 0.25,
    cabinHeight: 0.56,
    noseSlope: 0.14,
    spoilerType: 'lip',
    hasRoofIntake: false,
    hasSideVents: false,
    lightBar: false,
    hasHalo: false,
  },
  cyber_cruiser: {
    length: 4.45,
    width: 1.96,
    cabinOffsetZ: 0.1,
    cabinHeight: 0.58,
    noseSlope: 0.12,
    spoilerType: 'none',
    hasRoofIntake: false,
    hasSideVents: false,
    lightBar: true,
    hasHalo: false,
  },
  neon_gt: {
    length: 4.35,
    width: 1.98,
    cabinOffsetZ: 0.22,
    cabinHeight: 0.52,
    noseSlope: 0.16,
    spoilerType: 'gt',
    hasRoofIntake: true,
    hasSideVents: true,
    lightBar: false,
    hasHalo: false,
  },
  thunder_rs: {
    length: 4.5,
    width: 2.04,
    cabinOffsetZ: 0.28,
    cabinHeight: 0.52,
    noseSlope: 0.18,
    spoilerType: 'swan',
    hasRoofIntake: false,
    hasSideVents: true,
    lightBar: false,
    hasHalo: false,
  },
  shadow_v12: {
    length: 4.55,
    width: 2.06,
    cabinOffsetZ: 0.12,
    cabinHeight: 0.46,
    noseSlope: 0.22,
    spoilerType: 'hyper',
    hasRoofIntake: true,
    hasSideVents: true,
    lightBar: true,
    hasHalo: false,
  },
  apex_x: {
    length: 4.7,
    width: 2.08,
    cabinOffsetZ: 0.08,
    cabinHeight: 0.44,
    noseSlope: 0.24,
    spoilerType: 'endurance',
    hasRoofIntake: true,
    hasSideVents: true,
    lightBar: true,
    hasHalo: true,
  },
};

function WheelMesh({ wheelId = 'sport_5spoke', neonColor = '#38bdf8', side = 1 }) {
  const rimColor =
    wheelId === 'gold_mesh'
      ? '#f59e0b'
      : wheelId === 'carbon_aero'
        ? '#1e293b'
        : wheelId === 'turbo_fan'
          ? '#cbd5e1'
          : '#e2e8f0';
  const rimMetalness = wheelId === 'carbon_aero' ? 0.45 : 0.88;
  const spokeCount = wheelId === 'gold_mesh' ? 6 : wheelId === 'sport_5spoke' ? 5 : 4;

  return (
    <group>
      {/* Tire */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.36, 0.36, 0.28, 22]} />
        <meshStandardMaterial color="#0f172a" roughness={0.85} metalness={0.1} />
      </mesh>
      {/* Outer alloy lip */}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[side * 0.02, 0, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.26, 20]} />
        <meshStandardMaterial color={rimColor} roughness={0.28} metalness={rimMetalness} />
      </mesh>
      {/* Turbo fan aero disc cover */}
      {(wheelId === 'turbo_fan' || wheelId === 'carbon_aero') && (
        <mesh rotation={[0, 0, Math.PI / 2]} position={[side * 0.135, 0, 0]}>
          <cylinderGeometry args={[0.21, 0.21, 0.02, 18]} />
          <meshStandardMaterial
            color={wheelId === 'turbo_fan' ? '#334155' : '#0f172a'}
            roughness={0.3}
            metalness={0.7}
          />
        </mesh>
      )}
      {/* Spokes */}
      {Array.from({ length: spokeCount }).map((_, idx) => (
        <mesh
          key={idx}
          position={[side * 0.14, 0, 0]}
          rotation={[(idx * Math.PI) / spokeCount, 0, 0]}
        >
          <boxGeometry args={[0.025, 0.42, 0.045]} />
          <meshStandardMaterial color={rimColor} metalness={0.9} roughness={0.2} />
        </mesh>
      ))}
      {/* Glowing brake caliper accent */}
      <mesh position={[side * 0.145, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, 0.03, 12]} />
        <meshStandardMaterial
          color={neonColor}
          emissive={neonColor}
          emissiveIntensity={1.6}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

const CarModel3D = forwardRef(function CarModel3D(
  {
    carConfig = {},
    driverName = '',
    wpm = 0,
    rank = 1,
    isBot = false,
    isLocalPlayer = false,
    showBadge = false,
    idleSpinSpeed = 0,
    speedRef = null,
    reducedMotion = false,
    position = [0, 0, 0],
    rotation = [0, 0, 0],
    scale = 1,
  },
  ref
) {
  const carId = carConfig.selectedCarId || 'street_phantom';
  const paintColor = carConfig.paintColor || '#ef4444';
  const neonColor = carConfig.neonUnderglow || '#38bdf8';
  const decalId = carConfig.decalId || 'none';
  const wheelId = carConfig.wheelId || 'sport_5spoke';
  const licensePlate = carConfig.licensePlate || 'RACER';

  const spec = CAR_SPECS[carId] || CAR_SPECS.street_phantom;

  const decalTex = useMemo(
    () => getDecalTexture(paintColor, decalId, neonColor),
    [paintColor, decalId, neonColor]
  );
  const plateTex = useMemo(
    () => getLicensePlateTexture(licensePlate, neonColor),
    [licensePlate, neonColor]
  );

  const flWheel = useRef(null);
  const frWheel = useRef(null);
  const rlWheel = useRef(null);
  const rrWheel = useRef(null);
  const exhaustLeft = useRef(null);
  const exhaustRight = useRef(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const liveSpeed = speedRef ? speedRef.current || 0 : idleSpinSpeed;
    if (!reducedMotion && liveSpeed !== 0) {
      // Negative X rotation rolls forward toward -Z
      const spin = -liveSpeed * dt * 2.2;
      if (flWheel.current) flWheel.current.rotation.x += spin;
      if (frWheel.current) frWheel.current.rotation.x += spin;
      if (rlWheel.current) rlWheel.current.rotation.x += spin;
      if (rrWheel.current) rrWheel.current.rotation.x += spin;
    }

    const boostPulse = liveSpeed > 8 ? 1.15 + Math.sin(performance.now() * 0.025) * 0.25 : liveSpeed > 0.5 ? 0.55 : 0.001;
    if (exhaustLeft.current) {
      exhaustLeft.current.scale.set(1, 1, reducedMotion ? (liveSpeed > 1 ? 0.7 : 0.001) : boostPulse);
      exhaustLeft.current.visible = liveSpeed > 0.4;
    }
    if (exhaustRight.current) {
      exhaustRight.current.scale.set(1, 1, reducedMotion ? (liveSpeed > 1 ? 0.7 : 0.001) : boostPulse);
      exhaustRight.current.visible = liveSpeed > 0.4;
    }
  });

  const halfW = spec.width / 2;
  const halfL = spec.length / 2;
  const wheelX = halfW - 0.04;
  const frontZ = -halfL + 0.78;
  const rearZ = halfL - 0.78;

  const paintMatProps = decalTex
    ? { map: decalTex, color: '#ffffff', metalness: 0.52, roughness: 0.24 }
    : { color: paintColor, metalness: 0.62, roughness: 0.22 };

  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale}>
      {/* Underglow additive light wash on road surface */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[spec.width + 0.85, spec.length + 0.7]} />
        <meshBasicMaterial
          color={neonColor}
          transparent
          opacity={isLocalPlayer ? 0.34 : 0.22}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Neon chassis rails */}
      <mesh position={[-halfW + 0.08, 0.16, 0]}>
        <boxGeometry args={[0.06, 0.05, spec.length - 0.8]} />
        <meshStandardMaterial color={neonColor} emissive={neonColor} emissiveIntensity={2.6} />
      </mesh>
      <mesh position={[halfW - 0.08, 0.16, 0]}>
        <boxGeometry args={[0.06, 0.05, spec.length - 0.8]} />
        <meshStandardMaterial color={neonColor} emissive={neonColor} emissiveIntensity={2.6} />
      </mesh>

      {/* Dark carbon floorpan & splitter */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <boxGeometry args={[spec.width + 0.06, 0.12, spec.length + 0.06]} />
        <meshStandardMaterial color="#0f172a" metalness={0.45} roughness={0.65} />
      </mesh>

      {/* Main sculpted body shell */}
      <mesh position={[0, 0.44, 0.06]} castShadow receiveShadow>
        <boxGeometry args={[spec.width, 0.38, spec.length - 0.12]} />
        <meshStandardMaterial {...paintMatProps} />
      </mesh>

      {/* Sloped front hood */}
      <mesh position={[0, 0.54, -halfL + 0.88]} rotation={[spec.noseSlope, 0, 0]} castShadow>
        <boxGeometry args={[spec.width - 0.14, 0.18, 1.55]} />
        <meshStandardMaterial {...paintMatProps} />
      </mesh>

      {/* Wide wheel arches / haunches */}
      <mesh position={[-halfW + 0.12, 0.48, frontZ]} castShadow>
        <boxGeometry args={[0.3, 0.36, 0.92]} />
        <meshStandardMaterial color={paintColor} metalness={0.58} roughness={0.25} />
      </mesh>
      <mesh position={[halfW - 0.12, 0.48, frontZ]} castShadow>
        <boxGeometry args={[0.3, 0.36, 0.92]} />
        <meshStandardMaterial color={paintColor} metalness={0.58} roughness={0.25} />
      </mesh>
      <mesh position={[-halfW + 0.12, 0.5, rearZ]} castShadow>
        <boxGeometry args={[0.32, 0.4, 0.98]} />
        <meshStandardMaterial color={paintColor} metalness={0.58} roughness={0.25} />
      </mesh>
      <mesh position={[halfW - 0.12, 0.5, rearZ]} castShadow>
        <boxGeometry args={[0.32, 0.4, 0.98]} />
        <meshStandardMaterial color={paintColor} metalness={0.58} roughness={0.25} />
      </mesh>

      {/* Cockpit / cabin canopy */}
      <mesh position={[0, 0.68 + (spec.cabinHeight - 0.5) * 0.4, spec.cabinOffsetZ]} castShadow>
        <boxGeometry args={[spec.width - 0.46, spec.cabinHeight, 1.95]} />
        <meshStandardMaterial color="#0b1220" metalness={0.85} roughness={0.14} />
      </mesh>

      {/* Painted roof cap */}
      <mesh position={[0, 0.94 + (spec.cabinHeight - 0.5) * 0.75, spec.cabinOffsetZ + 0.16]} castShadow>
        <boxGeometry args={[spec.width - 0.52, 0.09, 1.1]} />
        <meshStandardMaterial {...paintMatProps} />
      </mesh>

      {/* Apex X halo spine / endurance fin */}
      {spec.hasHalo && (
        <mesh position={[0, 1.02, spec.cabinOffsetZ + 0.85]} castShadow>
          <boxGeometry args={[0.07, 0.24, 1.1]} />
          <meshStandardMaterial color={neonColor} metalness={0.6} roughness={0.25} />
        </mesh>
      )}

      {/* Optional roof scoop / intake */}
      {spec.hasRoofIntake && (
        <mesh position={[0, 0.99, spec.cabinOffsetZ + 0.22]} castShadow>
          <boxGeometry args={[0.34, 0.11, 0.46]} />
          <meshStandardMaterial color="#111827" metalness={0.5} roughness={0.45} />
        </mesh>
      )}

      {/* Optional side aero intakes */}
      {spec.hasSideVents && (
        <>
          <mesh position={[-halfW - 0.01, 0.44, 0.38]}>
            <boxGeometry args={[0.06, 0.22, 0.78]} />
            <meshStandardMaterial color="#090d16" roughness={0.7} />
          </mesh>
          <mesh position={[halfW + 0.01, 0.44, 0.38]}>
            <boxGeometry args={[0.06, 0.22, 0.78]} />
            <meshStandardMaterial color="#090d16" roughness={0.7} />
          </mesh>
        </>
      )}

      {/* Spoiler variants */}
      {spec.spoilerType === 'lip' && (
        <mesh position={[0, 0.69, halfL - 0.16]} rotation={[-0.25, 0, 0]} castShadow>
          <boxGeometry args={[spec.width - 0.2, 0.07, 0.24]} />
          <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.3} />
        </mesh>
      )}
      {(spec.spoilerType === 'gt' ||
        spec.spoilerType === 'swan' ||
        spec.spoilerType === 'hyper' ||
        spec.spoilerType === 'endurance') && (
        <group position={[0, 0.64, halfL - 0.24]}>
          <mesh position={[-0.52, 0.18, 0]}>
            <boxGeometry args={[0.06, 0.34, 0.18]} />
            <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[0.52, 0.18, 0]}>
            <boxGeometry args={[0.06, 0.34, 0.18]} />
            <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[0, spec.spoilerType === 'swan' ? 0.39 : 0.34, 0.04]} castShadow>
            <boxGeometry args={[spec.width + 0.12, 0.06, 0.34]} />
            <meshStandardMaterial
              color={spec.spoilerType === 'hyper' ? paintColor : '#0f172a'}
              metalness={0.65}
              roughness={0.25}
            />
          </mesh>
          <mesh position={[-halfW - 0.06, 0.34, 0.04]}>
            <boxGeometry args={[0.04, 0.22, 0.38]} />
            <meshStandardMaterial color={neonColor} emissive={neonColor} emissiveIntensity={1.4} />
          </mesh>
          <mesh position={[halfW + 0.06, 0.34, 0.04]}>
            <boxGeometry args={[0.04, 0.22, 0.38]} />
            <meshStandardMaterial color={neonColor} emissive={neonColor} emissiveIntensity={1.4} />
          </mesh>
        </group>
      )}

      {/* Headlights */}
      {spec.lightBar ? (
        <mesh position={[0, 0.44, -halfL - 0.02]}>
          <boxGeometry args={[spec.width - 0.18, 0.065, 0.04]} />
          <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={3.2} />
        </mesh>
      ) : (
        <>
          <mesh position={[-halfW + 0.32, 0.45, -halfL - 0.01]}>
            <boxGeometry args={[0.38, 0.08, 0.05]} />
            <meshStandardMaterial color="#f8fafc" emissive="#e0f2fe" emissiveIntensity={3} />
          </mesh>
          <mesh position={[halfW - 0.32, 0.45, -halfL - 0.01]}>
            <boxGeometry args={[0.38, 0.08, 0.05]} />
            <meshStandardMaterial color="#f8fafc" emissive="#e0f2fe" emissiveIntensity={3} />
          </mesh>
        </>
      )}

      {/* Tail lights */}
      <mesh position={[0, 0.5, halfL - 0.03]}>
        <boxGeometry args={[spec.width - 0.2, 0.075, 0.05]} />
        <meshStandardMaterial color="#ef4444" emissive="#f43f5e" emissiveIntensity={3.2} />
      </mesh>

      {/* Rear custom license plate */}
      <mesh position={[0, 0.36, halfL - 0.025]}>
        <planeGeometry args={[0.56, 0.16]} />
        <meshBasicMaterial map={plateTex} />
      </mesh>

      {/* Exhaust tips + dynamic nitro flames */}
      <group position={[-0.36, 0.28, halfL + 0.02]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.12, 12]} />
          <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh ref={exhaustLeft} position={[0, 0, 0.26]} rotation={[Math.PI / 2, 0, 0]} visible={false}>
          <coneGeometry args={[0.09, 0.55, 10]} />
          <meshBasicMaterial
            color={neonColor}
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
      <group position={[0.36, 0.28, halfL + 0.02]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.12, 12]} />
          <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh ref={exhaustRight} position={[0, 0, 0.26]} rotation={[Math.PI / 2, 0, 0]} visible={false}>
          <coneGeometry args={[0.09, 0.55, 10]} />
          <meshBasicMaterial
            color={neonColor}
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Wheels */}
      <group ref={flWheel} position={[-wheelX, 0.36, frontZ]}>
        <WheelMesh wheelId={wheelId} neonColor={neonColor} side={-1} />
      </group>
      <group ref={frWheel} position={[wheelX, 0.36, frontZ]}>
        <WheelMesh wheelId={wheelId} neonColor={neonColor} side={1} />
      </group>
      <group ref={rlWheel} position={[-wheelX, 0.36, rearZ]}>
        <WheelMesh wheelId={wheelId} neonColor={neonColor} side={-1} />
      </group>
      <group ref={rrWheel} position={[wheelX, 0.36, rearZ]}>
        <WheelMesh wheelId={wheelId} neonColor={neonColor} side={1} />
      </group>

      {/* Floating Racer Nameplate in active race */}
      {showBadge && driverName && (
        <Html position={[0, 1.85, 0]} center distanceFactor={14} zIndexRange={[10, 0]}>
          <div
            className={`pointer-events-none select-none whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-tight shadow-lg backdrop-blur-md border ${
              isLocalPlayer
                ? 'bg-sky-500/90 text-slate-950 border-sky-200'
                : isBot
                  ? 'bg-amber-950/85 text-amber-200 border-amber-500/50'
                  : 'bg-slate-900/85 text-slate-100 border-slate-600/70'
            }`}
          >
            <span className="opacity-75 mr-1">#{rank}</span>
            <span>{driverName}</span>
            {isBot && <span className="ml-1 text-[9px] uppercase opacity-80">[AI]</span>}
            {wpm > 0 && <span className="ml-1.5 font-mono text-[10px] opacity-90">{Math.round(wpm)}wpm</span>}
          </div>
        </Html>
      )}
    </group>
  );
});

export default CarModel3D;
