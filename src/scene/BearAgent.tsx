import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { AGENT_PROFILES, type AgentId } from '../config/agents';
import { useOfficeStore } from '../store/useOfficeStore';

interface BearAgentProps {
  id: AgentId;
}

const ACTIVITY_BADGE: Record<string, string> = {
  working: '💻',
  walking: '🐾',
  coffee: '☕',
  sleeping: '💤',
};

export function BearAgent({ id }: BearAgentProps) {
  const profile = AGENT_PROFILES[id];
  const agent = useOfficeStore((s) => s.agents[id]);
  const completeWalk = useOfficeStore((s) => s.completeWalk);

  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);

  // Refs lưu tọa độ thực tế mỗi frame để đạt 60fps mượt mà
  const posRef = useRef<[number, number]>([...agent.position]);
  const waypointIndexRef = useRef(0);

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
        const speed = 2.1;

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
          group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRot, 0.18);
        }
      }

      // Hoạt ảnh đi lạch bạch
      body.position.y = Math.abs(Math.sin(t * 10)) * 0.07;
      body.rotation.z = Math.sin(t * 10) * 0.08;
      if (leftArmRef.current && rightArmRef.current) {
        leftArmRef.current.rotation.x = Math.sin(t * 10) * 0.5;
        rightArmRef.current.rotation.x = -Math.sin(t * 10) * 0.5;
      }
    } else {
      // Quay mặt đúng hướng đích khi đứng/ngồi
      group.rotation.y = THREE.MathUtils.lerp(
        group.rotation.y,
        agent.targetFacingY,
        0.12
      );
      body.rotation.z = THREE.MathUtils.lerp(body.rotation.z, 0, 0.15);

      if (agent.activity === 'working') {
        // Ngồi gõ phím
        body.position.y = 0.05;
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.x = -0.9 + Math.sin(t * 16) * 0.18;
          rightArmRef.current.rotation.x = -0.9 - Math.sin(t * 16) * 0.18;
        }
      } else if (agent.activity === 'sleeping') {
        // Ngủ gật nhẹ trên sofa
        body.position.y = 0.12 + Math.sin(t * 2) * 0.025;
        body.rotation.z = 0.12;
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.x = -0.2;
          rightArmRef.current.rotation.x = -0.2;
        }
      } else {
        // Uống cà phê thư giãn
        body.position.y = Math.sin(t * 3) * 0.02;
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.x = -0.5;
          rightArmRef.current.rotation.x = 0;
        }
      }
    }

    group.position.set(posRef.current[0], 0, posRef.current[1]);
  });

  return (
    <group ref={groupRef} position={[agent.position[0], 0, agent.position[1]]}>
      <group ref={bodyRef}>
        {/* Thân áo pastel */}
        <RoundedBox args={[0.48, 0.52, 0.36]} radius={0.14} position={[0, 0.48, 0]} castShadow>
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

      {/* Nhãn tên & biểu tượng trạng thái bám trên đầu */}
      <Html position={[0, 1.52, 0]} center zIndexRange={[10, 0]}>
        <div className="pointer-events-none flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-[#5D4037] shadow-sm border border-[#FFD6E0] whitespace-nowrap">
          <span>{ACTIVITY_BADGE[agent.activity] ?? '✨'}</span>
          <span>{profile.name}</span>
        </div>
      </Html>
    </group>
  );
}