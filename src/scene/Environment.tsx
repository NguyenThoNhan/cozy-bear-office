import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { PALETTE } from '../config/palette';
import {
  DESK_LAYOUTS,
  FURNITURE_POSITIONS,
  OFFICE_BOUNDS,
} from '../config/officeLayout';
import { useOfficeStore } from '../store/useOfficeStore';
import { Workstation } from './Workstation';

function CoffeeSteam() {
  const puff1 = useRef<THREE.Mesh>(null);
  const puff2 = useRef<THREE.Mesh>(null);
  const puff3 = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const refs = [puff1.current, puff2.current, puff3.current];
    refs.forEach((mesh, idx) => {
      if (!mesh) return;
      const cycle = (t * 0.55 + idx * 0.33) % 1;
      mesh.position.y = 1.28 + cycle * 0.65;
      mesh.position.x = -0.08 + Math.sin(t * 2 + idx * 2) * 0.05;
      const s = 0.045 + cycle * 0.06;
      mesh.scale.set(s, s, s);
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.opacity = (1 - cycle) * 0.52;
    });
  });

  return (
    <group>
      <mesh ref={puff1} position={[-0.08, 1.35, 0.04]}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshStandardMaterial color="#FFFFFF" transparent opacity={0.4} roughness={1} />
      </mesh>
      <mesh ref={puff2} position={[-0.08, 1.35, 0.04]}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshStandardMaterial color="#FFFFFF" transparent opacity={0.4} roughness={1} />
      </mesh>
      <mesh ref={puff3} position={[-0.08, 1.35, 0.04]}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshStandardMaterial color="#FFFFFF" transparent opacity={0.4} roughness={1} />
      </mesh>
    </group>
  );
}

function FairyLightsAndBunting() {
  const bulbColors = [
    PALETTE.lampWarm,
    PALETTE.pinkPastel,
    PALETTE.butterYellow,
    PALETTE.mintPastel,
    PALETTE.lavenderPastel,
  ];
  const flags = [
    PALETTE.pinkPastel,
    PALETTE.butterYellow,
    PALETTE.mintPastel,
    PALETTE.lavenderPastel,
    PALETTE.peachPastel,
  ];

  return (
    <group>
      {/* Dây đèn fairy lung linh trên tường sau */}
      {Array.from({ length: 13 }).map((_, idx) => {
        const x = -7.6 + idx * 1.26;
        const sag = Math.sin((idx / 12) * Math.PI) * 0.42;
        return (
          <mesh key={idx} position={[x, 3.88 - sag, -7.74]}>
            <sphereGeometry args={[0.085, 12, 12]} />
            <meshStandardMaterial
              color={bulbColors[idx % bulbColors.length]}
              emissive={PALETTE.lampWarm}
              emissiveIntensity={0.85}
              roughness={0.3}
            />
          </mesh>
        );
      })}

      {/* Dây cờ tam giác pastel phía trên bảng trắng */}
      {Array.from({ length: 9 }).map((_, idx) => {
        const x = -2.4 + idx * 0.6;
        return (
          <mesh
            key={idx}
            position={[x, 3.35, -7.75]}
            rotation={[0, 0, Math.PI]}
          >
            <coneGeometry args={[0.2, 0.32, 3]} />
            <meshStandardMaterial
              color={flags[idx % flags.length]}
              roughness={0.85}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function AnimatedWallClock() {
  const hourHandRef = useRef<THREE.Mesh>(null);
  const minuteHandRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const mins = useOfficeStore.getState().virtualMinutes;
    const hAngle = -((mins % 720) / 720) * Math.PI * 2;
    const mAngle = -((mins % 60) / 60) * Math.PI * 2;
    if (hourHandRef.current) hourHandRef.current.rotation.z = hAngle;
    if (minuteHandRef.current) minuteHandRef.current.rotation.z = mAngle;
  });

  return (
    <group position={[-8.84, 2.7, -1.3]} rotation={[0, Math.PI / 2, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.46, 0.46, 0.08, 24]} />
        <meshStandardMaterial color={PALETTE.mintPastel} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.045]}>
        <circleGeometry args={[0.37, 24]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>
      <group position={[0, 0, 0.056]}>
        <mesh ref={hourHandRef}>
          <boxGeometry args={[0.035, 0.22, 0.012]} />
          <meshStandardMaterial color={PALETTE.coffeeDark} />
        </mesh>
        <mesh ref={minuteHandRef}>
          <boxGeometry args={[0.026, 0.3, 0.012]} />
          <meshStandardMaterial color={PALETTE.pinkDeep} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshStandardMaterial color={PALETTE.goldAccent} />
        </mesh>
      </group>
    </group>
  );
}

function PottedPlant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.34, 0.24, 0.68, 18]} />
        <meshStandardMaterial color={PALETTE.plantPot} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.68, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 0.07, 18]} />
        <meshStandardMaterial color="#F2B289" roughness={0.65} />
      </mesh>
      <mesh position={[0, 1.02, 0]} castShadow>
        <dodecahedronGeometry args={[0.48, 1]} />
        <meshStandardMaterial color={PALETTE.plantLeaf} roughness={0.8} />
      </mesh>
      <mesh position={[0.24, 1.32, 0.14]} castShadow>
        <dodecahedronGeometry args={[0.3, 1]} />
        <meshStandardMaterial color={PALETTE.mintDeep} roughness={0.8} />
      </mesh>
      <mesh position={[-0.22, 1.24, -0.12]} castShadow>
        <dodecahedronGeometry args={[0.27, 1]} />
        <meshStandardMaterial color={PALETTE.plantLeafDark} roughness={0.8} />
      </mesh>
    </group>
  );
}

