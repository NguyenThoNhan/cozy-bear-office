import {
  AGENT_PROFILES,
  type AgentActivity,
  type AgentId,
} from '../config/agents';

export type ShiftPhase =
  | 'check_in'
  | 'morning_work'
  | 'lunch_nap'
  | 'afternoon_work'
  | 'wrap_up'
  | 'overtime'
  | 'sleeping';

export interface ShiftInfo {
  phase: ShiftPhase;
  label: string;
  shortLabel: string;
  emoji: string;
  description: string;
  badgeClass: string;
  isWorkHours: boolean;
  isNight: boolean;
  progressPercent: number; // Tiến độ ca làm chính 08:00 - 17:30
}

export interface NextDecision {
  targetActivity: Exclude<AgentActivity, 'walking'>;
  destination: [number, number];
  facingY: number;
  durationSeconds: number;
}

// Khung giờ chuẩn hành chính (tính bằng phút trong ngày: 0..1439)
export const WORK_START_MIN = 8 * 60; // 08:00
export const MORNING_SETTLE_MIN = 8 * 60 + 25; // 08:25
export const LUNCH_START_MIN = 12 * 60; // 12:00
export const LUNCH_END_MIN = 13 * 60 + 30; // 13:30
export const WORK_END_MIN = 17 * 60 + 30; // 17:30
export const WRAP_UP_END_MIN = 18 * 60; // 18:00
export const OVERTIME_END_MIN = 21 * 60 + 30; // 21:30

export const SHIFT_PRESETS: { label: string; emoji: string; minutes: number }[] = [
  { label: '08:05 Vào ca', emoji: '🌅', minutes: 8 * 60 + 5 },
  { label: '10:00 Ca sáng', emoji: '💻', minutes: 10 * 60 },
  { label: '12:30 Ngủ trưa', emoji: '😴', minutes: 12 * 60 + 30 },
  { label: '14:30 Ca chiều', emoji: '☕', minutes: 14 * 60 + 30 },
  { label: '17:35 Tan làm', emoji: '🌇', minutes: 17 * 60 + 35 },
  { label: '19:30 Tăng ca', emoji: '🔥', minutes: 19 * 60 + 30 },
  { label: '23:00 Đi ngủ', emoji: '🌙', minutes: 23 * 60 },
];

export function getRealMinutesOfDay(date = new Date()): number {
  return date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
}

