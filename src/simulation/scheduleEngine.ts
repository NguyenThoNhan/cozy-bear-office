import { AGENT_PROFILES, SHARED_SPOTS, type AgentActivity, type AgentId } from '../config/agents';

export interface NextDecision {
  targetActivity: Exclude<AgentActivity, 'walking'>;
  destination: [number, number];
  facingY: number;
  durationMinutes: number; // Thời gian duy trì trạng thái (phút ảo)
}

export function decideNextActivity(
  agentId: AgentId,
  virtualMinutes: number,
  isSofaOccupied: boolean
): NextDecision {
  const profile = AGENT_PROFILES[agentId];
  const hour = Math.floor((virtualMinutes % 1440) / 60);
  const rand = Math.random();

  // Giờ nghỉ trưa (12:00 - 13:45): ưu tiên ra sofa ngủ nếu còn trống
  if (hour >= 12 && hour < 14 && !isSofaOccupied && rand < 0.65) {
    return {
      targetActivity: 'sleeping',
      destination: SHARED_SPOTS.sofaNap,
      facingY: -Math.PI / 4,
      durationMinutes: 35 + Math.floor(Math.random() * 25),
    };
  }

  // Giờ giải lao cà phê (xác suất 28% ngoài giờ nghỉ trưa)
  if (rand < 0.28) {
    return {
      targetActivity: 'coffee',
      destination: SHARED_SPOTS.coffeeQueue,
      facingY: Math.PI,
      durationMinutes: 15 + Math.floor(Math.random() * 15),
    };
  }

  // Mặc định: quay về bàn làm việc gõ phím
  return {
    targetActivity: 'working',
    destination: profile.deskSeat,
    facingY: profile.deskFacingY,
    durationMinutes: 40 + Math.floor(Math.random() * 35),
  };
}

export function formatVirtualTime(totalMinutes: number): string {
  const minsInDay = Math.floor(totalMinutes) % 1440;
  const h24 = Math.floor(minsInDay / 60);
  const m = minsInDay % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}