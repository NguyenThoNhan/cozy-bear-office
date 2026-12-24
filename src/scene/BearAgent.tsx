import { useEffect, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { AGENT_PROFILES, type AgentId } from '../config/agents';
import { liveAgentPositions, useOfficeStore } from '../store/useOfficeStore';
import { useTaskStore } from '../store/useTaskStore';
import { SpeechBubble } from './SpeechBubble';

interface BearAgentProps {
  id: AgentId;
}

const ACTIVITY_BADGE: Record<string, string> = {
  working: '💻',
  walking: '🐾',
  coffee: '☕',
  sleeping: '💤',
};

function lerpAngle(current: number, target: number, alpha: number): number {
  const diff = ((target - current + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return current + diff * alpha;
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
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);

  const posRef = useRef<[number, number]>([...agent.position]);
  const waypointIndexRef = useRef(0);

  // Đặt vị trí ban đầu 1 lần khi mount để không bị R3F reset khi re-render
  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.position.set(posRef.current[0], 0, posRef.current[1]);
      groupRef.current.rotation.y = agent.targetFacingY;
    }
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  useEffect(() => {
    waypointIndexRef.current = 0;
  }, [agent.path]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    const body = bodyRef.current;
    if (!group || !body) return;

    const t = state.clock.elapsedTime;
    const clampedDelta = Math.min(delta, 0.1);

    if (agent.activity === 'walking' && agent.path.length > 0) {
      const target = agent.path[waypointIndexRef.current];
      if (target) {
        const dx = target[0] - posRef.current[0];
        const dz = target[1] - posRef.current[1];
        const dist = Math.hypot(dx, dz);
        const speed = agent.isBusy ? 2.8 : 2.1;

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
          group.rotation.y = lerpAngle(group.rotation.y, targetRot, 0.18);
        }
      }

      body.position.y = Math.abs(Math.sin(t * 10)) * 0.07;
      body.rotation.z = Math.sin(t * 10) * 0.08;
      if (leftArmRef.current && rightArmRef.current) {
        leftArmRef.current.rotation.x = Math.sin(t * 10) * 0.5;
        rightArmRef.current.rotation.x = -Math.sin(t * 10) * 0.5;
      }
    } else {
      group.rotation.y = lerpAngle(group.rotation.y, agent.targetFacingY, 0.12);
      body.rotation.z = THREE.MathUtils.lerp(body.rotation.z, 0, 0.15);

      if (agent.activity === 'working') {
        const typingSpeed = isTaskActive ? 24 : 16;
        const typingAmp = isTaskActive ? 0.25 : 0.18;
        body.position.y = 0.05;
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.x =
            -0.9 + Math.sin(t * typingSpeed) * typingAmp;
          rightArmRef.current.rotation.x =
            -0.9 - Math.sin(t * typingSpeed) * typingAmp;
        }
      } else if (agent.activity === 'sleeping') {
        body.position.y = 0.12 + Math.sin(t * 2) * 0.025;
        body.rotation.z = 0.12;
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.x = -0.2;
          rightArmRef.current.rotation.x = -0.2;
        }
      } else {
        body.position.y = Math.sin(t * 3) * 0.02;
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.x = -0.5;
          rightArmRef.current.rotation.x = 0;
        }
      }
    }

    group.position.set(posRef.current[0], 0, posRef.current[1]);
    liveAgentPositions[id] = [posRef.current[0], posRef.current[1]];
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
      {/* Vòng sáng pastel dưới chân khi được chọn hoặc đang nhận nhiệm vụ */}
      {(isSelected || isTaskActive) && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, 0]}>
          <ringGeometry args={[0.42, 0.56, 32]} />
          <meshBasicMaterial
            color={isSelected ? '#F7B2C4' : '#7DD3B0'}
            transparent
            opacity={0.85}
          />
        </mesh>
      )}

      <group ref={bodyRef}>
        {/* Thân áo pastel */}
        <RoundedBox
          args={[0.48, 0.52, 0.36]}
          radius={0.14}
          position={[0, 0.48, 0]}
          castShadow
        >
          <meshStandardMaterial color={profile.shirtColor} roughness={0.75} />
        </RoundedBox>

        {/* Đầu gấu */}
        <mesh position={[0, 0.94, 0]} castShadow>
          <sphereGeometry args={[0.29, 20, 20]} />
          <meshStandardMaterial color={profile.furColor} roughness={0.8} />
        </mesh>

        {/* 2 Tai tròn */}
        <mesh position={[-0.21, 1.18, 0]} castShadow>
          <sphereGeometry args={[0.095, 14, 14]} />
          <meshStandardMaterial color={profile.furColor} roughness={0.8} />
        </mesh>
        <mesh position={[0.21, 1.18, 0]} castShadow>
          <sphereGeometry args={[0.095, 14, 14]} />
          <meshStandardMaterial color={profile.furColor} roughness={0.8} />
        </mesh>

        {/* Mõm sáng */}
        <mesh position={[0, 0.89, 0.23]} scale={[1.1, 0.85, 0.7]}>
          <sphereGeometry args={[0.11, 14, 14]} />
          <meshStandardMaterial color={profile.snoutColor} roughness={0.8} />
        </mesh>

        {/* Mũi & 2 Mắt */}
        <mesh position={[0, 0.92, 0.31]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshStandardMaterial color="#3E2723" />
        </mesh>
        <mesh position={[-0.1, 0.98, 0.25]}>
          <sphereGeometry args={[0.028, 10, 10]} />
          <meshStandardMaterial color="#212121" />
        </mesh>
        <mesh position={[0.1, 0.98, 0.25]}>
          <sphereGeometry args={[0.028, 10, 10]} />
          <meshStandardMaterial color="#212121" />
        </mesh>

        {/* Tay trái & Tay phải */}
        <mesh ref={leftArmRef} position={[-0.3, 0.56, 0.04]} castShadow>
          <capsuleGeometry args={[0.075, 0.22, 8, 12]} />
          <meshStandardMaterial color={profile.furColor} roughness={0.8} />
        </mesh>
        <mesh ref={rightArmRef} position={[0.3, 0.56, 0.04]} castShadow>
          <capsuleGeometry args={[0.075, 0.22, 8, 12]} />
          <meshStandardMaterial color={profile.furColor} roughness={0.8} />
        </mesh>

        {/* 2 Chân */}
        <mesh position={[-0.13, 0.14, 0]} castShadow>
          <capsuleGeometry args={[0.08, 0.14, 8, 12]} />
          <meshStandardMaterial color={profile.furColor} roughness={0.8} />
        </mesh>
        <mesh position={[0.13, 0.14, 0]} castShadow>
          <capsuleGeometry args={[0.08, 0.14, 8, 12]} />
          <meshStandardMaterial color={profile.furColor} roughness={0.8} />
        </mesh>
      </group>

      {/* 1 thẻ Html duy nhất cho cả bong bóng thoại & nhãn tên (an toàn trên OrthographicCamera) */}
      <Html position={[0, 1.56, 0]} center zIndexRange={[10, 0]}>
        <div className="pointer-events-none flex flex-col items-center">
          {bubble && <SpeechBubble text={bubble.text} tone={bubble.tone} />}
          <div
            className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-[#5D4037] shadow-sm border whitespace-nowrap transition-colors ${
              isSelected
                ? 'bg-[#FFD6E0] border-[#EC8AA6]'
                : isTaskActive
                  ? 'bg-[#E5F7EE] border-[#7DD3B0]'
                  : 'bg-white/90 border-[#FFD6E0]'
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