export function getShiftInfo(
  totalMinutes: number,
  options?: {
    overtimeForced?: boolean;
    sleepForced?: boolean;
  }
): ShiftInfo {
  const mins = ((totalMinutes % 1440) + 1440) % 1440;
  const workSpan = WORK_END_MIN - WORK_START_MIN;
  const progressPercent =
    mins <= WORK_START_MIN
      ? 0
      : mins >= WORK_END_MIN
        ? 100
        : Math.round(((mins - WORK_START_MIN) / workSpan) * 100);

  if (options?.sleepForced) {
    return {
      phase: 'sleeping',
      label: 'Chế độ đi ngủ',
      shortLabel: 'Đi ngủ',
      emoji: '💤',
      description: 'Cả team đang nghỉ ngơi nạp năng lượng (có thể gọi dậy khi Boss giao việc gấp)',
      badgeClass: 'bg-[#E5DCF7] text-[#4E3B78] border-[#C9BBE8]',
      isWorkHours: false,
      isNight: true,
      progressPercent,
    };
  }

  if (options?.overtimeForced) {
    return {
      phase: 'overtime',
      label: 'Đang tăng ca (OT)',
      shortLabel: 'Tăng ca OT',
      emoji: '🔥',
      description: 'Team gấu đang ở lại làm thêm giờ theo lệnh của Boss',
      badgeClass: 'bg-[#FFE4CC] text-[#7C3E12] border-[#F4C295]',
      isWorkHours: true,
      isNight: mins >= 18 * 60 || mins < 6 * 60,
      progressPercent,
    };
  }

  if (mins >= WORK_START_MIN && mins < MORNING_SETTLE_MIN) {
    return {
      phase: 'check_in',
      label: 'Vào ca sáng (08:00)',
      shortLabel: 'Vào ca',
      emoji: '🌅',
      description: 'Chấm công, pha cà phê sáng và khởi động máy tính',
      badgeClass: 'bg-[#FFF0B8] text-[#6E5019] border-[#F0D581]',
      isWorkHours: true,
      isNight: false,
      progressPercent,
    };
  }

  if (mins >= MORNING_SETTLE_MIN && mins < LUNCH_START_MIN) {
    return {
      phase: 'morning_work',
      label: 'Ca sáng (08:00–12:00)',
      shortLabel: 'Ca sáng',
      emoji: '💻',
      description: 'Giờ làm việc buổi sáng tập trung cao độ',
      badgeClass: 'bg-[#DDF7EA] text-[#295942] border-[#A7DFC3]',
      isWorkHours: true,
      isNight: false,
      progressPercent,
    };
  }

  if (mins >= LUNCH_START_MIN && mins < LUNCH_END_MIN) {
    return {
      phase: 'lunch_nap',
      label: 'Nghỉ trưa (12:00–13:30)',
      shortLabel: 'Ngủ trưa',
      emoji: '😴',
      description: 'Các bé gấu nghỉ ăn trưa và chợp mắt tại khu lounge',
      badgeClass: 'bg-[#FFE8F0] text-[#9E4564] border-[#F5B7CB]',
      isWorkHours: false,
      isNight: false,
      progressPercent,
    };
  }

  if (mins >= LUNCH_END_MIN && mins < WORK_END_MIN) {
    return {
      phase: 'afternoon_work',
      label: 'Ca chiều (13:30–17:30)',
      shortLabel: 'Ca chiều',
      emoji: '💻',
      description: 'Giờ làm việc buổi chiều tới 17:30 tan ca',
      badgeClass: 'bg-[#DDF7EA] text-[#295942] border-[#A7DFC3]',
      isWorkHours: true,
      isNight: false,
      progressPercent,
    };
  }

  if (mins >= WORK_END_MIN && mins < WRAP_UP_END_MIN) {
    return {
      phase: 'wrap_up',
      label: 'Tổng kết tan làm (17:30)',
      shortLabel: 'Tan làm',
      emoji: '🌇',
      description: 'Đã hết giờ hành chính 17:30, chuẩn bị tăng ca hoặc nghỉ ngơi',
      badgeClass: 'bg-[#FFE8D6] text-[#7D4422] border-[#F3C8A8]',
      isWorkHours: false,
      isNight: false,
      progressPercent: 100,
    };
  }

  if (mins >= WRAP_UP_END_MIN && mins < OVERTIME_END_MIN) {
    return {
      phase: 'overtime',
      label: 'Giờ tăng ca (18:00–21:30)',
      shortLabel: 'Tăng ca OT',
      emoji: '🔥',
      description: 'Hỗ trợ làm thêm giờ buổi tối, có cà phê tiếp sức',
      badgeClass: 'bg-[#FFE4CC] text-[#7C3E12] border-[#F4C295]',
      isWorkHours: true,
      isNight: true,
      progressPercent: 100,
    };
  }

  return {
    phase: 'sleeping',
    label: 'Giờ đi ngủ (21:30–08:00)',
    shortLabel: 'Đi ngủ',
    emoji: '🌙',
    description: 'Cả văn phòng tắt đèn lớn và ngủ say đến 08:00 sáng hôm sau',
    badgeClass: 'bg-[#E5DCF7] text-[#4E3B78] border-[#C9BBE8]',
    isWorkHours: false,
    isNight: true,
    progressPercent: mins < WORK_START_MIN ? 0 : 100,
  };
}

