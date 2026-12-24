import { RoundedBox } from '@react-three/drei';
import { PALETTE } from '../config/palette';
import type { DeskConfig } from '../config/officeLayout';

interface WorkstationProps {
  config: DeskConfig;
}

export function Workstation({ config }: WorkstationProps) {
  const { position, rotationY, chairColor, accentColor } = config;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Mặt bàn */}
      <RoundedBox
        args={[2.2, 0.12, 1.2]}
        radius={0.05}
        smoothness={4}
        position={[0, 0.78, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={PALETTE.woodLight} roughness={0.6} />
      </RoundedBox>

      {/* 4 Chân bàn */}
      {[
        [-0.95, 0.38, -0.48],
        [0.95, 0.38, -0.48],
        [-0.95, 0.38, 0.48],
        [0.95, 0.38, 0.48],
      ].map((legPos, idx) => (
        <mesh
          key={idx}
          position={legPos as [number, number, number]}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[0.045, 0.04, 0.76, 12]} />
          <meshStandardMaterial color={PALETTE.woodDark} roughness={0.7} />
        </mesh>
      ))}

      {/* Laptop: Thân máy */}
      <RoundedBox
        args={[0.62, 0.03, 0.42]}
        radius={0.01}
        position={[0, 0.855, -0.05]}
        castShadow
      >
        <meshStandardMaterial color={PALETTE.laptopBody} roughness={0.4} />
      </RoundedBox>

      {/* Laptop: Màn hình */}
      <group position={[0, 1.05, -0.24]} rotation={[-0.18, 0, 0]}>
        <RoundedBox args={[0.62, 0.4, 0.03]} radius={0.01} castShadow>
          <meshStandardMaterial color={PALETTE.laptopBody} roughness={0.4} />
        </RoundedBox>
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[0.54, 0.33]} />
          <meshStandardMaterial
            color={PALETTE.screenGlow}
            emissive={PALETTE.screenGlow}
            emissiveIntensity={0.35}
          />
        </mesh>
      </group>

      {/* Cốc nước pastel trên bàn */}
      <mesh position={[0.72, 0.91, 0.12]} castShadow>
        <cylinderGeometry args={[0.06, 0.055, 0.14, 16]} />
        <meshStandardMaterial color={accentColor} roughness={0.3} />
      </mesh>

      {/* Ghế ngồi pastel */}
      <group position={[0, 0, 0.92]}>
        {/* Đệm ghế */}
        <RoundedBox
          args={[0.72, 0.12, 0.68]}
          radius={0.05}
          position={[0, 0.46, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={chairColor} roughness={0.8} />
        </RoundedBox>

        {/* Tựa lưng */}
        <RoundedBox
          args={[0.72, 0.52, 0.12]}
          radius={0.05}
          position={[0, 0.74, 0.28]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={chairColor} roughness={0.8} />
        </RoundedBox>

        {/* Trụ ghế & đế */}
        <mesh position={[0, 0.23, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.42, 12]} />
          <meshStandardMaterial color={PALETTE.woodDark} />
        </mesh>
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <cylinderGeometry args={[0.28, 0.3, 0.06, 16]} />
          <meshStandardMaterial color={PALETTE.woodDark} />
        </mesh>
      </group>
    </group>
  );
}