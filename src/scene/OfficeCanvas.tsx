import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { PALETTE } from '../config/palette';
import { AGENT_LIST } from '../config/agents';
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
const CANVAS_STYLE = {
  width: '100%',
  height: '100%',
  background: PALETTE.creamBg,
};

function SimulationTicker() {
  const advanceClock = useOfficeStore((s) => s.advanceClock);

  useFrame((_, delta) => {
    advanceClock(Math.min(delta, 0.1));
  });

  return null;
}

export function OfficeCanvas() {
  const selectAgent = useTaskStore((s) => s.selectAgent);

  return (
    <div className="absolute inset-0 w-full h-full">
      <Canvas
        shadows={SHADOW_CONFIG}
        orthographic
        camera={CAMERA_CONFIG}
        gl={GL_CONFIG}
        style={CANVAS_STYLE}
        onPointerMissed={() => selectAgent(null)}
      >
        {/* Ánh sáng môi trường ấm áp dịu mắt */}
        <ambientLight intensity={0.78} color="#FFF6EC" />
        <hemisphereLight args={['#FFF9F2', '#E8D2BE', 0.65]} />

        {/* Ánh sáng nắng chính phủ trọn phòng 18x16 */}
        <directionalLight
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

        <SimulationTicker />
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