export function decideNextActivity(
  agentId: AgentId,
  minutesInDay: number,
  options?: {
    overtimeForced?: boolean;
    sleepForced?: boolean;
  }
): NextDecision {
  const profile = AGENT_PROFILES[agentId];
  const shift = getShiftInfo(minutesInDay, options);
  const rand = Math.random();

  // Giờ đi ngủ đêm (21:30 - 08:00) hoặc bị bật chế độ ngủ thủ công
  if (shift.phase === 'sleeping') {
    return {
      targetActivity: 'sleeping',
      destination: profile.sleepSpot,
      facingY: profile.sleepFacingY,
      durationSeconds: 35 + Math.floor(Math.random() * 20),
    };
  }

  // Giờ nghỉ trưa / ngủ trưa (12:00 - 13:30)
  if (shift.phase === 'lunch_nap') {
    if (rand < 0.72) {
      return {
        targetActivity: 'sleeping',
        destination: profile.sleepSpot,
        facingY: profile.sleepFacingY,
        durationSeconds: 28 + Math.floor(Math.random() * 18),
      };
    }
    if (rand < 0.88) {
      return {
        targetActivity: 'garden',
        destination: profile.gardenSpot,
        facingY: profile.gardenFacingY,
        durationSeconds: 18 + Math.floor(Math.random() * 10),
      };
    }
    return {
      targetActivity: 'coffee',
      destination: profile.coffeeSpot,
      facingY: profile.coffeeFacingY,
      durationSeconds: 16 + Math.floor(Math.random() * 10),
    };
  }

  // Vào ca sáng (08:00 - 08:25): 40% pha cà phê sáng, 60% ngồi vào bàn
  if (shift.phase === 'check_in') {
    if (rand < 0.4) {
      return {
        targetActivity: 'coffee',
        destination: profile.coffeeSpot,
        facingY: profile.coffeeFacingY,
        durationSeconds: 16 + Math.floor(Math.random() * 10),
      };
    }
    return {
      targetActivity: 'working',
      destination: profile.deskSeat,
      facingY: profile.deskFacingY,
      durationSeconds: 25 + Math.floor(Math.random() * 15),
    };
  }

  // Giờ tăng ca OT (18:00 - 21:30 hoặc bật OT thủ công)
  if (shift.phase === 'overtime') {
    if (rand < 0.24) {
      return {
        targetActivity: 'coffee',
        destination: profile.coffeeSpot,
        facingY: profile.coffeeFacingY,
        durationSeconds: 14 + Math.floor(Math.random() * 8),
      };
    }
    return {
      targetActivity: 'overtime',
      destination: profile.deskSeat,
      facingY: profile.deskFacingY,
      durationSeconds: 28 + Math.floor(Math.random() * 20),
    };
  }

  // Tan làm (17:30 - 18:00): ra vườn hóng gió, cà phê hoặc nghỉ ngơi
  if (shift.phase === 'wrap_up') {
    if (rand < 0.4) {
      return {
        targetActivity: 'garden',
        destination: profile.gardenSpot,
        facingY: profile.gardenFacingY,
        durationSeconds: 20 + Math.floor(Math.random() * 10),
      };
    }
    if (rand < 0.7) {
      return {
        targetActivity: 'coffee',
        destination: profile.coffeeSpot,
        facingY: profile.coffeeFacingY,
        durationSeconds: 18 + Math.floor(Math.random() * 10),
      };
    }
    return {
      targetActivity: 'sleeping',
      destination: profile.sleepSpot,
      facingY: profile.sleepFacingY,
      durationSeconds: 22 + Math.floor(Math.random() * 12),
    };
  }

  // Ca sáng & ca chiều (08:25–12:00 & 13:30–17:30)
  if (rand < 0.16) {
    return {
      targetActivity: 'coffee',
      destination: profile.coffeeSpot,
      facingY: profile.coffeeFacingY,
      durationSeconds: 14 + Math.floor(Math.random() * 10),
    };
  }
  if (rand < 0.24) {
    return {
      targetActivity: 'garden',
      destination: profile.gardenSpot,
      facingY: profile.gardenFacingY,
      durationSeconds: 14 + Math.floor(Math.random() * 8),
    };
  }
  if (rand < 0.31) {
    return {
      targetActivity: 'briefing',
      destination: profile.meetingSpot,
      facingY: profile.meetingFacingY,
      durationSeconds: 14 + Math.floor(Math.random() * 10),
    };
  }
  return {
    targetActivity: 'working',
    destination: profile.deskSeat,
    facingY: profile.deskFacingY,
    durationSeconds: 28 + Math.floor(Math.random() * 22),
  };
}

export function formatVirtualTime(totalMinutes: number, includeSeconds = false): string {
  const safe = ((totalMinutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(safe / 60);
  const m = Math.floor(safe % 60);
  const s = Math.floor((safe * 60) % 60);
  const hh = String(h24).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  if (includeSeconds) {
    return `${hh}:${mm}:${String(s).padStart(2, '0')}`;
  }
  return `${hh}:${mm}`;
}

export function formatVietnameseDate(date = new Date()): string {
  const weekdays = [
    'Chủ Nhật',
    'Thứ Hai',
    'Thứ Ba',
    'Thứ Tư',
    'Thứ Năm',
    'Thứ Sáu',
    'Thứ Bảy',
  ];
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${weekdays[date.getDay()]}, ${day}/${month}`;
}
