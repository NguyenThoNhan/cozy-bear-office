import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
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
      {/* Dây đèn fairy chạy dài trên tường sau 26m */}
      {Array.from({ length: 17 }).map((_, idx) => {
        const x = -11.2 + idx * 1.4;
        const sag = Math.sin((idx / 16) * Math.PI) * 0.45;
        return (
          <mesh key={idx} position={[x, 4.32 - sag, -10.74]}>
            <sphereGeometry args={[0.095, 12, 12]} />
            <meshStandardMaterial
              color={bulbColors[idx % bulbColors.length]}
              emissive={PALETTE.lampWarm}
              emissiveIntensity={0.85}
              roughness={0.3}
            />
          </mesh>
        );
      })}

      {/* Dây cờ tam giác pastel trên bảng họp */}
      {Array.from({ length: 11 }).map((_, idx) => {
        const x = -3.0 + idx * 0.6;
        return (
          <mesh
            key={idx}
            position={[x, 3.65, -10.75]}
            rotation={[0, 0, Math.PI]}
          >
            <coneGeometry args={[0.21, 0.34, 3]} />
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
    <group position={[-12.82, 2.95, -1.8]} rotation={[0, Math.PI / 2, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.5, 0.5, 0.08, 24]} />
        <meshStandardMaterial color={PALETTE.mintPastel} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.045]}>
        <circleGeometry args={[0.4, 24]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>
      <group position={[0, 0, 0.056]}>
        <mesh ref={hourHandRef}>
          <boxGeometry args={[0.036, 0.24, 0.012]} />
          <meshStandardMaterial color={PALETTE.coffeeDark} />
        </mesh>
        <mesh ref={minuteHandRef}>
          <boxGeometry args={[0.026, 0.32, 0.012]} />
          <meshStandardMaterial color={PALETTE.pinkDeep} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.034, 10, 10]} />
          <meshStandardMaterial color={PALETTE.goldAccent} />
        </mesh>
      </group>
    </group>
  );
}

function FloatingDustSparkles() {
  const m1 = useRef<THREE.Mesh>(null);
  const m2 = useRef<THREE.Mesh>(null);
  const m3 = useRef<THREE.Mesh>(null);
  const m4 = useRef<THREE.Mesh>(null);
  const m5 = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const spots: [THREE.Mesh | null, number, number, number][] = [
      [m1.current, -7.2, 2.4, -4.2],
      [m2.current, -1.2, 2.8, -1.5],
      [m3.current, 6.4, 2.2, -3.5],
      [m4.current, 8.8, 2.6, 5.2],
      [m5.current, -4.8, 2.3, 3.0],
    ];
    spots.forEach(([mesh, x, y, z], idx) => {
      if (!mesh) return;
      mesh.position.set(
        x + Math.sin(t * 0.6 + idx * 1.4) * 0.45,
        y + Math.cos(t * 0.75 + idx * 1.1) * 0.32,
        z + Math.sin(t * 0.5 + idx * 0.9) * 0.35
      );
      const s = 0.06 + Math.sin(t * 1.8 + idx) * 0.02;
      mesh.scale.set(s, s, s);
    });
  });

  return (
    <group>
      <mesh ref={m1}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#FFF3B8" transparent opacity={0.75} />
      </mesh>
      <mesh ref={m2}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#FFD6E0" transparent opacity={0.7} />
      </mesh>
      <mesh ref={m3}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.72} />
      </mesh>
      <mesh ref={m4}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#FFC7D8" transparent opacity={0.75} />
      </mesh>
      <mesh ref={m5}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#D9F5E7" transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

