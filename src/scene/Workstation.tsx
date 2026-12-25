import { RoundedBox } from '@react-three/drei';
import { PALETTE } from '../config/palette';
import type { DeskConfig } from '../config/officeLayout';

interface WorkstationProps {
  config: DeskConfig;
}

export function Workstation({ config }: WorkstationProps) {
  const { position, rotationY, chairColor, accentColor, isBoss, isDualScreen } = config;
  const deskWidth = isBoss ? 2.85 : 2.45;
  const deskDepth = isBoss ? 1.32 : 1.22;
  const halfW = deskWidth / 2 - 0.16;
  const halfD = deskDepth / 2 - 0.14;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Mặt bàn gỗ bo tròn */}
      <RoundedBox
        args={[deskWidth, 0.12, deskDepth]}
        radius={0.05}
        smoothness={4}
        position={[0, 0.78, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={PALETTE.woodLight} roughness={0.55} />
      </RoundedBox>

      {/* Hộc tủ mini bên phải bàn */}
      <group position={[halfW - 0.28, 0.36, 0]}>
        <RoundedBox args={[0.56, 0.68, deskDepth - 0.2]} radius={0.04} castShadow receiveShadow>
          <meshStandardMaterial color={PALETTE.creamBg} roughness={0.7} />
        </RoundedBox>
        {/* 2 ngăn kéo pastel */}
        <RoundedBox args={[0.48, 0.24, 0.04]} radius={0.015} position={[0, 0.15, (deskDepth - 0.2) / 2]}>
          <meshStandardMaterial color={chairColor} roughness={0.6} />
        </RoundedBox>
        <RoundedBox args={[0.48, 0.24, 0.04]} radius={0.015} position={[0, -0.15, (deskDepth - 0.2) / 2]}>
          <meshStandardMaterial color={chairColor} roughness={0.6} />
        </RoundedBox>
      </group>

      {/* Chân bàn gỗ */}
      {[
        [-halfW, 0.38, -halfD],
        [-halfW, 0.38, halfD],
        [halfW, 0.38, -halfD],
        [halfW, 0.38, halfD],
      ].map((legPos, idx) => (
        <mesh
          key={idx}
          position={legPos as [number, number, number]}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[0.045, 0.038, 0.76, 12]} />
          <meshStandardMaterial color={PALETTE.woodDark} roughness={0.7} />
        </mesh>
      ))}

      {/* Tấm lót chuột pastel */}
      <RoundedBox
        args={[1.15, 0.016, 0.56]}
        radius={0.008}
        position={[-0.1, 0.848, -0.05]}
        receiveShadow
      >
        <meshStandardMaterial color={chairColor} roughness={0.9} />
      </RoundedBox>

      {/* Bàn phím rời & chuột nhỏ */}
      <RoundedBox args={[0.48, 0.025, 0.18]} radius={0.01} position={[-0.16, 0.865, -0.16]} castShadow>
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </RoundedBox>
      <RoundedBox args={[0.09, 0.025, 0.13]} radius={0.02} position={[0.24, 0.865, -0.16]} castShadow>
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </RoundedBox>

      {/* Laptop đặt phía trước + màn hình phụ tùy chọn cho Boss / IT */}
      <group position={[isDualScreen ? -0.35 : -0.15, 0.855, 0.16]} rotation={[0, Math.PI, 0]}>
        <RoundedBox args={[0.62, 0.028, 0.38]} radius={0.01} castShadow>
          <meshStandardMaterial color={PALETTE.laptopBody} roughness={0.35} />
        </RoundedBox>
        <group position={[0, 0.17, -0.18]} rotation={[-0.22, 0, 0]}>
          <RoundedBox args={[0.62, 0.36, 0.028]} radius={0.01} castShadow>
            <meshStandardMaterial color={PALETTE.laptopBody} roughness={0.35} />
          </RoundedBox>
          <mesh position={[0, 0, -0.016]}>
            <circleGeometry args={[0.045, 16]} />
            <meshStandardMaterial color={accentColor} />
          </mesh>
          <mesh position={[0, 0, 0.016]}>
            <planeGeometry args={[0.55, 0.3]} />
            <meshStandardMaterial
              color={PALETTE.screenGlow}
              emissive={PALETTE.screenGlow}
              emissiveIntensity={0.45}
            />
          </mesh>
        </group>
      </group>

      {isDualScreen && (
        <group position={[0.42, 0.855, 0.22]} rotation={[0, Math.PI - 0.32, 0]}>
          <mesh position={[0, 0.02, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.11, 0.03, 14]} />
            <meshStandardMaterial color={PALETTE.woodDark} />
          </mesh>
          <mesh position={[0, 0.15, -0.02]} castShadow>
            <boxGeometry args={[0.05, 0.24, 0.04]} />
            <meshStandardMaterial color={PALETTE.woodDark} />
          </mesh>
          <RoundedBox args={[0.56, 0.36, 0.03]} radius={0.015} position={[0, 0.3, 0.02]} castShadow>
            <meshStandardMaterial color={PALETTE.laptopBody} roughness={0.3} />
          </RoundedBox>
          <mesh position={[0, 0.3, 0.038]}>
            <planeGeometry args={[0.49, 0.29]} />
            <meshStandardMaterial
              color="#E7F3FF"
              emissive="#CDE8FF"
              emissiveIntensity={0.5}
            />
          </mesh>
        </group>
      )}

      {/* Đèn bàn pastel bên trái */}
      <group position={[-halfW + 0.2, 0.84, 0.2]}>
        <mesh position={[0, 0.02, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.13, 0.04, 16]} />
          <meshStandardMaterial color={accentColor} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.22, 0]} rotation={[0, 0, -0.18]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 0.4, 10]} />
          <meshStandardMaterial color={PALETTE.woodDark} />
        </mesh>
        <mesh position={[0.08, 0.42, 0]} rotation={[0, 0, -0.35]} castShadow>
          <coneGeometry args={[0.14, 0.18, 16]} />
          <meshStandardMaterial
            color={PALETTE.lampWarm}
            emissive={PALETTE.lampWarm}
            emissiveIntensity={0.35}
            roughness={0.4}
          />
        </mesh>
      </group>

      {/* Chậu sen đá nhỏ & tách nước bên phải */}
      <group position={[halfW - 0.16, 0.84, 0.22]}>
        <mesh position={[0, 0.07, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.065, 0.14, 14]} />
          <meshStandardMaterial color={PALETTE.plantPot} roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.17, 0]} castShadow>
          <dodecahedronGeometry args={[0.085, 0]} />
          <meshStandardMaterial color={PALETTE.plantLeaf} roughness={0.8} />
        </mesh>
      </group>

      <mesh position={[halfW - 0.44, 0.91, -0.14]} castShadow>
        <cylinderGeometry args={[0.055, 0.05, 0.13, 16]} />
        <meshStandardMaterial color={accentColor} roughness={0.3} />
      </mesh>

      {/* Chi tiết riêng bàn Boss: Bảng tên vàng & Cúp sao */}
      {isBoss && (
        <group position={[0.45, 0.85, 0.36]}>
          <RoundedBox args={[0.46, 0.12, 0.1]} radius={0.02} castShadow>
            <meshStandardMaterial color={PALETTE.goldAccent} roughness={0.35} metalness={0.2} />
          </RoundedBox>
          <mesh position={[0.4, 0.04, -0.05]} castShadow>
            <cylinderGeometry args={[0.06, 0.08, 0.08, 12]} />
            <meshStandardMaterial color={PALETTE.woodDark} />
          </mesh>
          <mesh position={[0.4, 0.17, -0.05]} castShadow>
            <octahedronGeometry args={[0.09, 0]} />
            <meshStandardMaterial color={PALETTE.goldAccent} roughness={0.25} metalness={0.3} />
          </mesh>
        </group>
      )}

      {/* Ghế ngồi pastel đặt phía -Z để bé gấu ngồi quay mặt về phía camera */}
      <group position={[0, 0, -0.92]}>
        <RoundedBox
          args={[0.76, 0.13, 0.7]}
          radius={0.06}
          position={[0, 0.45, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={chairColor} roughness={0.8} />
        </RoundedBox>
        <RoundedBox
          args={[0.76, 0.56, 0.13]}
          radius={0.06}
          position={[0, 0.74, -0.29]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={chairColor} roughness={0.8} />
        </RoundedBox>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.42, 12]} />
          <meshStandardMaterial color={PALETTE.woodDark} />
        </mesh>
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <cylinderGeometry args={[0.28, 0.31, 0.06, 16]} />
          <meshStandardMaterial color={PALETTE.woodDark} />
        </mesh>
      </group>
    </group>
  );
}