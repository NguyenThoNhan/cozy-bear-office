import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import { PALETTE } from '../config/palette';
import { Environment } from './Environment';

export function OfficeCanvas() {
  return (
    <Canvas
      shadows
      orthographic
      camera={{
        position: [14, 13, 14],
        zoom: 48,
        near: -50,
        far: 100,
      }}
      gl={{ antialias: true }}
      style={{ background: PALETTE.creamBg }}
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

      {/* Không gian văn phòng */}
      <Environment />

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
  );
}