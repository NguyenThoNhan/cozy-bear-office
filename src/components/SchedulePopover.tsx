import { useState } from 'react';
import {
  Clock,
  Flame,
  Flower2,
  Moon,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Timer,
  Users,
  X,
} from 'lucide-react';
import { AGENT_LIST } from '../config/agents';
import {
  SHIFT_PRESETS,
  formatVietnameseDate,
  formatVirtualTime,
  getShiftInfo,
} from '../simulation/scheduleEngine';
import { useOfficeStore } from '../store/useOfficeStore';
import { BearAvatar } from './BearAvatar';

const ACTIVITY_SHORT: Record<string, string> = {
  working: 'Làm việc',
  overtime: 'Tăng ca OT',
  walking: 'Đang di chuyển',
  coffee: 'Pha cà phê',
  sleeping: 'Đang ngủ',
  briefing: 'Họp nhóm',
  garden: 'Dạo vườn',
};

function formatCountdown(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface SchedulePopoverProps {
  onClose: () => void;
}

export function SchedulePopover({ onClose }: SchedulePopoverProps) {
  const [todayLabel] = useState(() => formatVietnameseDate());
  const clockMode = useOfficeStore((s) => s.clockMode);
  const virtualMinutes = useOfficeStore((s) => s.virtualMinutes);
  const overtimeForced = useOfficeStore((s) => s.overtimeForced);
  const sleepForced = useOfficeStore((s) => s.sleepForced);
  const agents = useOfficeStore((s) => s.agents);
  const focusRunning = useOfficeStore((s) => s.focusRunning);
  const focusRemainingSec = useOfficeStore((s) => s.focusRemainingSec);
  const setClockMode = useOfficeStore((s) => s.setClockMode);
  const setSimulatedMinutes = useOfficeStore((s) => s.setSimulatedMinutes);
  const toggleOvertimeForced = useOfficeStore((s) => s.toggleOvertimeForced);
  const toggleSleepForced = useOfficeStore((s) => s.toggleSleepForced);
  const resumeScheduleNow = useOfficeStore((s) => s.resumeScheduleNow);
  const callTeamMeeting = useOfficeStore((s) => s.callTeamMeeting);
  const sendTeamToGarden = useOfficeStore((s) => s.sendTeamToGarden);
  const startFocus = useOfficeStore((s) => s.startFocus);
  const pauseFocus = useOfficeStore((s) => s.pauseFocus);
  const resetFocus = useOfficeStore((s) => s.resetFocus);

  const shift = getShiftInfo(virtualMinutes, {
    overtimeForced,
    sleepForced,
  });

  return (
    <div
      className="cozy-glass cozy-card-shadow pointer-events-auto fixed top-[68px] left-1/2 -translate-x-1/2 z-[55] w-[min(94vw,450px)] max-h-[82vh] flex flex-col rounded-[24px] border border-[#E8D8CA] overflow-hidden animate-bubble-pop"
      role="dialog"
      aria-label="Lịch làm việc & Pomodoro"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#EFE3D8] bg-[#FFFBF6] px-4 py-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EBF7F0] text-[#2B6147]">
            <Clock size={15} />
          </div>
          <div>
            <h2 className="text-xs font-bold text-[#5A3D33]">
              Lịch văn phòng (08:00–17:30) &amp; Focus
            </h2>
            <p className="text-[10.5px] font-semibold text-[#8E6E62]">
              {todayLabel} •{' '}
              {clockMode === 'realtime' ? 'Đồng bộ giờ thực' : 'Đang mô phỏng'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="cozy-btn rounded-xl p-1 text-[#8E6E62] hover:bg-[#FFE9EF] hover:text-[#5A3D33] cursor-pointer"
          aria-label="Đóng bảng lịch"
        >
          <X size={15} />
        </button>
      </div>

      <div className="cozy-scroll flex-1 overflow-y-auto space-y-3.5 p-4 text-xs text-[#5A3D33]">
        {/* Current Shift Summary */}
        <div className="rounded-2xl bg-[#FFF8F1] border border-[#F0E1D3] p-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-lg font-extrabold tabular-nums text-[#5A3D33]">
                {formatVirtualTime(virtualMinutes, clockMode === 'realtime')}
              </span>
              <p className="mt-0.5 text-[11px] font-medium text-[#8E6E62]">
                {shift.description}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full border px-2.5 py-1 text-[10.5px] font-bold ${shift.badgeClass}`}
            >
              {shift.emoji} {shift.shortLabel}
            </span>
          </div>

          <div className="mt-2.5">
            <div className="flex justify-between text-[10px] font-bold text-[#9A7C70] mb-1">
              <span>08:00 Vào ca</span>
              <span>Ca chính: {shift.progressPercent}%</span>
              <span>17:30 Tan làm</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFE4D9]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#8FD4B4] via-[#F6C65B] to-[#F5A3B8] transition-all duration-300"
                style={{ width: `${shift.progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Pomodoro Focus Widget */}
        <div className="rounded-2xl bg-[#EFFAF4] border border-[#BFE6D1] p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Timer size={16} className="text-[#2B6147]" />
              <div>
                <p className="text-[11px] font-bold text-[#295942]">
                  Tập trung Pomodoro cùng team
                </p>
                <p className="text-[10px] font-medium text-[#4D7D66]">
                  Cả 4 bé về bàn làm việc tập trung không xao nhãng
                </p>
              </div>
            </div>
            <span className="text-base font-extrabold tabular-nums text-[#295942]">
              {formatCountdown(focusRemainingSec)}
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {focusRunning ? (
              <button
                type="button"
                onClick={pauseFocus}
                className="cozy-btn flex items-center gap-1 rounded-xl bg-white border border-[#9EDAC0] px-2.5 py-1 text-[11px] font-bold text-[#295942] cursor-pointer"
              >
                <Pause size={12} /> Tạm dừng
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startFocus()}
                className="cozy-btn flex items-center gap-1 rounded-xl bg-[#C7F0DB] hover:bg-[#A6DFC3] px-2.5 py-1 text-[11px] font-bold text-[#295942] cursor-pointer"
              >
                <Play size={12} /> Bắt đầu
              </button>
            )}
            <button
              type="button"
              onClick={() => resetFocus(25)}
              className="cozy-btn rounded-xl bg-white hover:bg-[#E3F6EC] border border-[#C6E8D6] px-2 py-1 text-[10.5px] font-bold text-[#295942] cursor-pointer"
            >
              25p
            </button>
            <button
              type="button"
              onClick={() => resetFocus(45)}
              className="cozy-btn rounded-xl bg-white hover:bg-[#E3F6EC] border border-[#C6E8D6] px-2 py-1 text-[10.5px] font-bold text-[#295942] cursor-pointer"
            >
              45p
            </button>
            <button
              type="button"
              onClick={() => resetFocus(5)}
              className="cozy-btn rounded-xl bg-white hover:bg-[#E3F6EC] border border-[#C6E8D6] px-2 py-1 text-[10.5px] font-bold text-[#295942] cursor-pointer"
            >
              Nghỉ 5p
            </button>
          </div>
        </div>

        {/* Mode toggle */}
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#F7F0E9] p-1 border border-[#EDE0D4]">
          <button
            type="button"
            onClick={() => setClockMode('realtime')}
            className={`cozy-btn flex items-center justify-center gap-1.5 rounded-xl py-1.5 text-[11px] font-bold cursor-pointer ${
              clockMode === 'realtime'
                ? 'bg-white text-[#295942] shadow-2xs'
                : 'text-[#8E6E62] hover:text-[#5A3D33]'
            }`}
          >
            <Clock size={12} />
            Thời gian thực
          </button>
          <button
            type="button"
            onClick={() => setClockMode('simulation')}
            className={`cozy-btn flex items-center justify-center gap-1.5 rounded-xl py-1.5 text-[11px] font-bold cursor-pointer ${
              clockMode === 'simulation'
                ? 'bg-white text-[#5A3D33] shadow-2xs'
                : 'text-[#8E6E62] hover:text-[#5A3D33]'
            }`}
          >
            <SlidersHorizontal size={12} />
            Mô phỏng 24h
          </button>
        </div>

        {/* 24h Slider & Presets */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#7A5D52]">
            <span>Chọn nhanh khung giờ thử nghiệm</span>
            <span className="tabular-nums">{formatVirtualTime(virtualMinutes)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={1439}
            step={5}
            value={Math.floor(virtualMinutes) % 1440}
            onChange={(e) => setSimulatedMinutes(Number(e.target.value))}
            className="w-full accent-[#EC8AA6] cursor-pointer"
          />
          <div className="flex flex-wrap gap-1.5">
            {SHIFT_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setSimulatedMinutes(preset.minutes)}
                className="cozy-btn rounded-full bg-white hover:bg-[#FFF0F4] border border-[#EDE0D4] px-2.5 py-1 text-[10.5px] font-bold text-[#5A3D33] cursor-pointer"
              >
                {preset.emoji} {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Boss Team Commands */}
        <div className="space-y-1.5">
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={toggleOvertimeForced}
              className={`cozy-btn flex items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-bold border cursor-pointer ${
                overtimeForced
                  ? 'bg-[#FFE4CC] border-[#F0B47F] text-[#7C3E12]'
                  : 'bg-[#FFFBF6] border-[#EDE0D4] text-[#5A3D33] hover:bg-[#FFF0E2]'
              }`}
            >
              <Flame size={13} />
              {overtimeForced ? 'Tắt OT' : 'Tăng ca OT'}
            </button>
            <button
              type="button"
              onClick={toggleSleepForced}
              className={`cozy-btn flex items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-bold border cursor-pointer ${
                sleepForced
                  ? 'bg-[#E5DCF7] border-[#C1B1E6] text-[#4E3B78]'
                  : 'bg-[#FFFBF6] border-[#EDE0D4] text-[#5A3D33] hover:bg-[#F2ECFC]'
              }`}
            >
              <Moon size={13} />
              {sleepForced ? 'Dậy làm' : 'Đi ngủ'}
            </button>
            <button
              type="button"
              onClick={resumeScheduleNow}
              className="cozy-btn flex items-center justify-center gap-1 rounded-xl bg-[#EFFAF4] hover:bg-[#D5F3E3] border border-[#B8E5CE] px-2 py-2 text-[11px] font-bold text-[#295942] cursor-pointer"
            >
              <RotateCcw size={12} />
              Theo lịch
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                callTeamMeeting();
                onClose();
              }}
              className="cozy-btn flex items-center justify-center gap-1.5 rounded-xl bg-[#FFF6D6] hover:bg-[#FFEAA3] border border-[#F0D581] px-2.5 py-2 text-[11px] font-bold text-[#6E5019] cursor-pointer"
            >
              <Users size={13} />
              Họp cả team
            </button>
            <button
              type="button"
              onClick={() => {
                sendTeamToGarden();
                onClose();
              }}
              className="cozy-btn flex items-center justify-center gap-1.5 rounded-xl bg-[#FFF0F6] hover:bg-[#FFDDE9] border border-[#F5BDD0] px-2.5 py-2 text-[11px] font-bold text-[#8A3A56] cursor-pointer"
            >
              <Flower2 size={13} />
              Ra góc vườn
            </button>
          </div>
        </div>

        {/* Team Roster */}
        <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-[#F2E7DC]">
          {AGENT_LIST.map((profile) => {
            const act = agents[profile.id]?.activity ?? 'working';
            return (
              <div
                key={profile.id}
                className="flex items-center gap-2 rounded-xl bg-[#FFFBF7] px-2.5 py-1.5 border border-[#F2E7DC]"
              >
                <BearAvatar agentId={profile.id} size={26} className="rounded-full" />
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-[11px] font-bold text-[#5A3D33]">
                    {profile.name}
                  </p>
                  <p className="truncate text-[10px] font-semibold text-[#8E6E62]">
                    {ACTIVITY_SHORT[act] ?? act}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
