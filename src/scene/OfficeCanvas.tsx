import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { PALETTE } from '../config/palette';
import { AGENT_LIST } from '../config/agents';
import { getShiftInfo } from '../simulation/scheduleEngine';
import { useOfficeStore } from '../store/useOfficeStore';
import { useTaskStore } from '../store/useTaskStore';
import { Environment } from './Environment';
import { BearAgent } from './BearAgent';

const CAMERA_CONFIG = {
  position: [18, 16, 18] as [number, number, number],
  zoom: 38,
  near: -60,
  far: 120,
};

const GL_CONFIG = { antialias: true };
const SHADOW_CONFIG: Partial<THREE.WebGLShadowMap> = {
  type: THREE.PCFShadowMap,
};

const MORNING_SUN = new THREE.Color('#FFF4DF');
const NOON_SUN = new THREE.Color('#FFFBF2');
const AFTERNOON_SUN = new THREE.Color('#FFE8C4');
const SUNSET_SUN = new THREE.Color('#FFCA9E');
const OVERTIME_SUN = new THREE.Color('#D9C6EE');
const NIGHT_SUN = new THREE.Color('#8E9AD8');

const DAY_BG = new THREE.Color('#FFF6EC');
const SUNSET_BG = new THREE.Color('#FBE9DC');
const EVENING_BG = new THREE.Color('#E8E1F2');
const NIGHT_BG = new THREE.Color('#C9C5E2');

function CozyAtmosphere({
  wrapperRef,
}: {
  wrapperRef: React.RefObject<HTMLDivElement | null>;
}) {
  const advanceClock = useOfficeStore((s) => s.advanceClock);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const nightLampRef = useRef<THREE.PointLight>(null);
  const targetSunRef = useRef(new THREE.Color('#FFF4DF'));
  const targetBgRef = useRef(new THREE.Color('#FFF6EC'));
  const currentBgRef = useRef(new THREE.Color('#FFF6EC'));

  useFrame((_, delta) => {
    advanceClock(Math.min(delta, 0.1));

    const office = useOfficeStore.getState();
    const mins = ((office.virtualMinutes % 1440) + 1440) % 1440;
    const hour = mins / 60;
    const shift = getShiftInfo(mins, {
      overtimeForced: office.overtimeForced,
      sleepForced: office.sleepForced,
    });

    let sunIntensity = 1.15;
    let ambientIntensity = 0.78;
    let nightLampIntensity = 0;

    if (shift.phase === 'sleeping') {
      targetSunRef.current.copy(NIGHT_SUN);
      targetBgRef.current.copy(NIGHT_BG);
      sunIntensity = 0.55;
      ambientIntensity = 0.54;
      nightLampIntensity = 2.6;
    } else if (shift.phase === 'overtime') {
      targetSunRef.current.copy(OVERTIME_SUN);
      targetBgRef.current.copy(EVENING_BG);
      sunIntensity = 0.78;
      ambientIntensity = 0.64;
      nightLampIntensity = 2.2;
    } else if (hour >= 17.25 && hour < 18.5) {
      targetSunRef.current.copy(SUNSET_SUN);
      targetBgRef.current.copy(SUNSET_BG);
      sunIntensity = 1.02;
      ambientIntensity = 0.74;
      nightLampIntensity = 1.0;
    } else if (hour >= 14.5 && hour < 17.25) {
      targetSunRef.current.copy(AFTERNOON_SUN);
      targetBgRef.current.copy(DAY_BG);
      sunIntensity = 1.14;
      ambientIntensity = 0.78;
    } else if (hour >= 11 && hour < 14.5) {
      targetSunRef.current.copy(NOON_SUN);
      targetBgRef.current.copy(DAY_BG);
      sunIntensity = 1.24;
      ambientIntensity = 0.84;
    } else {
      targetSunRef.current.copy(MORNING_SUN);
      targetBgRef.current.copy(DAY_BG);
      sunIntensity = 1.18;
      ambientIntensity = 0.8;
    }

    if (sunRef.current) {
      sunRef.current.color.lerp(targetSunRef.current, 0.05);
      sunRef.current.intensity = THREE.MathUtils.lerp(
        sunRef.current.intensity,
        sunIntensity,
        0.05
      );
    }
    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        ambientIntensity,
        0.05
      );
    }
    if (nightLampRef.current) {
      nightLampRef.current.intensity = THREE.MathUtils.lerp(
        nightLampRef.current.intensity,
        nightLampIntensity,
        0.05
      );
    }

    currentBgRef.current.lerp(targetBgRef.current, 0.05);
    if (wrapperRef.current) {
      wrapperRef.current.style.backgroundColor = `#${currentBgRef.current.getHexString()}`;
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.78} color="#FFF6EC" />
      <hemisphereLight args={['#FFF9F2', '#E8D2BE', 0.62]} />
      <directionalLight
        ref={sunRef}
        position={[14, 22, 16]}
        intensity={1.18}
        color="#FFF3DF"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-bias={-0.0005}
      />
      <pointLight
        ref={nightLampRef}
        position={[0, 4.2, -1]}
        color="#FFE0A3"
        intensity={0}
        distance={22}
        decay={1.4}
      />
    </>
  );
}

export function OfficeCanvas() {
  const selectAgent = useTaskStore((s) => s.selectAgent);
  const wrapperRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={wrapperRef}
      className="absolute inset-0 w-full h-full transition-colors duration-700"
      style={{ backgroundColor: PALETTE.creamBg }}
    >
      <Canvas
        shadows={SHADOW_CONFIG}
        orthographic
        camera={CAMERA_CONFIG}
        gl={GL_CONFIG}
        onPointerMissed={() => selectAgent(null)}
      >
        <CozyAtmosphere wrapperRef={wrapperRef} />
        <Environment />

        {AGENT_LIST.map((agent) => (
          <BearAgent key={agent.id} id={agent.id} />
        ))}

        <ContactShadows
          position={[0, -0.36, 0]}
          opacity={0.22}
          scale={28}
          blur={2.4}
          far={8}
          color="#8D6E63"
        />

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.08}
          minZoom={22}
          maxZoom={88}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.4}
        />
      </Canvas>
    </div>
  );
}
