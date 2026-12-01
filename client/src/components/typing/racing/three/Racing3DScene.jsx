import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import CarModel3D from './CarModel3D';
import TrackEnvironment3D, {
  TRACK_LENGTH,
  TRACK_START_Z,
  getLaneX,
} from './TrackEnvironment3D';
import Racing2DFallback from '../Racing2DFallback';
import { getCarModel } from '../../../../utils/racingStorage';

export function detectWebGLSupport() {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.warn('3D Racing scene caught error, activating fallback:', error?.message || error);
    if (this.props.onError) this.props.onError(error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

function RaceWorldController({
  racers = [],
  localUserId = '',
  racePhase = 'lobby',
  countdownSeconds = 3,
  trackTheme = 'neon_coast',
  reducedMotion = false,
}) {
  const { camera } = useThree();
  const racersRef = useRef(racers);
  useEffect(() => {
    racersRef.current = racers;
  }, [racers]);

  const carGroupRefs = useRef({});
  const carSpeedRefs = useRef({});
  const carMotionState = useRef({});
  const lookTargetRef = useRef(new THREE.Vector3(0, 1, -12));
  const desiredCamPos = useRef(new THREE.Vector3(0, 4.2, 9));
  const desiredLookAt = useRef(new THREE.Vector3(0, 1.1, -14));

  const orderedRacers = useMemo(
    () => [...racers].sort((a, b) => (a.laneIndex ?? 0) - (b.laneIndex ?? 0)),
    [racers]
  );

  const laneCount = Math.max(2, orderedRacers.length);

  const getSpeedRef = (userId) => {
    if (!carSpeedRefs.current[userId]) {
      carSpeedRefs.current[userId] = { current: 0 };
    }
    return carSpeedRefs.current[userId];
  };

  useFrame((state, delta) => {
    const dt = Math.max(0.001, Math.min(delta, 0.05));
    const list = racersRef.current;
    const count = Math.max(2, list.length);

    let focusRacer = null;
    for (const r of list) {
      if (r.userId === localUserId) {
        focusRacer = r;
        break;
      }
    }
    if (!focusRacer) {
      focusRacer = [...list].sort((a, b) => (a.rank || 99) - (b.rank || 99))[0] || null;
    }

    // Update each car smoothly without triggering React re-renders
    for (let i = 0; i < list.length; i++) {
      const r = list[i];
      const uid = r.userId;
      const group = carGroupRefs.current[uid];
      if (!group) continue;

      const laneIdx = r.laneIndex ?? i;
      const laneX = getLaneX(laneIdx, count);
      const progress = Math.max(0, Math.min(100, Number(r.progress) || 0));
      const targetZ = TRACK_START_Z - (progress / 100) * TRACK_LENGTH;

      if (!carMotionState.current[uid]) {
        carMotionState.current[uid] = {
          displayZ: targetZ,
          speed: 0,
        };
      }
      const st = carMotionState.current[uid];

      // Reset cleanly back to grid if race returned to lobby
      if (racePhase === 'lobby' && Math.abs(st.displayZ - targetZ) > 25) {
        st.displayZ = targetZ;
        st.speed = 0;
      }

      const prevZ = st.displayZ;
      const lambda = uid === localUserId ? 6.8 : 4.5;
      st.displayZ = reducedMotion ? targetZ : THREE.MathUtils.damp(st.displayZ, targetZ, lambda, dt);
      const instSpeed = Math.max(0, (prevZ - st.displayZ) / dt);
      st.speed = THREE.MathUtils.damp(st.speed, instSpeed, 5.5, dt);

      const speedHolder = getSpeedRef(uid);
      speedHolder.current = racePhase === 'racing' ? Math.max(st.speed, (r.wpm || 0) * 0.14) : 0;

      group.position.x = laneX;
      group.position.z = st.displayZ;
      group.position.y = 0;

      // Subtle squat/pitch under high typing speed
      if (!reducedMotion && racePhase === 'racing') {
        const pitchAngle = Math.min(0.032, st.speed * 0.0014);
        group.rotation.x = THREE.MathUtils.damp(group.rotation.x, pitchAngle, 6, dt);
      } else {
        group.rotation.x = THREE.MathUtils.damp(group.rotation.x, 0, 8, dt);
      }
    }

    // Smooth camera choreography per race phase
    const focusState = focusRacer ? carMotionState.current[focusRacer.userId] : null;
    const focusX = focusRacer ? getLaneX(focusRacer.laneIndex ?? 0, count) : 0;
    const focusZ = focusState ? focusState.displayZ : TRACK_START_Z;
    const focusSpeed = focusState ? focusState.speed : 0;

    if (racePhase === 'countdown') {
      const t = state.clock.elapsedTime;
      const sweepX = reducedMotion ? focusX * 0.4 : focusX + Math.sin(t * 1.1) * 3.8;
      desiredCamPos.current.set(sweepX, 4.4, focusZ + 9.2);
      desiredLookAt.current.set(focusX * 0.5, 1.35, focusZ - 8);
    } else if (racePhase === 'finished') {
      const t = state.clock.elapsedTime;
      const angle = reducedMotion ? 0.55 : t * 0.45;
      desiredCamPos.current.set(
        focusX + Math.sin(angle) * 8.5,
        4.6,
        focusZ + Math.cos(angle) * 8.5
      );
      desiredLookAt.current.set(focusX, 1.0, focusZ);
    } else if (racePhase === 'lobby') {
      desiredCamPos.current.set(0, 5.2, 11.5);
      desiredLookAt.current.set(0, 1.0, -10);
    } else {
      // Dynamic arcade chase cam behind player car
      const speedBias = reducedMotion ? 0 : Math.min(1.6, focusSpeed * 0.055);
      desiredCamPos.current.set(focusX * 0.72, 3.85 + speedBias * 0.18, focusZ + 8.4 + speedBias);
      desiredLookAt.current.set(focusX * 0.45, 1.25, focusZ - 14);
    }

    const camLambda = reducedMotion ? 20 : 4.8;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCamPos.current.x, camLambda, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamPos.current.y, camLambda, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamPos.current.z, camLambda, dt);

    lookTargetRef.current.x = THREE.MathUtils.damp(lookTargetRef.current.x, desiredLookAt.current.x, camLambda, dt);
    lookTargetRef.current.y = THREE.MathUtils.damp(lookTargetRef.current.y, desiredLookAt.current.y, camLambda, dt);
    lookTargetRef.current.z = THREE.MathUtils.damp(lookTargetRef.current.z, desiredLookAt.current.z, camLambda, dt);
    camera.lookAt(lookTargetRef.current);

    if (camera.isPerspectiveCamera) {
      const targetFov =
        racePhase === 'racing' && !reducedMotion
          ? Math.min(64, 52 + focusSpeed * 0.32)
          : 52;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 4, dt);
        camera.updateProjectionMatrix();
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.62} />
      <hemisphereLight args={['#7dd3fc', '#0f172a', 0.75]} />
      <directionalLight
        position={[16, 28, 18]}
        intensity={1.65}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={90}
      />
      <directionalLight position={[-14, 10, -24]} intensity={0.7} color="#38bdf8" />

      <TrackEnvironment3D
        laneCount={laneCount}
        trackTheme={trackTheme}
        racePhase={racePhase}
        countdownSeconds={countdownSeconds}
        reducedMotion={reducedMotion}
      />

      {orderedRacers.map((racer, idx) => {
        const laneX = getLaneX(racer.laneIndex ?? idx, laneCount);
        const speedRef = getSpeedRef(racer.userId);
        return (
          <CarModel3D
            key={racer.userId}
            ref={(el) => {
              if (el) carGroupRefs.current[racer.userId] = el;
              else delete carGroupRefs.current[racer.userId];
            }}
            carConfig={racer.carConfig}
            driverName={racer.username || racer.name || 'Racer'}
            wpm={racer.wpm || 0}
            rank={racer.rank || idx + 1}
            isBot={Boolean(racer.isBot)}
            isLocalPlayer={racer.userId === localUserId}
            showBadge
            speedRef={speedRef}
            reducedMotion={reducedMotion}
            position={[laneX, 0, TRACK_START_Z]}
          />
        );
      })}
    </>
  );
}

function GarageTurntableController({ carConfig = {}, autoRotate = true, reducedMotion = false }) {
  const neonColor = carConfig.neonUnderglow || '#38bdf8';
  const ringRef = useRef(null);

  useFrame((_, delta) => {
    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z += delta * 0.45;
    }
  });

  return (
    <>
      <color attach="background" args={['#060913']} />
      <fog attach="fog" args={['#060913', 14, 34]} />

      <ambientLight intensity={0.75} />
      <hemisphereLight args={['#bae6fd', '#090d16', 0.85]} />
      <directionalLight position={[8, 12, 8]} intensity={1.8} castShadow />
      <directionalLight position={[-8, 6, -6]} intensity={0.95} color={neonColor} />

      {/* Studio floor */}
      <mesh position={[0, -0.18, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 48]} />
        <meshStandardMaterial color="#070b14" roughness={0.65} metalness={0.35} />
      </mesh>

      {/* Turntable plinth */}
      <mesh position={[0, -0.09, 0]} receiveShadow>
        <cylinderGeometry args={[3.4, 3.6, 0.18, 48]} />
        <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.28} />
      </mesh>

      {/* Glowing neon rim */}
      <mesh ref={ringRef} position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.22, 3.36, 48]} />
        <meshStandardMaterial color={neonColor} emissive={neonColor} emissiveIntensity={2.8} />
      </mesh>

      <CarModel3D
        carConfig={carConfig}
        showBadge={false}
        idleSpinSpeed={reducedMotion ? 0 : 1.5}
        reducedMotion={reducedMotion}
        position={[0, 0, 0]}
        rotation={[0, -0.45, 0]}
      />

      <OrbitControls
        enablePan={false}
        minDistance={4.5}
        maxDistance={9.5}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI / 2.15}
        autoRotate={autoRotate && !reducedMotion}
        autoRotateSpeed={1.25}
      />
    </>
  );
}