function PottedPlant({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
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

function BlossomTree({ position }: { position: [number, number, number] }) {
  const crownRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (crownRef.current) {
      crownRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.9) * 0.025;
    }
  });

  return (
    <group position={position}>
      {/* Chậu gỗ lớn */}
      <RoundedBox args={[1.1, 0.65, 1.1]} radius={0.08} position={[0, 0.32, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={PALETTE.woodMedium} roughness={0.75} />
      </RoundedBox>
      <mesh position={[0, 0.66, 0]}>
        <cylinderGeometry args={[0.45, 0.45, 0.06, 16]} />
        <meshStandardMaterial color={PALETTE.sagePastel} roughness={0.9} />
      </mesh>
      {/* Thân cây */}
      <mesh position={[0, 1.45, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.18, 1.65, 12]} />
        <meshStandardMaterial color={PALETTE.woodDark} roughness={0.85} />
      </mesh>
      {/* Tán hoa anh đào pastel */}
      <group ref={crownRef} position={[0, 2.55, 0]}>
        <mesh castShadow>
          <dodecahedronGeometry args={[0.88, 1]} />
          <meshStandardMaterial color={PALETTE.blossomPink} roughness={0.85} />
        </mesh>
        <mesh position={[0.55, 0.25, 0.25]} castShadow>
          <dodecahedronGeometry args={[0.55, 1]} />
          <meshStandardMaterial color={PALETTE.pinkPastel} roughness={0.85} />
        </mesh>
        <mesh position={[-0.5, 0.3, -0.2]} castShadow>
          <dodecahedronGeometry args={[0.52, 1]} />
          <meshStandardMaterial color={PALETTE.blossomDeep} roughness={0.85} />
        </mesh>
        <mesh position={[0.1, 0.62, -0.15]} castShadow>
          <dodecahedronGeometry args={[0.48, 1]} />
          <meshStandardMaterial color="#FFE3EC" roughness={0.85} />
        </mesh>
      </group>
    </group>
  );
}

function GardenCorner() {
  return (
    <group>
      {/* Ghế gỗ thư giãn trong góc vườn */}
      <group position={FURNITURE_POSITIONS.gardenBench}>
        <RoundedBox args={[2.1, 0.14, 0.72]} radius={0.05} position={[0, 0.48, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={PALETTE.woodLight} roughness={0.65} />
        </RoundedBox>
        <RoundedBox args={[2.1, 0.46, 0.12]} radius={0.04} position={[0, 0.84, 0.3]} castShadow>
          <meshStandardMaterial color={PALETTE.woodLight} roughness={0.65} />
        </RoundedBox>
        <mesh position={[-0.85, 0.23, 0]} castShadow>
          <boxGeometry args={[0.12, 0.46, 0.56]} />
          <meshStandardMaterial color={PALETTE.woodDark} />
        </mesh>
        <mesh position={[0.85, 0.23, 0]} castShadow>
          <boxGeometry args={[0.12, 0.46, 0.56]} />
          <meshStandardMaterial color={PALETTE.woodDark} />
        </mesh>
        {/* Gối nhỏ */}
        <RoundedBox args={[0.46, 0.28, 0.16]} radius={0.06} position={[-0.62, 0.68, 0.14]} rotation={[-0.1, 0.2, 0]} castShadow>
          <meshStandardMaterial color={PALETTE.butterYellow} roughness={0.9} />
        </RoundedBox>
      </group>

      {/* Đá lát lối đi xinh xắn */}
      {[
        [8.4, 0.05, 5.2],
        [9.0, 0.05, 5.8],
        [8.5, 0.05, 6.4],
      ].map((p, idx) => (
        <mesh key={idx} position={p as [number, number, number]} receiveShadow>
          <cylinderGeometry args={[0.28, 0.3, 0.04, 14]} />
          <meshStandardMaterial color="#F2EAE1" roughness={0.9} />
        </mesh>
      ))}

      {/* Cây hoa anh đào mini */}
      <BlossomTree position={FURNITURE_POSITIONS.blossomTree} />
    </group>
  );
}

function TechCorner() {
  const led1 = useRef<THREE.MeshStandardMaterial>(null);
  const led2 = useRef<THREE.MeshStandardMaterial>(null);
  const led3 = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (led1.current) led1.current.emissiveIntensity = Math.sin(t * 5) > 0 ? 1.4 : 0.25;
    if (led2.current) led2.current.emissiveIntensity = Math.sin(t * 3.5 + 1.2) > 0 ? 1.3 : 0.25;
    if (led3.current) led3.current.emissiveIntensity = Math.sin(t * 6.2 + 2.4) > 0 ? 1.35 : 0.25;
  });

  return (
    <group>
      {/* Tủ máy in văn phòng */}
      <group position={FURNITURE_POSITIONS.printerStation} rotation={[0, -Math.PI / 2, 0]}>
        <RoundedBox args={[1.45, 0.85, 0.85]} radius={0.05} position={[0, 0.425, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={PALETTE.creamBg} roughness={0.6} />
        </RoundedBox>
        <RoundedBox args={[0.92, 0.48, 0.62]} radius={0.06} position={[0, 1.09, 0]} castShadow>
          <meshStandardMaterial color={PALETTE.lavenderPastel} roughness={0.45} />
        </RoundedBox>
        <mesh position={[0, 1.15, 0.32]}>
          <boxGeometry args={[0.56, 0.08, 0.05]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
      </group>

      {/* Server Rack mini pastel có đèn LED nhấp nháy */}
      <group position={FURNITURE_POSITIONS.serverRack} rotation={[0, -Math.PI / 2, 0]}>
        <RoundedBox args={[1.05, 1.9, 0.78]} radius={0.06} position={[0, 0.95, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#6C627A" roughness={0.5} />
        </RoundedBox>
        {[0.5, 0.95, 1.4].map((y, idx) => (
          <RoundedBox key={idx} args={[0.88, 0.32, 0.06]} radius={0.02} position={[0, y, 0.39]}>
            <meshStandardMaterial color="#8A7E9E" roughness={0.45} />
          </RoundedBox>
        ))}
        <mesh position={[-0.28, 1.4, 0.43]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial ref={led1} color="#7AF0B8" emissive="#5CE3A3" emissiveIntensity={1} />
        </mesh>
        <mesh position={[-0.12, 1.4, 0.43]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial ref={led2} color="#FFDE7D" emissive="#F6C65B" emissiveIntensity={1} />
        </mesh>
        <mesh position={[-0.28, 0.95, 0.43]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial ref={led3} color="#FF9EBB" emissive="#F582A7" emissiveIntensity={1} />
        </mesh>
      </group>
    </group>
  );
}

function SunlitWindow({
  position,
  rotationY = 0,
  width = 4.2,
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
      <RoundedBox args={[width, 2.35, 0.14]} radius={0.04} castShadow>
        <meshStandardMaterial color={PALETTE.woodLight} roughness={0.6} />
      </RoundedBox>
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[width - 0.32, 2.02]} />
        <meshStandardMaterial
          ref={glassMatRef}
          color="#DFF6FF"
          emissive="#E8F9FF"
          emissiveIntensity={0.55}
        />
      </mesh>
      <mesh position={[0, 0, 0.095]}>
        <boxGeometry args={[0.08, 2.04, 0.04]} />
        <meshStandardMaterial color={PALETTE.woodLight} />
      </mesh>
      <mesh position={[0, 0.12, 0.095]}>
        <boxGeometry args={[width - 0.3, 0.08, 0.04]} />
        <meshStandardMaterial color={PALETTE.woodLight} />
      </mesh>
      <RoundedBox
        args={[0.48, 2.52, 0.12]}
        radius={0.06}
        position={[-width / 2 + 0.18, -0.05, 0.12]}
        castShadow
      >
        <meshStandardMaterial color={PALETTE.pinkPastel} roughness={0.9} />
      </RoundedBox>
      <RoundedBox
        args={[0.48, 2.52, 0.12]}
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
      <RoundedBox args={[3.4, 2.95, 0.6]} radius={0.06} position={[0, 1.48, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={PALETTE.woodMedium} roughness={0.7} />
      </RoundedBox>
      {[0.65, 1.45, 2.25].map((y, shelfIdx) => (
        <group key={shelfIdx} position={[0, y, 0.05]}>
          <mesh position={[0, -0.24, 0.02]}>
            <boxGeometry args={[3.14, 0.06, 0.5]} />
            <meshStandardMaterial color={PALETTE.woodLight} />
          </mesh>
          {Array.from({ length: 11 }).map((_, i) => (
            <RoundedBox
              key={i}
              args={[0.17, 0.36 + ((i + shelfIdx) % 3) * 0.06, 0.36]}
              radius={0.015}
              position={[-1.25 + i * 0.25, -0.02, 0.06]}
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

function BossCredenza({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <RoundedBox args={[3.2, 0.85, 0.68]} radius={0.05} position={[0, 0.425, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={PALETTE.woodLight} roughness={0.6} />
      </RoundedBox>
      <RoundedBox args={[0.9, 0.5, 0.04]} radius={0.02} position={[-1.0, 0.43, 0.35]}>
        <meshStandardMaterial color={PALETTE.pinkPastel} roughness={0.7} />
      </RoundedBox>
      <RoundedBox args={[0.9, 0.5, 0.04]} radius={0.02} position={[0, 0.43, 0.35]}>
        <meshStandardMaterial color={PALETTE.creamBg} roughness={0.7} />
      </RoundedBox>
      <RoundedBox args={[0.9, 0.5, 0.04]} radius={0.02} position={[1.0, 0.43, 0.35]}>
        <meshStandardMaterial color={PALETTE.pinkPastel} roughness={0.7} />
      </RoundedBox>
      {/* Cúp vàng mini & khung ảnh */}
      <mesh position={[-0.9, 1.05, 0]} castShadow>
        <octahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial color={PALETTE.goldAccent} roughness={0.25} metalness={0.3} />
      </mesh>
      <RoundedBox args={[0.58, 0.46, 0.06]} radius={0.02} position={[0.8, 1.08, 0]} castShadow>
        <meshStandardMaterial color={PALETTE.pinkDeep} roughness={0.6} />
      </RoundedBox>
    </group>
  );
}

function Whiteboard({ position }: { position: [number, number, number] }) {
  const notes: { pos: [number, number, number]; color: string }[] = [
    { pos: [-1.45, 0.42, 0.075], color: PALETTE.butterYellow },
    { pos: [-0.95, 0.4, 0.075], color: PALETTE.pinkPastel },
    { pos: [-1.42, -0.05, 0.075], color: PALETTE.mintPastel },
    { pos: [-0.92, -0.08, 0.075], color: PALETTE.lavenderPastel },
    { pos: [1.3, 0.38, 0.075], color: PALETTE.peachPastel },
    { pos: [1.32, -0.1, 0.075], color: PALETTE.pinkPastel },
  ];

  return (
    <group position={position}>
      <RoundedBox args={[4.1, 1.95, 0.1]} radius={0.04} castShadow>
        <meshStandardMaterial color={PALETTE.woodLight} roughness={0.6} />
      </RoundedBox>
      <mesh position={[0, 0, 0.058]}>
        <planeGeometry args={[3.82, 1.7]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </mesh>
      {notes.map((n, idx) => (
        <mesh key={idx} position={n.pos}>
          <boxGeometry args={[0.36, 0.32, 0.015]} />
          <meshStandardMaterial color={n.color} roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0.1, -0.28, 0.07]}>
        <boxGeometry args={[0.2, 0.42, 0.012]} />
        <meshStandardMaterial color={PALETTE.mintDeep} />
      </mesh>
      <mesh position={[0.38, -0.14, 0.07]}>
        <boxGeometry args={[0.2, 0.68, 0.012]} />
        <meshStandardMaterial color={PALETTE.pinkDeep} />
      </mesh>
      <mesh position={[0.66, 0.0, 0.07]}>
        <boxGeometry args={[0.2, 0.94, 0.012]} />
        <meshStandardMaterial color={PALETTE.lavenderDeep} />
      </mesh>
    </group>
  );
}

function MeetingTable({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.76, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.22, 1.22, 0.1, 32]} />
        <meshStandardMaterial color={PALETTE.creamBg} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.71, 0]} castShadow>
        <cylinderGeometry args={[1.15, 1.12, 0.06, 32]} />
        <meshStandardMaterial color={PALETTE.woodLight} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.2, 0.68, 18]} />
        <meshStandardMaterial color={PALETTE.woodMedium} />
      </mesh>
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[0.6, 0.64, 0.08, 22]} />
        <meshStandardMaterial color={PALETTE.woodMedium} />
      </mesh>
      {/* Đĩa bánh donut giữa bàn */}
      <mesh position={[0, 0.83, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.26, 0.04, 20]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
      </mesh>
      <mesh position={[-0.08, 0.88, 0.05]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.085, 0.036, 10, 18]} />
        <meshStandardMaterial color={PALETTE.pinkDeep} roughness={0.6} />
      </mesh>
      <mesh position={[0.1, 0.88, -0.05]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.085, 0.036, 10, 18]} />
        <meshStandardMaterial color={PALETTE.butterYellow} roughness={0.6} />
      </mesh>
    </group>
  );
}

function CozyLounge() {
  return (
    <group>
      {/* Sofa rộng màu hồng pastel */}
      <group position={FURNITURE_POSITIONS.sofa}>
        <RoundedBox args={[3.2, 0.38, 1.1]} radius={0.1} position={[0, 0.28, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={PALETTE.pinkPastel} roughness={0.85} />
        </RoundedBox>
        <RoundedBox args={[3.2, 0.76, 0.28]} radius={0.1} position={[0, 0.7, -0.42]} castShadow>
          <meshStandardMaterial color={PALETTE.pinkDeep} roughness={0.85} />
        </RoundedBox>
        <RoundedBox args={[0.28, 0.54, 1.1]} radius={0.08} position={[-1.48, 0.52, 0]} castShadow>
          <meshStandardMaterial color={PALETTE.pinkDeep} roughness={0.85} />
        </RoundedBox>
        <RoundedBox args={[0.28, 0.54, 1.1]} radius={0.08} position={[1.48, 0.52, 0]} castShadow>
          <meshStandardMaterial color={PALETTE.pinkDeep} roughness={0.85} />
        </RoundedBox>
        <RoundedBox args={[0.52, 0.4, 0.18]} radius={0.07} position={[-0.95, 0.64, -0.15]} rotation={[0.15, 0.22, 0.1]} castShadow>
          <meshStandardMaterial color={PALETTE.butterYellow} roughness={0.9} />
        </RoundedBox>
        <RoundedBox args={[0.5, 0.38, 0.18]} radius={0.07} position={[0.98, 0.63, -0.15]} rotation={[0.15, -0.25, -0.08]} castShadow>
          <meshStandardMaterial color={PALETTE.mintPastel} roughness={0.9} />
        </RoundedBox>
      </group>

      {/* Bàn trà tròn */}
      <group position={FURNITURE_POSITIONS.loungeTable}>
        <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.78, 0.78, 0.08, 24]} />
          <meshStandardMaterial color={PALETTE.woodLight} roughness={0.6} />
        </mesh>
        {[
          [-0.38, 0.21, -0.38],
          [0.38, 0.21, -0.38],
          [-0.38, 0.21, 0.38],
          [0.38, 0.21, 0.38],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]} castShadow>
            <cylinderGeometry args={[0.036, 0.032, 0.42, 10]} />
            <meshStandardMaterial color={PALETTE.woodDark} />
          </mesh>
        ))}
        <mesh position={[-0.14, 0.58, 0]} castShadow>
          <sphereGeometry args={[0.13, 16, 16]} />
          <meshStandardMaterial color={PALETTE.mintPastel} roughness={0.35} />
        </mesh>
        <mesh position={[0.22, 0.54, 0.12]} castShadow>
          <cylinderGeometry args={[0.055, 0.05, 0.12, 14]} />
          <meshStandardMaterial color={PALETTE.pinkPastel} roughness={0.35} />
        </mesh>
      </group>

      {/* 2 Nệm ngủ trưa / ngủ đêm pastel kèm gối êm */}
      <group position={FURNITURE_POSITIONS.napMatLeft} rotation={[0, 0.25, 0]}>
        <RoundedBox args={[1.12, 0.16, 1.42]} radius={0.07} position={[0, 0.08, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={PALETTE.lavenderPastel} roughness={0.95} />
        </RoundedBox>
        <RoundedBox args={[0.76, 0.14, 0.38]} radius={0.06} position={[0, 0.2, -0.44]} castShadow>
          <meshStandardMaterial color="#FFFFFF" roughness={0.92} />
        </RoundedBox>
        <RoundedBox args={[1.04, 0.08, 0.68]} radius={0.04} position={[0, 0.17, 0.26]} castShadow>
          <meshStandardMaterial color={PALETTE.lavenderDeep} roughness={0.9} />
        </RoundedBox>
      </group>

      <group position={FURNITURE_POSITIONS.napMatRight} rotation={[0, -0.25, 0]}>
        <RoundedBox args={[1.12, 0.16, 1.42]} radius={0.07} position={[0, 0.08, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={PALETTE.butterYellow} roughness={0.95} />
        </RoundedBox>
        <RoundedBox args={[0.76, 0.14, 0.38]} radius={0.06} position={[0, 0.2, -0.44]} castShadow>
          <meshStandardMaterial color="#FFFFFF" roughness={0.92} />
        </RoundedBox>
        <RoundedBox args={[1.04, 0.08, 0.68]} radius={0.04} position={[0, 0.17, 0.26]} castShadow>
          <meshStandardMaterial color={PALETTE.peachPastel} roughness={0.9} />
        </RoundedBox>
      </group>

      {/* Đèn cây đứng ánh sáng ấm */}
      <group position={FURNITURE_POSITIONS.floorLamp}>
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <cylinderGeometry args={[0.28, 0.3, 0.08, 18]} />
          <meshStandardMaterial color={PALETTE.woodDark} />
        </mesh>
        <mesh position={[0, 1.15, 0]} castShadow>
          <cylinderGeometry args={[0.036, 0.042, 2.2, 12]} />
          <meshStandardMaterial color={PALETTE.woodMedium} />
        </mesh>
        <mesh position={[0, 2.3, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.46, 0.5, 20]} />
          <meshStandardMaterial
            color={PALETTE.lampWarm}
            emissive={PALETTE.lampWarm}
            emissiveIntensity={0.62}
            roughness={0.45}
          />
        </mesh>
        <pointLight
          position={[0, 2.05, 0.2]}
          color="#FFE3A3"
          intensity={2.2}
          distance={8}
          decay={2}
        />
      </group>
    </group>
  );
}

function CoffeeBar({ position }: { position: [number, number, number] }) {
  return (
    <group>
      <group position={position} rotation={[0, Math.PI / 2, 0]}>
        <RoundedBox args={[3.4, 0.92, 0.88]} radius={0.06} position={[0, 0.46, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={PALETTE.woodMedium} roughness={0.7} />
        </RoundedBox>
        <RoundedBox args={[3.5, 0.09, 0.96]} radius={0.03} position={[0, 0.95, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={PALETTE.creamBg} roughness={0.45} />
        </RoundedBox>

        {/* Máy pha Espresso pastel bạc hà */}
        <RoundedBox args={[0.62, 0.58, 0.46]} radius={0.05} position={[-0.95, 1.26, 0]} castShadow>
          <meshStandardMaterial color={PALETTE.mintPastel} roughness={0.35} />
        </RoundedBox>
        <mesh position={[-0.95, 1.1, 0.24]} castShadow>
          <cylinderGeometry args={[0.065, 0.055, 0.14, 14]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>

        {/* Bình cà phê + hơi nước ấm */}
        <mesh position={[-0.08, 1.13, 0.04]} castShadow>
          <cylinderGeometry args={[0.12, 0.14, 0.28, 16]} />
          <meshStandardMaterial color={PALETTE.coffeeDark} roughness={0.3} />
        </mesh>
        <CoffeeSteam />

        {/* Khay bánh ngọt */}
        <group position={[0.92, 1.02, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.32, 0.28, 0.05, 20]} />
            <meshStandardMaterial color={PALETTE.woodLight} />
          </mesh>
          <mesh position={[-0.09, 0.08, 0.03]} castShadow>
            <sphereGeometry args={[0.095, 12, 12]} />
            <meshStandardMaterial color={PALETTE.pinkPastel} />
          </mesh>
          <mesh position={[0.1, 0.08, -0.04]} castShadow>
            <sphereGeometry args={[0.095, 12, 12]} />
            <meshStandardMaterial color={PALETTE.butterYellow} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <sphereGeometry args={[0.29, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial
              color="#FFFFFF"
              transparent
              opacity={0.32}
              roughness={0.1}
            />
          </mesh>
        </group>
      </group>

      {/* Bàn Bistro mini cạnh quầy café */}
      <group position={FURNITURE_POSITIONS.bistroTable}>
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.58, 0.58, 0.08, 22]} />
          <meshStandardMaterial color={PALETTE.creamBg} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.36, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.08, 0.7, 14]} />
          <meshStandardMaterial color={PALETTE.woodDark} />
        </mesh>
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <cylinderGeometry args={[0.34, 0.36, 0.06, 18]} />
          <meshStandardMaterial color={PALETTE.woodMedium} />
        </mesh>
        <mesh position={[0.08, 0.82, 0.04]} castShadow>
          <cylinderGeometry args={[0.06, 0.05, 0.12, 14]} />
          <meshStandardMaterial color={PALETTE.pinkPastel} />
        </mesh>
      </group>
    </group>
  );
}

function BorderedRug({
  position,
  size,
  color,
  borderColor,
}: {
  position: [number, number, number];
  size: [number, number];
  color: string;
  borderColor: string;
}) {
  return (
    <group position={position}>
      <RoundedBox args={[size[0] + 0.24, 0.035, size[1] + 0.24]} radius={0.018} receiveShadow>
        <meshStandardMaterial color={borderColor} roughness={0.95} />
      </RoundedBox>
      <RoundedBox args={[size[0], 0.04, size[1]]} radius={0.02} position={[0, 0.008, 0]} receiveShadow>
        <meshStandardMaterial color={color} roughness={0.95} />
      </RoundedBox>
    </group>
  );
}

function WallDecor() {
  return (
    <group>
      {/* Tranh gấu mặt trời pastel trên tường sau phía Boss */}
      <group position={[-8.2, 2.75, -10.82]}>
        <RoundedBox args={[1.6, 1.2, 0.08]} radius={0.04} castShadow>
          <meshStandardMaterial color={PALETTE.woodLight} />
        </RoundedBox>
        <mesh position={[0, 0, 0.048]}>
          <planeGeometry args={[1.36, 0.96]} />
          <meshStandardMaterial color={PALETTE.pinkPastel} />
        </mesh>
        <mesh position={[-0.2, 0.2, 0.056]}>
          <circleGeometry args={[0.1, 16]} />
          <meshStandardMaterial color={PALETTE.butterYellow} />
        </mesh>
        <mesh position={[0.2, 0.2, 0.056]}>
          <circleGeometry args={[0.1, 16]} />
          <meshStandardMaterial color={PALETTE.butterYellow} />
        </mesh>
        <mesh position={[0, -0.02, 0.055]}>
          <circleGeometry args={[0.26, 20]} />
          <meshStandardMaterial color={PALETTE.butterYellow} />
        </mesh>
      </group>

      <group position={[-5.9, 2.65, -10.82]}>
        <RoundedBox args={[1.0, 1.0, 0.08]} radius={0.04} castShadow>
          <meshStandardMaterial color={PALETTE.woodLight} />
        </RoundedBox>
        <mesh position={[0, 0, 0.048]}>
          <planeGeometry args={[0.82, 0.82]} />
          <meshStandardMaterial color={PALETTE.mintPastel} />
        </mesh>
        <mesh position={[0, 0, 0.056]}>
          <circleGeometry args={[0.22, 18]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
      </group>

      {/* Đồng hồ treo tường chạy giờ thực */}
      <AnimatedWallClock />

      {/* Dây đèn fairy & cờ pastel */}
      <FairyLightsAndBunting />
    </group>
  );
}

export function Environment() {
  const { width, depth } = OFFICE_BOUNDS;
  const wallHeight = 4.9;
  const wallThickness = 0.32;

  return (
    <group>
      {/* Đế gỗ diorama hai tầng */}
      <RoundedBox
        args={[width + 0.6, 0.42, depth + 0.6]}
        radius={0.1}
        position={[0, -0.45, 0]}
        receiveShadow
      >
        <meshStandardMaterial color={PALETTE.dioramaSkirt} roughness={0.88} />
      </RoundedBox>
      <RoundedBox
        args={[width, 0.36, depth]}
        radius={0.08}
        position={[0, -0.18, 0]}
        receiveShadow
      >
        <meshStandardMaterial color={PALETTE.floorWood} roughness={0.85} />
      </RoundedBox>

      {/* Vân ván gỗ */}
      {Array.from({ length: 11 }).map((_, idx) => (
        <mesh
          key={idx}
          position={[0, 0.004, -9.8 + idx * 1.96]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[width - 0.5, 0.04]} />
          <meshStandardMaterial color={PALETTE.floorPlank} roughness={0.9} />
        </mesh>
      ))}

      {/* 6 Tấm thảm pastel viền xinh phân chia rõ từng khu chức năng */}
      <BorderedRug position={[-8.2, 0.02, -6.5]} size={[6.0, 5.2]} color={PALETTE.rugPink} borderColor={PALETTE.pinkPastel} />
      <BorderedRug position={[0.0, 0.02, -6.3]} size={[6.2, 5.0]} color={PALETTE.rugButter} borderColor={PALETTE.butterYellow} />
      <BorderedRug position={[8.2, 0.02, -6.4]} size={[7.4, 6.0]} color={PALETTE.rugMint} borderColor={PALETTE.mintPastel} />
      <BorderedRug position={[0.2, 0.02, 3.0]} size={[14.4, 6.8]} color={PALETTE.rugCream} borderColor={PALETTE.peachPastel} />
      <BorderedRug position={[-10.4, 0.02, 2.2]} size={[3.8, 7.2]} color={PALETTE.rugPeach} borderColor="#F6CBA3" />
      <BorderedRug position={[9.4, 0.02, 6.5]} size={[5.2, 4.8]} color={PALETTE.rugSage} borderColor={PALETTE.mintDeep} />

      {/* Tường sau (trục Z âm) */}
      <RoundedBox
        args={[width, wallHeight, wallThickness]}
        radius={0.05}
        position={[0, wallHeight / 2 - 0.18, -depth / 2 - wallThickness / 2 + 0.14]}
        receiveShadow
      >
        <meshStandardMaterial color={PALETTE.wallRight} roughness={0.9} />
      </RoundedBox>

      {/* Tường trái (trục X âm) */}
      <RoundedBox
        args={[wallThickness, wallHeight, depth]}
        radius={0.05}
        position={[-width / 2 - wallThickness / 2 + 0.14, wallHeight / 2 - 0.18, 0]}
        receiveShadow
      >
        <meshStandardMaterial color={PALETTE.wallLeft} roughness={0.9} />
      </RoundedBox>

      {/* Len chân tường */}
      <mesh position={[0, 0.15, -depth / 2 + 0.15]} receiveShadow>
        <boxGeometry args={[width - 0.2, 0.3, 0.08]} />
        <meshStandardMaterial color={PALETTE.baseboard} roughness={0.75} />
      </mesh>
      <mesh position={[-width / 2 + 0.15, 0.15, 0]} receiveShadow>
        <boxGeometry args={[0.08, 0.3, depth - 0.2]} />
        <meshStandardMaterial color={PALETTE.baseboard} roughness={0.75} />
      </mesh>

      {/* 3 Cửa sổ nắng rộng rãi */}
      <SunlitWindow position={[8.2, 2.55, -depth / 2 + 0.16]} width={4.6} />
      <SunlitWindow
        position={[-width / 2 + 0.16, 2.55, 5.4]}
        rotationY={Math.PI / 2}
        width={4.2}
      />

      {/* Decor tường, Kệ sách, Tủ Boss, Bảng trắng & Bàn họp */}
      <WallDecor />
      <Bookshelf position={FURNITURE_POSITIONS.bookshelf} />
      <BossCredenza position={FURNITURE_POSITIONS.bossCredenza} />
      <Whiteboard position={FURNITURE_POSITIONS.whiteboard} />
      <MeetingTable position={FURNITURE_POSITIONS.meetingTable} />

      {/* 4 cụm bàn làm việc */}
      {DESK_LAYOUTS.map((desk) => (
        <Workstation key={desk.id} config={desk} />
      ))}

      {/* Khu ngủ / Lounge, Café, Tech & Góc vườn hoa anh đào */}
      <CozyLounge />
      <CoffeeBar position={FURNITURE_POSITIONS.coffeeBar} />
      <TechCorner />
      <GardenCorner />

      {/* Cây xanh điểm xuyết */}
      {FURNITURE_POSITIONS.plants.map((pos, idx) => (
        <PottedPlant key={idx} position={pos} scale={idx >= 5 ? 1.05 : 0.96} />
      ))}

      {/* Hạt sáng lung linh trôi nhẹ trong phòng */}
      <FloatingDustSparkles />
    </group>
  );
}
