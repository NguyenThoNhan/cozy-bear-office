import { useEffect, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import {
  AGENT_PROFILES,
  type AgentId,
  type BearAccessory,
} from '../config/agents';
import { liveAgentPositions, useOfficeStore } from '../store/useOfficeStore';
import { useTaskStore } from '../store/useTaskStore';
import { SpeechBubble } from './SpeechBubble';

interface BearAgentProps {
  id: AgentId;
}

const ACTIVITY_BADGE: Record<string, string> = {
  working: '💻',
  overtime: '🔥',
  walking: '🐾',
  coffee: '☕',
  sleeping: '💤',
  briefing: '📢',
};

function lerpAngle(current: number, target: number, alpha: number): number {
  const diff = ((target - current + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return current + diff * alpha;
}

function BearRoleAccessory({
  accessory,
  accentColor,
}: {
  accessory: BearAccessory;
  accentColor: string;
}) {
  if (accessory === 'crown') {
    return (
      <group>
        {/* Vương miện vàng mini nghiêng dễ thương trên đầu Boss */}
        <group position={[0.04, 1.32, 0.02]} rotation={[0.05, 0, -0.14]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.13, 0.1, 0.11, 6]} />
            <meshStandardMaterial color="#F6C65B" roughness={0.3} metalness={0.25} />
          </mesh>
          {[-0.08, 0, 0.08].map((x, idx) => (
            <mesh key={idx} position={[x, 0.08, 0.06]}>
              <sphereGeometry args={[0.028, 10, 10]} />
              <meshStandardMaterial color="#FFE999" emissive="#F6C65B" emissiveIntensity={0.2} />
            </mesh>
          ))}
        </group>
        {/* Cà vạt pastel nhỏ trước ngực */}
        <mesh position={[0, 0.54, 0.22]} castShadow>
          <boxGeometry args={[0.075, 0.2, 0.03]} />
          <meshStandardMaterial color="#EC8AA6" roughness={0.6} />
        </mesh>
      </group>
    );
  }

  if (accessory === 'glasses') {
    return (
      <group>
        {/* Kính tròn tri thức cho SEO Bear */}
        <group position={[0, 1.0, 0.31]}>
          <mesh position={[-0.125, 0, 0]}>
            <torusGeometry args={[0.068, 0.013, 10, 20]} />
            <meshStandardMaterial color="#D9A74A" roughness={0.3} metalness={0.35} />
          </mesh>
          <mesh position={[0.125, 0, 0]}>
            <torusGeometry args={[0.068, 0.013, 10, 20]} />
            <meshStandardMaterial color="#D9A74A" roughness={0.3} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0.005, 0]}>
            <boxGeometry args={[0.11, 0.016, 0.016]} />
            <meshStandardMaterial color="#D9A74A" roughness={0.3} metalness={0.35} />
          </mesh>
        </group>
        {/* Khăn cổ bạc hà */}
        <mesh position={[0, 0.67, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.21, 0.045, 10, 22]} />
          <meshStandardMaterial color={accentColor} roughness={0.85} />
        </mesh>
      </group>
    );
  }

  if (accessory === 'beret') {
    return (
      <group>
        {/* Mũ nồi họa sĩ dễ thương cho Content Bear */}
        <group position={[-0.05, 1.29, -0.02]} rotation={[0.08, 0, 0.22]}>
          <mesh scale={[1.15, 0.42, 1.08]} castShadow>
            <sphereGeometry args={[0.25, 18, 14]} />
            <meshStandardMaterial color={accentColor} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.11, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.07, 8]} />
            <meshStandardMaterial color={accentColor} />
          </mesh>
        </group>
        {/* Nơ nhỏ trước cổ */}
        <group position={[0, 0.64, 0.22]}>
          <mesh position={[-0.055, 0, 0]} rotation={[0, 0, 0.25]}>
            <boxGeometry args={[0.08, 0.05, 0.03]} />
            <meshStandardMaterial color={accentColor} />
          </mesh>
          <mesh position={[0.055, 0, 0]} rotation={[0, 0, -0.25]}>
            <boxGeometry args={[0.08, 0.05, 0.03]} />
            <meshStandardMaterial color={accentColor} />
          </mesh>
        </group>
      </group>
    );
  }

  if (accessory === 'clipboard') {
    return (
      <group position={[0.28, 0.58, 0.18]} rotation={[0.08, 0, -0.12]}>
        <mesh castShadow>
          <boxGeometry args={[0.26, 0.34, 0.025]} />
          <meshStandardMaterial color="#FFFDF8" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.19, 0]}>
          <boxGeometry args={[0.09, 0.045, 0.035]} />
          <meshStandardMaterial color={accentColor} roughness={0.6} />
        </mesh>
        {[-0.055, 0, 0.055].map((y) => (
          <mesh key={y} position={[0, y * 0.18, 0.02]}>
            <boxGeometry args={[0.14, 0.012, 0.008]} />
            <meshStandardMaterial color="#C98C78" />
          </mesh>
        ))}
      </group>
    );
  }

  // IT Bear: Tai nghe chụp tai pastel
  return (
    <group position={[0, 1.0, 0]}>
      <mesh position={[0, 0.06, 0]}>
        <torusGeometry args={[0.35, 0.032, 10, 24, Math.PI]} />
        <meshStandardMaterial color={accentColor} roughness={0.45} />
      </mesh>
      <mesh position={[-0.35, -0.01, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.08, 16]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </mesh>
      <mesh position={[-0.38, -0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.075, 0.075, 0.04, 16]} />
        <meshStandardMaterial color={accentColor} roughness={0.4} />
      </mesh>
      <mesh position={[0.35, -0.01, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.08, 16]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </mesh>
      <mesh position={[0.38, -0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.075, 0.075, 0.04, 16]} />
        <meshStandardMaterial color={accentColor} roughness={0.4} />
      </mesh>
    </group>
  );
}

export function BearAgent({ id }: BearAgentProps) {
  const profile = AGENT_PROFILES[id];
  const agent = useOfficeStore((s) => s.agents[id]);
  const completeWalk = useOfficeStore((s) => s.completeWalk);

  const bubble = useTaskStore((s) => s.bubbles[id]);
  const isSelected = useTaskStore((s) => s.selectedAgentId === id);
  const isTaskActive = useTaskStore((s) => s.activeAgentId === id);
  const selectAgent = useTaskStore((s) => s.selectAgent);

  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Group>(null);
  const rightEyeRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const blinkPhaseRef = useRef(
    id === 'boss' ? 0.5 : id === 'seo' ? 1.7 : id === 'content' ? 2.9 : 4.1
  );

  const posRef = useRef<[number, number]>([...agent.position]);
  const waypointIndexRef = useRef(0);

  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.position.set(posRef.current[0], 0, posRef.current[1]);
      groupRef.current.rotation.y = profile.deskFacingY;
    }
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [profile.deskFacingY]);

  useEffect(() => {
    waypointIndexRef.current = 0;
  }, [agent.path]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    const body = bodyRef.current;
    const head = headRef.current;
    if (!group || !body) return;

    const t = state.clock.elapsedTime;
    const clampedDelta = Math.min(delta, 0.1);

    if (agent.activity === 'walking' && agent.path.length > 0) {
      const target = agent.path[waypointIndexRef.current];
      if (target) {
        const dx = target[0] - posRef.current[0];
        const dz = target[1] - posRef.current[1];
        const dist = Math.hypot(dx, dz);
        const speed = agent.isBusy ? 3.2 : 2.3;

        if (dist < 0.08) {
          posRef.current = [target[0], target[1]];
          waypointIndexRef.current += 1;

          if (waypointIndexRef.current >= agent.path.length) {
            completeWalk(id, [...posRef.current]);
          }
        } else {
          posRef.current[0] += (dx / dist) * speed * clampedDelta;
          posRef.current[1] += (dz / dist) * speed * clampedDelta;
          const targetRot = Math.atan2(dx, dz);
          group.rotation.y = lerpAngle(group.rotation.y, targetRot, 0.2);
        }
      }

      // Hoạt ảnh đi lạch bạch dễ thương
      body.position.y = Math.abs(Math.sin(t * 10.5)) * 0.08;
      body.rotation.z = Math.sin(t * 10.5) * 0.09;
      if (head) head.rotation.z = -Math.sin(t * 10.5) * 0.04;
      if (leftArmRef.current && rightArmRef.current) {
        leftArmRef.current.rotation.x = Math.sin(t * 10.5) * 0.55;
        rightArmRef.current.rotation.x = -Math.sin(t * 10.5) * 0.55;
      }
    } else {
      group.rotation.y = lerpAngle(group.rotation.y, agent.targetFacingY, 0.14);
      body.rotation.z = THREE.MathUtils.lerp(body.rotation.z, 0, 0.15);

      if (agent.activity === 'working' || agent.activity === 'overtime') {
        const isOT = agent.activity === 'overtime';
        const typingSpeed = isTaskActive ? 24 : isOT ? 19 : 15;
        const typingAmp = isTaskActive ? 0.26 : isOT ? 0.2 : 0.16;
        body.position.y = 0.06 + Math.sin(t * 3) * 0.012;
        if (head) head.rotation.z = Math.sin(t * (isOT ? 3.2 : 2.5)) * 0.055;
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.x = -0.95 + Math.sin(t * typingSpeed) * typingAmp;
          rightArmRef.current.rotation.x = -0.95 - Math.sin(t * typingSpeed) * typingAmp;
        }
      } else if (agent.activity === 'briefing') {
        // Nhún nhảy giao việc / trao đổi hào hứng
        body.position.y = Math.abs(Math.sin(t * 6)) * 0.055;
        if (head) head.rotation.z = Math.sin(t * 4) * 0.07;
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.x = -0.6 + Math.sin(t * 8) * 0.22;
          rightArmRef.current.rotation.x = -0.7 - Math.sin(t * 8) * 0.22;
        }
      } else if (agent.activity === 'sleeping') {
        body.position.y = 0.18 + Math.sin(t * 2.2) * 0.025;
        body.rotation.z = 0.14;
        if (head) head.rotation.z = 0.16 + Math.sin(t * 2.2) * 0.04;
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.x = -0.25;
          rightArmRef.current.rotation.x = -0.25;
        }
      } else {
        // Uống cà phê thư giãn
        body.position.y = Math.sin(t * 3.2) * 0.02;
        if (head) head.rotation.z = Math.sin(t * 2) * 0.04;
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.x = 0.05;
          rightArmRef.current.rotation.x = -0.85 + Math.sin(t * 3) * 0.12;
        }
      }
    }

    group.position.set(posRef.current[0], 0, posRef.current[1]);
    liveAgentPositions[id] = [posRef.current[0], posRef.current[1]];

    // Chớp mắt tự nhiên để các bé gấu sinh động hơn
    const blinkCycle = (t + blinkPhaseRef.current) % 4.6;
    const isBlinking =
      agent.activity === 'sleeping' ||
      (blinkCycle > 4.4 && blinkCycle < 4.56);
    const eyeScaleY = isBlinking ? 0.14 : 1;
    if (leftEyeRef.current) leftEyeRef.current.scale.y = eyeScaleY;
    if (rightEyeRef.current) rightEyeRef.current.scale.y = eyeScaleY;

    // Vòng sáng dưới chân nhịp nhẹ
    if (ringRef.current) {
      const pulse = 1 + Math.sin(t * 4) * 0.06;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    selectAgent(id);
  };

  return (
    <group
      ref={groupRef}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Vòng sáng pastel dưới chân */}
      {(isSelected || isTaskActive) && (
        <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.048, 0]}>
          <ringGeometry args={[0.46, 0.62, 32]} />
          <meshBasicMaterial
            color={isSelected ? '#F5A3B8' : '#7DD3B0'}
            transparent
            opacity={0.9}
          />
        </mesh>
      )}

      <group ref={bodyRef}>
        {/* Thân bầu bĩnh dễ thương */}
        <RoundedBox
          args={[0.54, 0.52, 0.42]}
          radius={0.18}
          position={[0, 0.45, 0]}
          castShadow
        >
          <meshStandardMaterial color={profile.shirtColor} roughness={0.78} />
        </RoundedBox>

        {/* Bụng sáng mềm mại trước áo */}
        <mesh position={[0, 0.42, 0.19]} scale={[1, 0.9, 0.4]}>
          <sphereGeometry args={[0.16, 16, 16]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.9} transparent opacity={0.65} />
        </mesh>

        {/* Đuôi gấu tròn phía sau */}
        <mesh position={[0, 0.29, -0.23]} castShadow>
          <sphereGeometry args={[0.09, 14, 14]} />
          <meshStandardMaterial color={profile.furColor} roughness={0.85} />
        </mesh>

        {/* Đầu gấu Chibi + Phụ kiện */}
        <group ref={headRef}>
          {/* Khối đầu bầu bĩnh */}
          <mesh position={[0, 0.99, 0]} scale={[1.08, 0.95, 1.0]} castShadow>
            <sphereGeometry args={[0.33, 24, 24]} />
            <meshStandardMaterial color={profile.furColor} roughness={0.82} />
          </mesh>

          {/* 2 Tai tròn + Lòng tai hồng phấn */}
          <group position={[-0.26, 1.24, -0.02]}>
            <mesh castShadow>
              <sphereGeometry args={[0.115, 16, 16]} />
              <meshStandardMaterial color={profile.furColor} roughness={0.82} />
            </mesh>
            <mesh position={[0, 0, 0.065]} scale={[0.62, 0.62, 0.4]}>
              <sphereGeometry args={[0.11, 14, 14]} />
              <meshStandardMaterial color={profile.innerEarColor} roughness={0.85} />
            </mesh>
          </group>

          <group position={[0.26, 1.24, -0.02]}>
            <mesh castShadow>
              <sphereGeometry args={[0.115, 16, 16]} />
              <meshStandardMaterial color={profile.furColor} roughness={0.82} />
            </mesh>
            <mesh position={[0, 0, 0.065]} scale={[0.62, 0.62, 0.4]}>
              <sphereGeometry args={[0.11, 14, 14]} />
              <meshStandardMaterial color={profile.innerEarColor} roughness={0.85} />
            </mesh>
          </group>

          {/* Mõm kem bầu */}
          <mesh position={[0, 0.93, 0.27]} scale={[1.15, 0.85, 0.72]}>
            <sphereGeometry args={[0.125, 16, 16]} />
            <meshStandardMaterial color={profile.snoutColor} roughness={0.8} />
          </mesh>

          {/* Mũi hình oval dễ thương + nụ cười nhỏ */}
          <mesh position={[0, 0.96, 0.365]} scale={[1.25, 0.85, 0.8]}>
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshStandardMaterial color="#3E2723" roughness={0.4} />
          </mesh>
          <mesh position={[-0.024, 0.922, 0.36]} rotation={[0, 0, Math.PI * 0.9]}>
            <torusGeometry args={[0.024, 0.007, 8, 12, Math.PI]} />
            <meshStandardMaterial color="#4E342E" roughness={0.6} />
          </mesh>
          <mesh position={[0.024, 0.922, 0.36]} rotation={[0, 0, Math.PI * 0.9]}>
            <torusGeometry args={[0.024, 0.007, 8, 12, Math.PI]} />
            <meshStandardMaterial color="#4E342E" roughness={0.6} />
          </mesh>

          {/* 2 Mắt đen bóng có đốm sáng trắng (catchlights) + chớp mắt */}
          <group ref={leftEyeRef} position={[-0.125, 1.01, 0.285]}>
            <mesh>
              <sphereGeometry args={[0.036, 14, 14]} />
              <meshStandardMaterial color="#1E1815" roughness={0.15} />
            </mesh>
            <mesh position={[0.012, 0.014, 0.028]}>
              <sphereGeometry args={[0.011, 8, 8]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
          </group>
          <group ref={rightEyeRef} position={[0.125, 1.01, 0.285]}>
            <mesh>
              <sphereGeometry args={[0.036, 14, 14]} />
              <meshStandardMaterial color="#1E1815" roughness={0.15} />
            </mesh>
            <mesh position={[0.012, 0.014, 0.028]}>
              <sphereGeometry args={[0.011, 8, 8]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
          </group>

          {/* 2 Má hồng pastel siêu cute */}
          <mesh position={[-0.21, 0.93, 0.24]} scale={[1.2, 0.72, 0.4]}>
            <sphereGeometry args={[0.055, 12, 12]} />
            <meshStandardMaterial color={profile.blushColor} roughness={0.9} />
          </mesh>
          <mesh position={[0.21, 0.93, 0.24]} scale={[1.2, 0.72, 0.4]}>
            <sphereGeometry args={[0.055, 12, 12]} />
            <meshStandardMaterial color={profile.blushColor} roughness={0.9} />
          </mesh>

          {/* Phụ kiện đặc trưng theo vai trò */}
          <BearRoleAccessory
            accessory={profile.accessory}
            accentColor={profile.accentColor}
          />
        </group>

        {/* Tay trái */}
        <group ref={leftArmRef} position={[-0.33, 0.56, 0.03]}>
          <mesh position={[0, -0.08, 0]} castShadow>
            <capsuleGeometry args={[0.082, 0.2, 8, 14]} />
            <meshStandardMaterial color={profile.furColor} roughness={0.82} />
          </mesh>
        </group>

        {/* Tay phải (cầm tách cà phê nhỏ khi ở quầy cà phê) */}
        <group ref={rightArmRef} position={[0.33, 0.56, 0.03]}>
          <mesh position={[0, -0.08, 0]} castShadow>
            <capsuleGeometry args={[0.082, 0.2, 8, 14]} />
            <meshStandardMaterial color={profile.furColor} roughness={0.82} />
          </mesh>
          {agent.activity === 'coffee' && (
            <mesh position={[0, -0.22, 0.1]} castShadow>
              <cylinderGeometry args={[0.055, 0.048, 0.12, 14]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
            </mesh>
          )}
        </group>

        {/* 2 Chân mũm mĩm */}
        <mesh position={[-0.145, 0.13, 0.02]} castShadow>
          <capsuleGeometry args={[0.09, 0.13, 8, 14]} />
          <meshStandardMaterial color={profile.furColor} roughness={0.82} />
        </mesh>
        <mesh position={[0.145, 0.13, 0.02]} castShadow>
          <capsuleGeometry args={[0.09, 0.13, 8, 14]} />
          <meshStandardMaterial color={profile.furColor} roughness={0.82} />
        </mesh>
      </group>

      {/* Bong bóng thoại & nhãn tên bám trên đầu */}
      <Html position={[0, 1.74, 0]} center zIndexRange={[10, 0]}>
        <div className="pointer-events-none flex flex-col items-center">
          {!bubble && agent.activity === 'sleeping' && (
            <div className="mb-1 flex items-center gap-0.5 text-xs font-extrabold text-[#6E56A6] drop-shadow-xs animate-float-gentle">
              <span>Z</span>
              <span className="text-[10px] -mt-1">z</span>
              <span className="text-[9px] -mt-2">z</span>
            </div>
          )}
          {bubble && <SpeechBubble text={bubble.text} tone={bubble.tone} />}
          <div
            className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-[#5A3D33] shadow-sm border-2 whitespace-nowrap transition-colors backdrop-blur-xs ${
              isSelected
                ? 'bg-[#FFD6E0] border-white'
                : isTaskActive
                  ? 'bg-[#DDF7EA] border-[#7DD3B0]'
                  : agent.activity === 'overtime'
                    ? 'bg-[#FFE8D1] border-[#F4BC86]'
                    : agent.activity === 'sleeping'
                      ? 'bg-[#ECE6FA] border-[#C9BBE8] text-[#4E3B78]'
                      : 'bg-white/92 border-[#FFD6E0]'
            }`}
          >
            <span>{ACTIVITY_BADGE[agent.activity] ?? '✨'}</span>
            <span>{profile.name}</span>
          </div>
        </div>
      </Html>
    </group>
  );
}