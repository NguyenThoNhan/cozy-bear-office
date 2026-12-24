import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { PALETTE } from '../config/palette';
import { AGENT_LIST } from '../config/agents';
import { useOfficeStore } from '../store/useOfficeStore';
import { Environment } from './Environment';
import { BearAgent } from './BearAgent';

const CAMERA_CONFIG = {
  position: [14, 13, 14] as [number, number, number],
  zoom: 48,
  near: -50,
  far: 100,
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
  return (
    <div className="absolute inset-0 w-full h-full">
      <Canvas
        shadows={SHADOW_CONFIG}
        orthographic
        camera={CAMERA_CONFIG}
        gl={GL_CONFIG}
        style={CANVAS_STYLE}
      >
        {/* Ánh sáng môi trường ấm áp */}
        <ambientLight intensity={0.75} color="#FFF5EB" />
        <hemisphereLight args={['#FFF8F0', '#E8D5C4', 0.6]} />

        {/* Ánh sáng nắng chính tạo bóng mềm */}
        <directionalLight
          position={[10, 18, 12]}
          intensity={1.15}
          color="#FFF3E0"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0005}
        />

        <SimulationTicker />
        <Environment />

        {/* 4 Bé Gấu AI */}
        {AGENT_LIST.map((agent) => (
          <BearAgent key={agent.id} id={agent.id} />
        ))}

        {/* Bóng tiếp xúc dưới đáy phòng */}
        <ContactShadows
          position={[0, -0.31, 0]}
          opacity={0.25}
          scale={22}
          blur={2.2}
          far={6}
          color="#8D6E63"
        />

        {/* Điều khiển xoay/zoom giới hạn góc đẹp */}
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.08}
          minZoom={30}
          maxZoom={95}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.4}
        />
      </Canvas>
    </div>
  );
}