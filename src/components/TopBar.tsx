import { useState } from 'react';
import {
  ChevronDown,
  EyeOff,
  Flame,
  KeyRound,
  MessageCircleHeart,
  Moon,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  formatVirtualTime,
  getShiftInfo,
} from '../simulation/scheduleEngine';
import { useOfficeStore } from '../store/useOfficeStore';
import { useTaskStore } from '../store/useTaskStore';
import { BearAvatar } from './BearAvatar';
import { SchedulePopover } from './SchedulePopover';

function formatMiniTimer(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function TopBar() {
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);

  const clockMode = useOfficeStore((s) => s.clockMode);
  const virtualMinutes = useOfficeStore((s) => s.virtualMinutes);
  const overtimeForced = useOfficeStore((s) => s.overtimeForced);
  const sleepForced = useOfficeStore((s) => s.sleepForced);
  const focusRunning = useOfficeStore((s) => s.focusRunning);
  const focusRemainingSec = useOfficeStore((s) => s.focusRemainingSec);
  const toggleOvertimeForced = useOfficeStore((s) => s.toggleOvertimeForced);
  const toggleSleepForced = useOfficeStore((s) => s.toggleSleepForced);

  const mode = useTaskStore((s) => s.mode);
  const model = useTaskStore((s) => s.model);
  const soundEnabled = useTaskStore((s) => s.soundEnabled);
  const isResultOpen = useTaskStore((s) => s.isResultOpen);
  const hasUnreadResult = useTaskStore((s) => s.hasUnreadResult);
  const messageCount = useTaskStore((s) => s.messages.length);
  const setResultOpen = useTaskStore((s) => s.setResultOpen);
  const setSettingsOpen = useTaskStore((s) => s.setSettingsOpen);
  const toggleUiHidden = useTaskStore((s) => s.toggleUiHidden);
  const toggleSound = useTaskStore((s) => s.toggleSound);

  const shift = getShiftInfo(virtualMinutes, {
    overtimeForced,
    sleepForced,
  });
  const isAIMode = mode === 'ai';

  return (
    <>
      <header className="fixed top-3.5 left-3.5 right-3.5 z-50 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Brand Badge */}
        <div className="pointer-events-auto cozy-glass flex items-center gap-2.5 rounded-full border border-[#FFD6E0] pl-2 pr-4 py-1.5">
          <BearAvatar agentId="boss" size={34} className="rounded-full" />
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm font-bold tracking-tight text-[#5A3D33]">
                Cozy Bear Office
              </h1>
              <span className="rounded-full bg-[#FFE9EF] px-2 py-0.5 text-[10px] font-bold text-[#B85C79]">
                v0.7
              </span>
            </div>
            <p className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#8E6E62]">
              <span
                className={`inline-block h-1.5 w-1.5 rounded-full ${
                  isAIMode ? 'bg-[#46B083]' : 'bg-[#EDAC3D]'
                }`}
              />
              {isAIMode ? `Gemini AI • ${model}` : 'Demo Mode • Giữ nguyên câu hỏi'}
            </p>
          </div>
        </div>

        {/* Real-time Clock & Shift Control Pill */}
        <div className="pointer-events-auto cozy-glass flex items-center gap-1 rounded-full border border-[#E5D7CA] p-1">
          <button
            type="button"
            onClick={() => setIsScheduleOpen((v) => !v)}
            className="cozy-btn flex items-center gap-2 rounded-full hover:bg-[#FFF5EE] px-3 py-1 cursor-pointer"
            title="Mở lịch làm việc 08:00–17:30, Pomodoro, Họp team"
          >
            <span className="text-xs font-extrabold tabular-nums text-[#5A3D33]">
              {formatVirtualTime(virtualMinutes, clockMode === 'realtime')}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-bold ${shift.badgeClass}`}
            >
              <span>{shift.emoji}</span>
              <span className="hidden sm:inline">{shift.shortLabel}</span>
            </span>
            {focusRunning && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#D9F4E6] px-2 py-0.5 text-[10.5px] font-bold tabular-nums text-[#265A41]">
                <Timer size={11} />
                {formatMiniTimer(focusRemainingSec)}
              </span>
            )}
            <ChevronDown
              size={13}
              className={`text-[#8E6E62] transition-transform ${
                isScheduleOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <span className="hidden md:block h-4 w-px bg-[#EFE3D8]" aria-hidden="true" />

          <button
            type="button"
            onClick={toggleOvertimeForced}
            title="Bật/tắt chế độ Tăng ca (OT)"
            className={`cozy-btn hidden md:flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
              overtimeForced || shift.phase === 'overtime'
                ? 'bg-[#FFE4CC] text-[#7C3E12]'
                : 'text-[#8E6E62] hover:bg-[#FFF2E6] hover:text-[#7C3E12]'
            }`}
          >
            <Flame size={12} />
            OT
          </button>

          <button
            type="button"
            onClick={toggleSleepForced}
            title="Cho cả team đi ngủ / thức dậy"
            className={`cozy-btn hidden md:flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
              sleepForced || shift.phase === 'sleeping'
                ? 'bg-[#E5DCF7] text-[#4E3B78]'
                : 'text-[#8E6E62] hover:bg-[#F2ECFC] hover:text-[#4E3B78]'
            }`}
          >
            <Moon size={12} />
            {sleepForced ? 'Dậy' : 'Ngủ'}
          </button>
        </div>

        {/* Action Buttons */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleSound}
            title={soundEnabled ? 'Tắt âm thông báo' : 'Bật âm thông báo'}
            aria-label={soundEnabled ? 'Tắt âm thông báo' : 'Bật âm thông báo'}
            className="cozy-btn cozy-glass flex h-9 w-9 items-center justify-center rounded-full border border-[#F0E1D3] text-[#8E6E62] hover:bg-[#EFFAF4] hover:text-[#295942] cursor-pointer"
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          <button
            type="button"
            onClick={toggleUiHidden}
            title="Ẩn giao diện (Phím H)"
            aria-label="Ẩn giao diện"
            className="cozy-btn cozy-glass flex h-9 w-9 items-center justify-center rounded-full border border-[#F0E1D3] text-[#8E6E62] hover:bg-[#FFF0F4] hover:text-[#5A3D33] cursor-pointer"
          >
            <EyeOff size={15} />
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className={`cozy-btn flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold border cursor-pointer backdrop-blur-md shadow-sm ${
              isAIMode
                ? 'bg-[#E3F8ED]/95 border-[#9EDAC0] text-[#2B5942] hover:bg-[#C7F0DB]'
                : 'bg-[#FFF1BC]/95 border-[#F2D57E] text-[#6E5019] hover:bg-[#FFE693]'
            }`}
          >
            <KeyRound size={13} />
            <span className="hidden sm:inline">
              {isAIMode ? 'AI Đã Bật' : 'Cài đặt AI'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setResultOpen(!isResultOpen)}
            className={`cozy-btn relative flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold border cursor-pointer backdrop-blur-md shadow-sm ${
              isResultOpen
                ? 'bg-[#FFD6E0] border-[#F4A7BC] text-[#5A3D33]'
                : 'cozy-glass border-[#FFD6E0] text-[#5A3D33] hover:bg-[#FFF2F6]'
            }`}
          >
            <MessageCircleHeart size={15} />
            <span className="hidden sm:inline">Trò chuyện</span>
            {messageCount > 0 && (
              <span className="rounded-full bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-[#B85C79]">
                {messageCount}
              </span>
            )}
            {hasUnreadResult && (
              <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F27FA0] opacity-75" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-[#EC6D92]" />
              </span>
            )}
          </button>
        </div>
      </header>

      {isScheduleOpen && (
        <SchedulePopover onClose={() => setIsScheduleOpen(false)} />
      )}
    </>
  );
}