function ShowcaseDioramaController({ primaryCarConfig = {}, reducedMotion = false }) {
  const { camera } = useThree();
  const showcaseCars = useMemo(
    () => [
      {
        id: 'hero-main',
        lane: 1,
        z: -6,
        config: {
          selectedCarId: primaryCarConfig.selectedCarId || 'apex_x',
          paintColor: primaryCarConfig.paintColor || '#ef4444',
          neonUnderglow: primaryCarConfig.neonUnderglow || '#38bdf8',
          decalId: primaryCarConfig.decalId || 'racing_stripes',
          wheelId: primaryCarConfig.wheelId || 'sport_5spoke',
          licensePlate: primaryCarConfig.licensePlate || 'CLEARFEED',
        },
      },
      {
        id: 'hero-left',
        lane: 0,
        z: -11,
        config: {
          selectedCarId: 'cyber_cruiser',
          paintColor: '#3b82f6',
          neonUnderglow: '#c084fc',
          decalId: 'cyber_grid',
          wheelId: 'turbo_fan',
          licensePlate: 'TURBO',
        },
      },
      {
        id: 'hero-right',
        lane: 2,
        z: -13,
        config: {
          selectedCarId: 'thunder_rs',
          paintColor: '#eab308',
          neonUnderglow: '#4ade80',
          decalId: 'apex_chevron',
          wheelId: 'gold_mesh',
          licensePlate: 'APEX',
        },
      },
    ],
    [primaryCarConfig]
  );

  useFrame((state) => {
    const t = reducedMotion ? 0.6 : state.clock.elapsedTime * 0.28;
    camera.position.set(Math.sin(t) * 6.5, 3.6, 5.2 + Math.cos(t) * 1.4);
    camera.lookAt(0, 0.9, -9);
  });

  return (
    <>
      <ambientLight intensity={0.68} />
      <hemisphereLight args={['#7dd3fc', '#0f172a', 0.85]} />
      <directionalLight position={[14, 22, 12]} intensity={1.7} castShadow />
      <directionalLight position={[-12, 8, -16]} intensity={0.8} color="#c084fc" />

      <TrackEnvironment3D
        laneCount={3}
        trackTheme="neon_coast"
        racePhase="racing"
        reducedMotion={reducedMotion}
      />

      {showcaseCars.map((c) => (
        <CarModel3D
          key={c.id}
          carConfig={c.config}
          showBadge={false}
          idleSpinSpeed={reducedMotion ? 0 : 12}
          reducedMotion={reducedMotion}
          position={[getLaneX(c.lane, 3), 0, c.z]}
        />
      ))}
    </>
  );
}