function SunlitWindow({
  position,
  rotationY = 0,
  width = 3.8,
}: {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
}) {
  const glassMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const targetDay = useRef(new THREE.Color('#DFF6FF'));
  const targetSunset = useRef(new THREE.Color('#FFD9B8'));
  const targetNight = useRef(new THREE.Color('#323A69'));

  useFrame(() => {
    const mat = glassMatRef.current;
    if (!mat) return;
    const office = useOfficeStore.getState();
    const mins = ((office.virtualMinutes % 1440) + 1440) % 1440;
    const hour = mins / 60;

    if (office.sleepForced || hour >= 20 || hour < 5.5) {
      mat.color.lerp(targetNight.current, 0.06);
      mat.emissive.lerp(targetNight.current, 0.06);
      mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, 0.35, 0.06);
    } else if (hour >= 17.25 && hour < 20) {
      mat.color.lerp(targetSunset.current, 0.06);
      mat.emissive.lerp(targetSunset.current, 0.06);
      mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, 0.48, 0.06);
    } else {
      mat.color.lerp(targetDay.current, 0.06);
      mat.emissive.lerp(targetDay.current, 0.06);
      mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, 0.55, 0.06);
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Khung gỗ */}
      <RoundedBox args={[width, 2.2, 0.14]} radius={0.04} castShadow>
        <meshStandardMaterial color={PALETTE.woodLight} roughness={0.6} />
      </RoundedBox>
      {/* Kính trời đổi màu theo giờ thực */}
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[width - 0.32, 1.88]} />
        <meshStandardMaterial
          ref={glassMatRef}
          color="#DFF6FF"
          emissive="#E8F9FF"
          emissiveIntensity={0.55}
        />
      </mesh>
      {/* Thanh chia ô cửa */}
      <mesh position={[0, 0, 0.095]}>
        <boxGeometry args={[0.08, 1.9, 0.04]} />
        <meshStandardMaterial color={PALETTE.woodLight} />
      </mesh>
      <mesh position={[0, 0.1, 0.095]}>
        <boxGeometry args={[width - 0.3, 0.08, 0.04]} />
        <meshStandardMaterial color={PALETTE.woodLight} />
      </mesh>
      {/* 2 Rèm pastel 2 bên */}
      <RoundedBox
        args={[0.45, 2.35, 0.12]}
        radius={0.06}
        position={[-width / 2 + 0.18, -0.05, 0.12]}
        castShadow
      >
        <meshStandardMaterial color={PALETTE.pinkPastel} roughness={0.9} />
      </RoundedBox>
      <RoundedBox
        args={[0.45, 2.35, 0.12]}
        radius={0.06}
        position={[width / 2 - 0.18, -0.05, 0.12]}
        castShadow
      >
        <meshStandardMaterial color={PALETTE.pinkPastel} roughness={0.9} />
      </RoundedBox>
    </group>
  );
}

