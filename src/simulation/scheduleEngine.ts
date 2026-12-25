import {
  AGENT_PROFILES,
  SHARED_SPOTS,
  type AgentActivity,
  type AgentId,
} from '../config/agents';

export interface NextDecision {
  targetActivity: Exclude<AgentActivity, 'walking' | 'briefing'>;
  destination: [number, number];
  facingY: number;
  durationMinutes: number;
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
      facingY: SHARED_SPOTS.sofaFacingY,
      durationMinutes: 35 + Math.floor(Math.random() * 25),
    };
  }

  // Giờ giải lao cà phê (28%)
  if (rand < 0.28) {
    return {
      targetActivity: 'coffee',
      destination: SHARED_SPOTS.coffeeQueue,
      facingY: SHARED_SPOTS.coffeeFacingY,
      durationMinutes: 15 + Math.floor(Math.random() * 15),
    };
  }

  // Quay về bàn làm việc gõ phím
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

const WORKING_CHATTER: Record<AgentId, string[]> = {
  boss: [
    'Xem tiến độ hôm nay nào 📋',
    'Team mình làm việc xịn quá ✨',
    'Chiều nay đặt trà sữa cho cả phòng!',
    'Cần giao việc gì cứ nhắn Boss nhé 🐻',
  ],
  seo: [
    'Từ khóa đang lên top đều nè 📈',
    'Check lại search intent cho chuẩn!',
    'Traffic tự nhiên tăng nhẹ rồi ✨',
    'Phân tích đối thủ thêm chút nữa 🔍',
  ],
  content: [
    'Đang viết hook mở bài siêu cuốn ✍️',
    'Ý tưởng tiêu đề này dễ thương quá!',
    'Sửa lại câu CTA cho mượt hơn 💌',
    'Thêm chút gia vị storytelling nào ✨',
  ],
  it: [
    'Code chạy mượt 60fps không bug! ⚡',
    'Tối ưu thêm chút hiệu năng nữa 💻',
    'Đang refactor cho gọn gàng sạch sẽ',
    'Deploy xong nhớ kiểm tra console nhé 🛠️',
  ],
};

const ACTIVITY_CHATTER: Record<Exclude<AgentActivity, 'working'>, string[]> = {
  coffee: [
    'Làm ly latte cho tỉnh táo ☕',
    'Bánh ngọt hôm nay thơm quá 🧁',
    'Nghỉ tay 5 phút nạp năng lượng ✨',
  ],
  sleeping: [
    'Zzz... mơ thấy hũ mật ong 🍯',
    'Sofa êm quá, chợp mắt xíu 💤',
    'Ngủ trưa 15 phút chiều làm hăng hơn 🌙',
  ],
  walking: [
    'Đi dạo một vòng cho đỡ mỏi chân 🐾',
    'Qua xem đồng nghiệp đang làm gì nào!',
  ],
  briefing: [
    'Cả team tập trung ý tưởng nhé 📢',
    'Trao đổi nhanh rồi triển khai luôn ✨',
  ],
};

export function pickAmbientChatter(
  agentId: AgentId,
  activity: AgentActivity
): string {
  const pool =
    activity === 'working'
      ? WORKING_CHATTER[agentId]
      : ACTIVITY_CHATTER[activity];
  return pool[Math.floor(Math.random() * pool.length)];
}