export default function Racing3DScene({
  sceneMode = 'race', // 'race' | 'garage' | 'showcase'
  racers = [],
  localUserId = '',
  racePhase = 'lobby',
  countdownSeconds = 3,
  trackTheme = 'neon_coast',
  modeLabel = '',
  carConfig = {},
  autoRotate = true,
  force2D = false,
  onToggle2D = null,
}) {
  const [webglReady, setWebglReady] = useState(() => !force2D && detectWebGLSupport());
  const [contextLost, setContextLost] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [pageHidden, setPageHidden] = useState(
    () => typeof document !== 'undefined' && document.visibilityState === 'hidden'
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisChange = () => setPageHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(Boolean(mq.matches));
    const onChange = (e) => setReducedMotion(Boolean(e.matches));
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    setWebglReady(!force2D && detectWebGLSupport());
  }, [force2D]);

  if (force2D || !webglReady || contextLost) {
    if (sceneMode === 'garage') {
      const carMeta = getCarModel(carConfig.selectedCarId);
      return (
        <div
          className="relative w-full h-full min-h-[240px] rounded-2xl border border-slate-800 bg-slate-950 flex flex-col items-center justify-center p-6 overflow-hidden"
          data-testid="garage-2d-fallback"
        >
          <div
            className="absolute inset-x-12 bottom-6 h-8 rounded-full blur-2xl opacity-50"
            style={{ backgroundColor: carConfig.neonUnderglow || '#38bdf8' }}
          />
          <img
            src={carMeta.image}
            alt={carMeta.name}
            className="relative z-10 max-h-44 object-contain drop-shadow-2xl"
          />
          <div className="relative z-10 mt-3 flex items-center gap-2 text-xs text-slate-300">
            <span
              className="w-3 h-3 rounded-full border border-white/40"
              style={{ backgroundColor: carConfig.paintColor || carMeta.color }}
            />
            <span className="font-semibold">{carMeta.name}</span>
            <span className="font-mono text-[11px] rounded bg-slate-900 border border-slate-700 px-2 py-0.5 text-sky-300">
              {carConfig.licensePlate || 'RACER'}
            </span>
          </div>
        </div>
      );
    }

    if (sceneMode === 'showcase') {
      const heroCar = getCarModel(carConfig.selectedCarId || 'apex_x');
      return (
        <div className="relative w-full h-full min-h-[220px] rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 flex items-center justify-center">
          <img
            src={heroCar.image}
            alt={heroCar.name}
            className="max-h-56 object-contain drop-shadow-2xl"
          />
        </div>
      );
    }

    return (
      <Racing2DFallback
        racers={racers}
        localUserId={localUserId}
        racePhase={racePhase}
        countdownSeconds={countdownSeconds}
        trackTheme={trackTheme}
        modeLabel={modeLabel}
        isFallbackNotice={force2D || contextLost}
        onTry3D={
          onToggle2D && detectWebGLSupport()
            ? () => {
                setContextLost(false);
                onToggle2D(false);
              }
            : null
        }
      />
    );
  }

  const cameraInit =
    sceneMode === 'garage'
      ? { position: [4.6, 2.2, 5.4], fov: 42 }
      : sceneMode === 'showcase'
        ? { position: [5.2, 3.6, 6.2], fov: 46 }
        : { position: [0, 4.4, 9.8], fov: 52 };

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden bg-slate-950" data-testid={`racing-3d-${sceneMode}`}>
      <SceneErrorBoundary
        onError={() => setContextLost(true)}
        fallback={
          <Racing2DFallback
            racers={racers}
            localUserId={localUserId}
            racePhase={racePhase}
            countdownSeconds={countdownSeconds}
            trackTheme={trackTheme}
            modeLabel={modeLabel}
          />
        }
      >
        <Suspense
          fallback={
            <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
              Loading 3D Circuit...
            </div>
          }
        >
          <Canvas
            frameloop={pageHidden ? 'never' : 'always'}
            shadows="percentage"
            dpr={[1, 1.5]}
            camera={cameraInit}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
              const handleLost = (e) => {
                e.preventDefault();
                setContextLost(true);
              };
              gl.domElement.addEventListener('webglcontextlost', handleLost, false);
            }}
          >
            {sceneMode === 'garage' ? (
              <GarageTurntableController
                carConfig={carConfig}
                autoRotate={autoRotate}
                reducedMotion={reducedMotion}
              />
            ) : sceneMode === 'showcase' ? (
              <ShowcaseDioramaController
                primaryCarConfig={carConfig}
                reducedMotion={reducedMotion}
              />
            ) : (
              <RaceWorldController
                racers={racers}
                localUserId={localUserId}
                racePhase={racePhase}
                countdownSeconds={countdownSeconds}
                trackTheme={trackTheme}
                reducedMotion={reducedMotion}
              />
            )}
          </Canvas>
        </Suspense>
      </SceneErrorBoundary>
    </div>
  );
}