function Bookshelf({ position }: { position: [number, number, number] }) {
  const bookColors = [
    PALETTE.pinkPastel,
    PALETTE.mintPastel,
    PALETTE.butterYellow,
    PALETTE.lavenderPastel,
    PALETTE.peachPastel,
    PALETTE.pinkDeep,
  ];

  return (
    <group position={position} rotation={[0, Math.PI / 2, 0]}>
      {/* Khung tủ sách */}
      <RoundedBox args={[2.4, 2.6, 0.56]} radius={0.05} position={[0, 1.3, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={PALETTE.woodMedium} roughness={0.7} />
      </RoundedBox>
      {/* 3 khoang sách */}
      {[0.65, 1.4, 2.1].map((y, shelfIdx) => (
        <group key={shelfIdx} position={[0, y, 0.05]}>
          <mesh position={[0, -0.22, 0.02]}>
            <boxGeometry args={[2.16, 0.06, 0.48]} />
            <meshStandardMaterial color={PALETTE.woodLight} />
          </mesh>
          {Array.from({ length: 8 }).map((_, i) => (
            <RoundedBox
              key={i}
              args={[0.16, 0.34 + ((i + shelfIdx) % 3) * 0.05, 0.34]}
              radius={0.015}
              position={[-0.86 + i * 0.24, -0.02, 0.06]}
              castShadow
            >
              <meshStandardMaterial
                color={bookColors[(i + shelfIdx * 2) % bookColors.length]}
                roughness={0.75}
              />
            </RoundedBox>
          ))}
        </group>
      ))}
    </group>
  );
}

function Whiteboard({ position }: { position: [number, number, number] }) {
  const notes: { pos: [number, number, number]; color: string }[] = [
    { pos: [-1.05, 0.38, 0.075], color: PALETTE.butterYellow },
    { pos: [-0.62, 0.36, 0.075], color: PALETTE.pinkPastel },
    { pos: [-1.02, -0.04, 0.075], color: PALETTE.mintPastel },
    { pos: [-0.6, -0.06, 0.075], color: PALETTE.lavenderPastel },
    { pos: [0.95, 0.34, 0.075], color: PALETTE.peachPastel },
  ];

  return (
    <group position={position}>
      {/* Khung bảng gỗ */}
      <RoundedBox args={[3.2, 1.75, 0.1]} radius={0.04} castShadow>
        <meshStandardMaterial color={PALETTE.woodLight} roughness={0.6} />
      </RoundedBox>
      {/* Mặt bảng trắng */}
      <mesh position={[0, 0, 0.058]}>
        <planeGeometry args={[2.95, 1.52]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </mesh>
      {/* Giấy note pastel */}
      {notes.map((n, idx) => (
        <mesh key={idx} position={n.pos}>
          <boxGeometry args={[0.3, 0.28, 0.015]} />
          <meshStandardMaterial color={n.color} roughness={0.8} />
        </mesh>
      ))}
      {/* Biểu đồ tăng trưởng mini */}
      <mesh position={[0.15, -0.25, 0.07]}>
        <boxGeometry args={[0.16, 0.35, 0.012]} />
        <meshStandardMaterial color={PALETTE.mintDeep} />
      </mesh>
      <mesh position={[0.38, -0.14, 0.07]}>
        <boxGeometry args={[0.16, 0.56, 0.012]} />
        <meshStandardMaterial color={PALETTE.pinkDeep} />
      </mesh>
      <mesh position={[0.61, -0.02, 0.07]}>
        <boxGeometry args={[0.16, 0.8, 0.012]} />
        <meshStandardMaterial color={PALETTE.lavenderDeep} />
      </mesh>
    </group>
  );
}

function MeetingTable({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Mặt bàn họp tròn */}
      <mesh position={[0, 0.76, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.08, 1.08, 0.1, 28]} />
        <meshStandardMaterial color={PALETTE.creamBg} roughness={0.5} />
      </mesh>
      {/* Viền gỗ ấm */}
      <mesh position={[0, 0.71, 0]} castShadow>
        <cylinderGeometry args={[1.02, 1.0, 0.06, 28]} />
        <meshStandardMaterial color={PALETTE.woodLight} roughness={0.6} />
      </mesh>
      {/* Chân trụ */}
      <mesh position={[0, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.18, 0.68, 16]} />
        <meshStandardMaterial color={PALETTE.woodMedium} />
      </mesh>
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[0.52, 0.56, 0.08, 20]} />
        <meshStandardMaterial color={PALETTE.woodMedium} />
      </mesh>
      {/* Đĩa bánh donut giữa bàn */}
      <mesh position={[0, 0.83, 0]} castShadow>
        <cylinderGeometry args={[0.26, 0.22, 0.04, 20]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
      </mesh>
      <mesh position={[-0.07, 0.88, 0.04]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.075, 0.032, 10, 18]} />
        <meshStandardMaterial color={PALETTE.pinkDeep} roughness={0.6} />
      </mesh>
      <mesh position={[0.08, 0.88, -0.04]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.075, 0.032, 10, 18]} />
        <meshStandardMaterial color={PALETTE.butterYellow} roughness={0.6} />
      </mesh>
    </group>
  );
}

