import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Loader2,
  Send,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { AGENT_PROFILES } from '../config/agents';
import {
  MOCK_SCENARIOS,
  type DispatchTarget,
} from '../agents/mockScenarios';
import { useTaskStore } from '../store/useTaskStore';

const TARGET_OPTIONS: { id: DispatchTarget; label: string; emoji: string }[] = [
  { id: 'all', label: 'Giao All Team', emoji: '📢' },
  { id: 'seo', label: 'Tới bàn SEO', emoji: '🔍' },
  { id: 'content', label: 'Tới bàn Content', emoji: '✍️' },
  { id: 'it', label: 'Tới bàn IT', emoji: '💻' },
];

export function TaskInputBar() {
  const [input, setInput] = useState('');

  const mode = useTaskStore((s) => s.mode);
  const dispatchTarget = useTaskStore((s) => s.dispatchTarget);
  const status = useTaskStore((s) => s.status);
  const errorMessage = useTaskStore((s) => s.errorMessage);
  const activeAgentId = useTaskStore((s) => s.activeAgentId);
  const currentStepIndex = useTaskStore((s) => s.currentStepIndex);
  const totalSteps = useTaskStore((s) => s.totalSteps);
  const quickBossCommand = useTaskStore((s) => s.quickBossCommand);
  const runScenarioById = useTaskStore((s) => s.runScenarioById);
  const submitPrompt = useTaskStore((s) => s.submitPrompt);
  const stopTask = useTaskStore((s) => s.stopTask);
  const setResultOpen = useTaskStore((s) => s.setResultOpen);
  const setSettingsOpen = useTaskStore((s) => s.setSettingsOpen);
  const setMode = useTaskStore((s) => s.setMode);
  const clearError = useTaskStore((s) => s.clearError);

  const isRunning = status === 'running';
  const isAIMode = mode === 'ai';
  const activeProfile = activeAgentId ? AGENT_PROFILES[activeAgentId] : null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isRunning) return;
    void submitPrompt(input, dispatchTarget);
    setInput('');
    setResultOpen(true);
  };

  const handleQuickScenario = (id: string) => {
    if (isRunning) return;
    runScenarioById(id);
    setResultOpen(true);
  };

  const targetPlaceholder =
    dispatchTarget === 'all'
      ? isAIMode
        ? 'Giao việc thật cho All Team (Boss họp bàn tròn & chia việc)...'
        : 'Giao việc cho All Team (Demo Mode — chọn Story mẫu hoặc gõ lệnh)...'
      : `Giao việc riêng 1-1 cho ${AGENT_PROFILES[dispatchTarget].name} (Boss sẽ đi thẳng tới bàn)...`;

  return (
    <section className="fixed bottom-4 left-1/2 z-40 w-[min(95vw,820px)] -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none">
      {/* Banner báo lỗi API nếu có */}
      {errorMessage && (
        <div className="pointer-events-auto flex w-full items-center justify-between gap-2 rounded-2xl bg-[#FFF3F6]/95 px-3.5 py-2 text-xs font-semibold text-[#9A3C58] shadow-sm border border-[#F7B2C4] backdrop-blur-md animate-bubble-pop">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle size={15} className="shrink-0" />
            <span className="truncate sm:whitespace-normal">{errorMessage}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#5D4037] border border-[#FFD6E0] hover:bg-[#FFD6E0] cursor-pointer"
            >
              Cài đặt AI
            </button>
            {isAIMode && (
              <button
                type="button"
                onClick={() => setMode('demo')}
                className="rounded-lg bg-[#FFF0B8] px-2.5 py-1 text-[11px] font-bold text-[#6D5223] hover:bg-[#FDE696] cursor-pointer"
              >
                Dùng Demo
              </button>
            )}
            <button
              type="button"
              onClick={clearError}
              className="rounded-lg p-1 hover:bg-[#FFD6E0]/50 cursor-pointer"
              aria-label="Đóng thông báo lỗi"
            >
              <X size={13} />
            </button>
          </div>
        </div>
      )}

      {/* Trạng thái đang chạy HOẶC 6 Stories chạy nhanh */}
      <div className="pointer-events-auto flex w-full items-center justify-center">
        {isRunning ? (
          <div className="flex items-center gap-2 rounded-full bg-white/92 px-3.5 py-1 text-[11px] font-bold text-[#5D4037] shadow-sm border border-[#9EDAC0] backdrop-blur-md">
            <Loader2 size={13} className="animate-spin text-[#5EB693]" />
            <span>
              {currentStepIndex === 0 && isAIMode
                ? 'Boss Bear đang gọi Gemini AI...'
                : activeProfile
                  ? `${activeProfile.name} đang xử lý...`
                  : 'Đang khởi động team...'}
            </span>
            {currentStepIndex > 0 && (
              <span className="rounded-full bg-[#C7F0DB] px-2 py-0.5 text-[10px] tabular-nums text-[#355B48]">
                {currentStepIndex}/{totalSteps}
              </span>
            )}
            <button
              type="button"
              onClick={stopTask}
              className="ml-1 flex items-center gap-1 rounded-full bg-[#FFD6E0] hover:bg-[#F7B2C4] px-2 py-0.5 text-[10px] font-bold text-[#5D4037] transition-colors cursor-pointer"
            >
              <Square size={9} fill="currentColor" />
              Dừng
            </button>
          </div>
        ) : (
          <div className="cozy-scroll flex max-w-full items-center gap-1.5 overflow-x-auto pb-0.5 px-1">
            {MOCK_SCENARIOS.map((scenario) => (
              <button
                key={scenario.id}
                type="button"
                onClick={() => handleQuickScenario(scenario.id)}
                className="shrink-0 flex items-center gap-1.5 rounded-full bg-white/88 hover:bg-[#FFD6E0] px-3 py-1 text-[11px] font-bold text-[#5D4037] shadow-sm border border-[#FFD6E0] backdrop-blur-md transition-colors cursor-pointer"
              >
                <span>{scenario.emoji}</span>
                <span>{scenario.shortTitle}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Khối điều khiển Boss + Ô nhập lệnh */}
      <div
        className={`pointer-events-auto w-full rounded-3xl bg-white/92 p-2 shadow-md backdrop-blur-md border ${
          isAIMode ? 'border-[#9EDAC0]' : 'border-[#FFD6E0]'
        }`}
      >
        {/* Hàng chọn mục tiêu Boss di chuyển giao việc */}
        <div className="flex flex-wrap items-center gap-1.5 px-2 pb-2 mb-1.5 border-b border-[#F3E5D8]">
          <span className="text-[11px] font-bold text-[#8D6E63] mr-0.5">
            👑 Boss chỉ đạo:
          </span>
          {TARGET_OPTIONS.map((opt) => {
            const active = dispatchTarget === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isRunning}
                onClick={() => quickBossCommand(opt.id)}
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                  active
                    ? 'bg-[#FFD6E0] text-[#5D4037] shadow-xs'
                    : 'bg-[#FFF8F0] text-[#8D6E63] hover:bg-[#FFE9EF] hover:text-[#5D4037]'
                }`}
              >
                <span>{opt.emoji}</span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Form nhập yêu cầu */}
        <form onSubmit={handleSubmit} className="flex items-center gap-2 pl-2">
          <span className="text-base" aria-hidden="true">
            {isAIMode ? '✨' : '💬'}
          </span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isRunning}
            placeholder={targetPlaceholder}
            className="flex-1 bg-transparent text-xs sm:text-sm font-medium text-[#5D4037] placeholder:text-[#A99289] focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!input.trim() || isRunning}
            className={`flex items-center gap-1.5 rounded-2xl disabled:opacity-45 disabled:cursor-not-allowed px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
              isAIMode
                ? 'bg-[#C7F0DB] hover:bg-[#9EDAC0] text-[#2F5B45]'
                : 'bg-[#FFD6E0] hover:bg-[#F7B2C4] text-[#5D4037]'
            }`}
          >
            {isAIMode ? <Sparkles size={13} /> : <Send size={13} />}
            <span className="hidden sm:inline">
              {isAIMode ? 'Giao việc AI' : 'Gửi Demo'}
            </span>
          </button>
        </form>
      </div>

      {/* Dòng gợi ý thao tác */}
      <p className="rounded-full bg-white/75 px-3 py-0.5 text-[10px] font-medium text-[#8D6E63] backdrop-blur-sm">
        Bấm vào Boss hoặc từng bé gấu để điều khiển • Chuột trái xoay • Lăn chuột zoom • Chuột phải kéo
      </p>
    </section>
  );
}