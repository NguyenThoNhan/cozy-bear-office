import { FileText, KeyRound, Pause, Play, Sparkles } from 'lucide-react';
import {
  getTimePeriodInfo,
  useOfficeStore,
  type SimulationSpeed,
} from '../store/useOfficeStore';
import { useTaskStore } from '../store/useTaskStore';
import { formatVirtualTime } from '../simulation/scheduleEngine';

const SPEEDS: SimulationSpeed[] = [0.5, 1, 2];

export function TopBar() {
  const displayMinutes = useOfficeStore((s) => Math.floor(s.virtualMinutes));
  const isPaused = useOfficeStore((s) => s.isPaused);
  const speed = useOfficeStore((s) => s.speed);
  const autoLifeEnabled = useOfficeStore((s) => s.autoLifeEnabled);
  const togglePause = useOfficeStore((s) => s.togglePause);
  const setSpeed = useOfficeStore((s) => s.setSpeed);
  const toggleAutoLife = useOfficeStore((s) => s.toggleAutoLife);

  const mode = useTaskStore((s) => s.mode);
  const model = useTaskStore((s) => s.model);
  const isResultOpen = useTaskStore((s) => s.isResultOpen);
  const hasUnreadResult = useTaskStore((s) => s.hasUnreadResult);
  const logCount = useTaskStore((s) => s.logs.length);
  const setResultOpen = useTaskStore((s) => s.setResultOpen);
  const setSettingsOpen = useTaskStore((s) => s.setSettingsOpen);

  const period = getTimePeriodInfo(displayMinutes);
  const isAIMode = mode === 'ai';

  return (
    <header className="fixed top-4 left-4 right-4 z-50 flex flex-wrap items-center justify-between gap-2.5 pointer-events-none">
      {/* Logo & trạng thái chế độ */}
      <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl bg-white/85 px-3.5 py-2 shadow-sm backdrop-blur-md border border-[#FFD6E0]">
        <span className="text-xl leading-none" aria-hidden="true">
          🧸
        </span>
        <div>
          <div className="flex items-center gap-1.5">
            <h1 className="text-sm font-bold tracking-tight text-[#5D4037]">
              Cozy Bear Office
            </h1>
            <span className="rounded-full bg-[#FFE9EF] px-2 py-0.5 text-[10px] font-bold text-[#B36078]">
              v0.4.5
            </span>
          </div>
          <p className="text-[11px] text-[#8D6E63]">
            {isAIMode
              ? `Gemini AI • ${model}`
              : 'Demo miễn phí • 6 Stories & Boss Control'}
          </p>
        </div>
      </div>

      {/* Đồng hồ ảo & Điều khiển Auto Life */}
      <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-2xl bg-white/85 px-2.5 py-1.5 shadow-sm backdrop-blur-md border border-[#C7F0DB]">
        <div className="flex items-center gap-1.5 px-2 py-0.5">
          <span className="text-xs font-bold tabular-nums text-[#5D4037]">
            {formatVirtualTime(displayMinutes)}
          </span>
          <span className="hidden sm:inline text-[11px] text-[#8D6E63]">
            • {period.label} {period.emoji}
          </span>
        </div>

        <button
          type="button"
          onClick={toggleAutoLife}
          className={`flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
            autoLifeEnabled
              ? 'bg-[#FFD6E0] text-[#5D4037]'
              : 'bg-[#F5EFEA] text-[#8D6E63] hover:bg-[#EDE4DC]'
          }`}
        >
          <Sparkles size={12} />
          Auto Life
        </button>

        <button
          type="button"
          onClick={togglePause}
          className="flex items-center gap-1 rounded-xl bg-[#F5EFEA] hover:bg-[#EBDED3] px-2.5 py-1 text-[11px] font-bold text-[#5D4037] transition-colors cursor-pointer"
        >
          {isPaused ? <Play size={12} /> : <Pause size={12} />}
          {isPaused ? 'Tiếp tục' : 'Tạm dừng'}
        </button>

        <div className="hidden md:flex items-center rounded-xl bg-[#F8F3EE] p-0.5">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpeed(s)}
              className={`rounded-lg px-2 py-0.5 text-[11px] font-bold tabular-nums transition-colors cursor-pointer ${
                speed === s
                  ? 'bg-[#FFD6E0] text-[#5D4037]'
                  : 'text-[#8D6E63] hover:text-[#5D4037]'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      {/* Nút Cài đặt API Key & Mở khung Kết quả */}
      <div className="pointer-events-auto flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className={`flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-bold shadow-sm border transition-colors cursor-pointer backdrop-blur-md ${
            isAIMode
              ? 'bg-[#E5F7EE]/95 border-[#9EDAC0] text-[#2F5B45] hover:bg-[#C7F0DB]'
              : 'bg-[#FFF0B8]/95 border-[#F3D98B] text-[#6D5223] hover:bg-[#FDE696]'
          }`}
        >
          <KeyRound size={13} />
          <span>{isAIMode ? 'AI Đã Bật' : 'Cài đặt AI'}</span>
        </button>

        <button
          type="button"
          onClick={() => setResultOpen(!isResultOpen)}
          className={`relative flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-bold shadow-sm border transition-colors cursor-pointer backdrop-blur-md ${
            isResultOpen
              ? 'bg-[#C7F0DB] border-[#9EDAC0] text-[#355B48]'
              : 'bg-white/85 border-[#C7F0DB] text-[#5D4037] hover:bg-[#F2FBF6]'
          }`}
        >
          <FileText size={14} />
          <span>Kết quả</span>
          {logCount > 0 && (
            <span className="rounded-full bg-[#FFF8F0] px-1.5 py-0.5 text-[10px] font-bold text-[#8D6E63]">
              {logCount}
            </span>
          )}
          {hasUnreadResult && (
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F284A1] opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-[#EC8AA6]" />
            </span>
          )}
        </button>
      </div>
    </header>
  );
}