function CozyLounge() {
  return (
    <group>
      {/* Sofa rộng màu hồng pastel quay mặt +Z về phía camera */}
      <group position={FURNITURE_POSITIONS.sofa}>
        <RoundedBox args={[2.8, 0.38, 1.05]} radius={0.1} position={[0, 0.28, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={PALETTE.pinkPastel} roughness={0.85} />
        </RoundedBox>
        <RoundedBox args={[2.8, 0.72, 0.28]} radius={0.1} position={[0, 0.68, -0.4]} castShadow>
          <meshStandardMaterial color={PALETTE.pinkDeep} roughness={0.85} />
        </RoundedBox>
        <RoundedBox args={[0.28, 0.52, 1.05]} radius={0.08} position={[-1.3, 0.5, 0]} castShadow>
          <meshStandardMaterial color={PALETTE.pinkDeep} roughness={0.85} />
        </RoundedBox>
        <RoundedBox args={[0.28, 0.52, 1.05]} radius={0.08} position={[1.3, 0.5, 0]} castShadow>
          <meshStandardMaterial color={PALETTE.pinkDeep} roughness={0.85} />
        </RoundedBox>
        {/* 2 gối ôm màu vàng bơ & bạc hà */}
        <RoundedBox args={[0.48, 0.38, 0.18]} radius={0.07} position={[-0.82, 0.62, -0.14]} rotation={[0.15, 0.22, 0.1]} castShadow>
          <meshStandardMaterial color={PALETTE.butterYellow} roughness={0.9} />
        </RoundedBox>
        <RoundedBox args={[0.45, 0.36, 0.18]} radius={0.07} position={[0.85, 0.61, -0.14]} rotation={[0.15, -0.25, -0.08]} castShadow>
          <meshStandardMaterial color={PALETTE.mintPastel} roughness={0.9} />
        </RoundedBox>
      </group>

      {/* Bàn trà tròn phía trước sofa */}
      <group position={FURNITURE_POSITIONS.loungeTable}>
        <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.72, 0.72, 0.08, 24]} />
          <meshStandardMaterial color={PALETTE.woodLight} roughness={0.6} />
        </mesh>
        {[
          [-0.36, 0.21, -0.36],
          [0.36, 0.21, -0.36],
          [-0.36, 0.21, 0.36],
          [0.36, 0.21, 0.36],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]} castShadow>
            <cylinderGeometry args={[0.035, 0.03, 0.42, 10]} />
            <meshStandardMaterial color={PALETTE.woodDark} />
          </mesh>
        ))}
        {/* Ấm trà & tách nhỏ */}
        <mesh position={[-0.14, 0.57, 0]} castShadow>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshStandardMaterial color={PALETTE.mintPastel} roughness={0.35} />
        </mesh>
        <mesh position={[0.2, 0.53, 0.12]} castShadow>
          <cylinderGeometry args={[0.055, 0.05, 0.11, 14]} />
          <meshStandardMaterial color={PALETTE.pinkPastel} roughness={0.35} />
        </mesh>
      </group>

      {/* 2 Nệm ngủ trưa / ngủ đêm pastel kèm gối êm (cho 4 bé gấu không bị chồng lên nhau) */}
      <group position={FURNITURE_POSITIONS.napMatLeft} rotation={[0, 0.25, 0]}>
        <RoundedBox args={[1.05, 0.16, 1.35]} radius={0.07} position={[0, 0.08, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={PALETTE.lavenderPastel} roughness={0.95} />
        </RoundedBox>
        <RoundedBox args={[0.72, 0.14, 0.36]} radius={0.06} position={[0, 0.2, -0.4]} castShadow>
          <meshStandardMaterial color="#FFFFFF" roughness={0.92} />
        </RoundedBox>
        <RoundedBox args={[0.98, 0.08, 0.65]} radius={0.04} position={[0, 0.17, 0.25]} castShadow>
          <meshStandardMaterial color={PALETTE.lavenderDeep} roughness={0.9} />
        </RoundedBox>
      </group>

      <group position={FURNITURE_POSITIONS.napMatRight} rotation={[0, -0.25, 0]}>
        <RoundedBox args={[1.05, 0.16, 1.35]} radius={0.07} position={[0, 0.08, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={PALETTE.butterYellow} roughness={0.95} />
        </RoundedBox>
        <RoundedBox args={[0.72, 0.14, 0.36]} radius={0.06} position={[0, 0.2, -0.4]} castShadow>
          <meshStandardMaterial color="#FFFFFF" roughness={0.92} />
        </RoundedBox>
        <RoundedBox args={[0.98, 0.08, 0.65]} radius={0.04} position={[0, 0.17, 0.25]} castShadow>
          <meshStandardMaterial color={PALETTE.peachPastel} roughness={0.9} />
        </RoundedBox>
      </group>

      {/* Đèn cây đứng ánh sáng ấm */}
      <group position={FURNITURE_POSITIONS.floorLamp}>
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <cylinderGeometry args={[0.26, 0.28, 0.08, 18]} />
          <meshStandardMaterial color={PALETTE.woodDark} />
        </mesh>
        <mesh position={[0, 1.05, 0]} castShadow>
          <cylinderGeometry args={[0.035, 0.04, 2.0, 12]} />
          <meshStandardMaterial color={PALETTE.woodMedium} />
        </mesh>
        <mesh position={[0, 2.1, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.42, 0.46, 20]} />
          <meshStandardMaterial
            color={PALETTE.lampWarm}
            emissive={PALETTE.lampWarm}
            emissiveIntensity={0.5}
            roughness={0.5}
          />
        </mesh>
        <pointLight
          position={[0, 1.9, 0.2]}
          color="#FFE3A3"
          intensity={1.6}
          distance={6.5}
          decay={2}
        />
      </group>
    </group>
  );
}

function CoffeeBar({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, Math.PI / 2, 0]}>
      {/* Tủ quầy cà phê dài */}
      <RoundedBox args={[2.8, 0.9, 0.82]} radius={0.06} position={[0, 0.45, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={PALETTE.woodMedium} roughness={0.7} />
      </RoundedBox>
      <RoundedBox args={[2.88, 0.09, 0.9]} radius={0.03} position={[0, 0.93, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={PALETTE.creamBg} roughness={0.45} />
      </RoundedBox>

      {/* Máy pha Espresso pastel bạc hà */}
      <RoundedBox args={[0.58, 0.56, 0.44]} radius={0.05} position={[-0.75, 1.24, 0]} castShadow>
        <meshStandardMaterial color={PALETTE.mintPastel} roughness={0.35} />
      </RoundedBox>
      <mesh position={[-0.75, 1.08, 0.24]} castShadow>
        <cylinderGeometry args={[0.06, 0.05, 0.13, 14]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>

      {/* Bình cà phê + hơi nước ấm */}
      <mesh position={[-0.08, 1.11, 0.04]} castShadow>
        <cylinderGeometry args={[0.11, 0.13, 0.26, 16]} />
        <meshStandardMaterial color={PALETTE.coffeeDark} roughness={0.3} />
      </mesh>
      <CoffeeSteam />

      {/* Khay bánh ngọt có chụp kính */}
      <group position={[0.72, 1.0, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.3, 0.28, 0.05, 20]} />
          <meshStandardMaterial color={PALETTE.woodLight} />
        </mesh>
        <mesh position={[-0.08, 0.08, 0.03]} castShadow>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshStandardMaterial color={PALETTE.pinkPastel} />
        </mesh>
        <mesh position={[0.09, 0.08, -0.04]} castShadow>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshStandardMaterial color={PALETTE.butterYellow} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <sphereGeometry args={[0.27, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial
            color="#FFFFFF"
            transparent
            opacity={0.32}
            roughness={0.1}
          />
        </mesh>
      </group>
    </group>
  );
}

function WallDecor() {
  return (
    <group>
      {/* Tranh gấu mặt trời pastel trên tường sau phía khu Boss */}
      <group position={[-5.4, 2.55, -7.84]}>
        <RoundedBox args={[1.45, 1.1, 0.08]} radius={0.04} castShadow>
          <meshStandardMaterial color={PALETTE.woodLight} />
        </RoundedBox>
        <mesh position={[0, 0, 0.048]}>
          <planeGeometry args={[1.22, 0.88]} />
          <meshStandardMaterial color={PALETTE.pinkPastel} />
        </mesh>
        {/* Hình mặt gấu đáng yêu tối giản */}
        <mesh position={[-0.18, 0.18, 0.056]}>
          <circleGeometry args={[0.09, 16]} />
          <meshStandardMaterial color={PALETTE.butterYellow} />
        </mesh>
        <mesh position={[0.18, 0.18, 0.056]}>
          <circleGeometry args={[0.09, 16]} />
          <meshStandardMaterial color={PALETTE.butterYellow} />
        </mesh>
        <mesh position={[0, -0.02, 0.055]}>
          <circleGeometry args={[0.24, 20]} />
          <meshStandardMaterial color={PALETTE.butterYellow} />
        </mesh>
      </group>

      {/* Khung tranh nhỏ màu bạc hà bên cạnh */}
      <group position={[-3.35, 2.45, -7.84]}>
        <RoundedBox args={[0.92, 0.92, 0.08]} radius={0.04} castShadow>
          <meshStandardMaterial color={PALETTE.woodLight} />
        </RoundedBox>
        <mesh position={[0, 0, 0.048]}>
          <planeGeometry args={[0.74, 0.74]} />
          <meshStandardMaterial color={PALETTE.mintPastel} />
        </mesh>
        <mesh position={[0, 0, 0.056]}>
          <circleGeometry args={[0.2, 18]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
      </group>

      {/* Đồng hồ treo tường chạy theo giờ ảo */}
      <AnimatedWallClock />

      {/* Dây đèn fairy & cờ pastel */}
      <FairyLightsAndBunting />
    </group>
  );
}

export function Environment() {
  const { width, depth } = OFFICE_BOUNDS;
  const wallHeight = 4.4;
  const wallThickness = 0.28;

  return (
    <group>
      {/* Sàn gỗ chính 18x16 */}
      <RoundedBox
        args={[width, 0.36, depth]}
        radius={0.08}
        position={[0, -0.18, 0]}
        receiveShadow
      >
        <meshStandardMaterial color={PALETTE.floorWood} roughness={0.85} />
      </RoundedBox>

      {/* Đường vân ván gỗ tạo chiều sâu ấm cúng */}
      {Array.from({ length: 8 }).map((_, idx) => (
        <mesh
          key={idx}
          position={[0, 0.004, -7.0 + idx * 2]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[width - 0.4, 0.04]} />
          <meshStandardMaterial color={PALETTE.floorPlank} roughness={0.9} />
        </mesh>
      ))}

      {/* 3 Tấm thảm pastel phân chia không gian */}
      <RoundedBox args={[4.6, 0.04, 4.0]} radius={0.02} position={[-5.4, 0.02, -4.6]} receiveShadow>
        <meshStandardMaterial color={PALETTE.rugPink} roughness={0.95} />
      </RoundedBox>
      <RoundedBox args={[5.2, 0.04, 4.8]} radius={0.02} position={[5.5, 0.02, -4.4]} receiveShadow>
        <meshStandardMaterial color={PALETTE.rugMint} roughness={0.95} />
      </RoundedBox>
      <RoundedBox args={[12.8, 0.04, 6.2]} radius={0.02} position={[0.4, 0.02, 2.8]} receiveShadow>
        <meshStandardMaterial color={PALETTE.rugCream} roughness={0.95} />
      </RoundedBox>

      {/* Tường sau (trục Z âm) */}
      <RoundedBox
        args={[width, wallHeight, wallThickness]}
        radius={0.04}
        position={[0, wallHeight / 2 - 0.18, -depth / 2 - wallThickness / 2 + 0.12]}
        receiveShadow
      >
        <meshStandardMaterial color={PALETTE.wallRight} roughness={0.9} />
      </RoundedBox>

      {/* Tường trái (trục X âm) */}
      <RoundedBox
        args={[wallThickness, wallHeight, depth]}
        radius={0.04}
        position={[-width / 2 - wallThickness / 2 + 0.12, wallHeight / 2 - 0.18, 0]}
        receiveShadow
      >
        <meshStandardMaterial color={PALETTE.wallLeft} roughness={0.9} />
      </RoundedBox>

      {/* Len chân tường (Baseboards) */}
      <mesh position={[0, 0.14, -depth / 2 + 0.14]} receiveShadow>
        <boxGeometry args={[width - 0.2, 0.28, 0.08]} />
        <meshStandardMaterial color={PALETTE.baseboard} roughness={0.75} />
      </mesh>
      <mesh position={[-width / 2 + 0.14, 0.14, 0]} receiveShadow>
        <boxGeometry args={[0.08, 0.28, depth - 0.2]} />
        <meshStandardMaterial color={PALETTE.baseboard} roughness={0.75} />
      </mesh>

      {/* 2 Cửa sổ nắng sớm kèm rèm pastel */}
      <SunlitWindow position={[5.4, 2.3, -depth / 2 + 0.15]} width={4.0} />
      <SunlitWindow
        position={[-width / 2 + 0.15, 2.3, 4.4]}
        rotationY={Math.PI / 2}
        width={3.6}
      />

      {/* Decor tường, Kệ sách, Bảng trắng & Bàn họp */}
      <WallDecor />
      <Bookshelf position={FURNITURE_POSITIONS.bookshelf} />
      <Whiteboard position={FURNITURE_POSITIONS.whiteboard} />
      <MeetingTable position={FURNITURE_POSITIONS.meetingTable} />

      {/* 4 cụm bàn làm việc */}
      {DESK_LAYOUTS.map((desk) => (
        <Workstation key={desk.id} config={desk} />
      ))}

      {/* Phân khu chức năng thực tế: lễ tân, khu chuyên môn và khu họp/loung */}
      <group>
        <RoundedBox args={[0.16, 1.18, 4.2]} radius={0.04} position={[4.15, 0.59, 5.0]} receiveShadow>
          <meshStandardMaterial color="#EAC9AF" roughness={0.82} />
        </RoundedBox>
        <RoundedBox args={[5.6, 1.18, 0.16]} radius={0.04} position={[1.4, 0.59, 7.15]} receiveShadow>
          <meshStandardMaterial color="#EAC9AF" roughness={0.82} />
        </RoundedBox>
        <Text
          position={[7.1, 2.05, 5.1]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.34}
          color="#8A5E50"
          anchorX="center"
          anchorY="middle"
        >
          TIẾP TÂN
        </Text>
        <Text
          position={[0.1, 2.05, 7.62]}
          fontSize={0.34}
          color="#8A5E50"
          anchorX="center"
          anchorY="middle"
        >
          KHU LÀM VIỆC
        </Text>
      </group>

      {/* Khu Lounge Sofa + Bàn trà + Đèn cây */}
      <CozyLounge />

      {/* Quầy cà phê bánh ngọt */}
      <CoffeeBar position={FURNITURE_POSITIONS.coffeeBar} />

      {/* Cây xanh 4 góc */}
      {FURNITURE_POSITIONS.plants.map((pos, idx) => (
        <PottedPlant key={idx} position={pos} />
      ))}
    </group>
  );
}