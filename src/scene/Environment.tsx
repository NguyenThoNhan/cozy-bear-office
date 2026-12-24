import { RoundedBox } from '@react-three/drei';
import { PALETTE } from '../config/palette';
import { DESK_LAYOUTS, FURNITURE_POSITIONS, OFFICE_BOUNDS } from '../config/officeLayout';
import { Workstation } from './Workstation';

function PottedPlant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Chậu cây */}
      <mesh position={[0, 0.26, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.19, 0.52, 16]} />
        <meshStandardMaterial color={PALETTE.plantPot} roughness={0.7} />
      </mesh>
      {/* Tán lá bo tròn */}
      <mesh position={[0, 0.78, 0]} castShadow>
        <dodecahedronGeometry args={[0.38, 1]} />
        <meshStandardMaterial color={PALETTE.plantLeaf} roughness={0.8} />
      </mesh>
      <mesh position={[0.18, 0.98, 0.1]} castShadow>
        <dodecahedronGeometry args={[0.24, 1]} />
        <meshStandardMaterial color={PALETTE.mintDeep} roughness={0.8} />
      </mesh>
    </group>
  );
}

function CozySofa({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, -Math.PI / 4, 0]}>
      {/* Đế sofa */}
      <RoundedBox args={[2.1, 0.35, 0.95]} radius={0.08} position={[0, 0.28, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={PALETTE.pinkPastel} roughness={0.85} />
      </RoundedBox>
      {/* Tựa lưng */}
      <RoundedBox args={[2.1, 0.65, 0.25]} radius={0.08} position={[0, 0.65, -0.35]} castShadow>
        <meshStandardMaterial color={PALETTE.pinkDeep} roughness={0.85} />
      </RoundedBox>
      {/* Tay vịn trái & phải */}
      <RoundedBox args={[0.24, 0.45, 0.95]} radius={0.07} position={[-0.95, 0.48, 0]} castShadow>
        <meshStandardMaterial color={PALETTE.pinkDeep} roughness={0.85} />
      </RoundedBox>
      <RoundedBox args={[0.24, 0.45, 0.95]} radius={0.07} position={[0.95, 0.48, 0]} castShadow>
        <meshStandardMaterial color={PALETTE.pinkDeep} roughness={0.85} />
      </RoundedBox>
      {/* Gối ôm nhỏ */}
      <RoundedBox args={[0.42, 0.34, 0.16]} radius={0.06} position={[-0.55, 0.6, -0.15]} rotation={[0.15, 0.2, 0.1]} castShadow>
        <meshStandardMaterial color={PALETTE.butterYellow} roughness={0.9} />
      </RoundedBox>
    </group>
  );
}

function CoffeeBar({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Tủ gỗ */}
      <RoundedBox args={[1.8, 0.85, 0.75]} radius={0.05} position={[0, 0.425, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={PALETTE.woodMedium} roughness={0.7} />
      </RoundedBox>
      {/* Mặt tủ kem */}
      <RoundedBox args={[1.86, 0.08, 0.8]} radius={0.03} position={[0, 0.88, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={PALETTE.creamBg} roughness={0.5} />
      </RoundedBox>
      {/* Máy pha cà phê */}
      <RoundedBox args={[0.46, 0.48, 0.4]} radius={0.04} position={[-0.35, 1.15, 0]} castShadow>
        <meshStandardMaterial color={PALETTE.mintPastel} roughness={0.4} />
      </RoundedBox>
      {/* Bình cà phê */}
      <mesh position={[0.35, 1.04, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.12, 0.24, 16]} />
        <meshStandardMaterial color={PALETTE.coffeeDark} roughness={0.3} />
      </mesh>
    </group>
  );
}

export function Environment() {
  const { width, depth } = OFFICE_BOUNDS;
  const wallHeight = 3.8;
  const wallThickness = 0.25;

  return (
    <group>
      {/* Sàn gỗ chính */}
      <RoundedBox
        args={[width, 0.3, depth]}
        radius={0.06}
        position={[0, -0.15, 0]}
        receiveShadow
      >
        <meshStandardMaterial color={PALETTE.floorWood} roughness={0.85} />
      </RoundedBox>

      {/* Thảm trung tâm pastel */}
      <RoundedBox
        args={[7.5, 0.04, 6.8]}
        radius={0.02}
        position={[-0.2, 0.02, -0.3]}
        receiveShadow
      >
        <meshStandardMaterial color={PALETTE.rugCream} roughness={0.95} />
      </RoundedBox>

      {/* Tường sau (trục Z âm) */}
      <RoundedBox
        args={[width, wallHeight, wallThickness]}
        radius={0.04}
        position={[0, wallHeight / 2 - 0.15, -depth / 2 - wallThickness / 2 + 0.1]}
        receiveShadow
      >
        <meshStandardMaterial color={PALETTE.wallRight} roughness={0.9} />
      </RoundedBox>

      {/* Tường trái (trục X âm) */}
      <RoundedBox
        args={[wallThickness, wallHeight, depth]}
        radius={0.04}
        position={[-width / 2 - wallThickness / 2 + 0.1, wallHeight / 2 - 0.15, 0]}
        receiveShadow
      >
        <meshStandardMaterial color={PALETTE.wallLeft} roughness={0.9} />
      </RoundedBox>

      {/* Cửa sổ pastel trên tường sau */}
      <group position={[0, 2.1, -depth / 2 + 0.12]}>
        <RoundedBox args={[3.4, 1.8, 0.12]} radius={0.04}>
          <meshStandardMaterial color={PALETTE.woodLight} roughness={0.6} />
        </RoundedBox>
        <mesh position={[0, 0, 0.07]}>
          <planeGeometry args={[3.1, 1.5]} />
          <meshStandardMaterial
            color="#DFF6FF"
            emissive="#DFF6FF"
            emissiveIntensity={0.45}
          />
        </mesh>
      </group>

      {/* 4 cụm bàn làm việc */}
      {DESK_LAYOUTS.map((desk) => (
        <Workstation key={desk.id} config={desk} />
      ))}

      {/* Sofa nghỉ trưa */}
      <CozySofa position={FURNITURE_POSITIONS.sofa} />

      {/* Quầy cà phê */}
      <CoffeeBar position={FURNITURE_POSITIONS.coffeeBar} />

      {/* Cây xanh 4 góc */}
      {FURNITURE_POSITIONS.plants.map((pos, idx) => (
        <PottedPlant key={idx} position={pos} />
      ))}
    </group>
  );
}