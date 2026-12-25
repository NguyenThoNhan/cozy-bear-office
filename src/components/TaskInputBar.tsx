import { useState, type KeyboardEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { AGENT_PROFILES } from '../config/agents';
import { MOCK_SCENARIOS } from '../agents/mockScenarios';
import { getShiftInfo } from '../simulation/scheduleEngine';
import { useOfficeStore } from '../store/useOfficeStore';
import { useTaskStore } from '../store/useTaskStore';
import { BearAvatar } from './BearAvatar';

export function TaskInputBar() {
  const [input, setInput] = useState('');

  const virtualMinutes = useOfficeStore((s) => s.virtualMinutes);
  const overtimeForced = useOfficeStore((s) => s.overtimeForced);
  const sleepForced = useOfficeStore((s) => s.sleepForced);
  const shift = getShiftInfo(virtualMinutes, { overtimeForced, sleepForced });

  const mode = useTaskStore((s) => s.mode);
  const status = useTaskStore((s) => s.status);
  const errorMessage = useTaskStore((s) => s.errorMessage);
  const activeAgentId = useTaskStore((s) => s.activeAgentId);
  const focusedAgentId = useTaskStore((s) => s.focusedAgentId);
  const currentStepIndex = useTaskStore((s) => s.currentStepIndex);
  const totalSteps = useTaskStore((s) => s.totalSteps);
  const isResultOpen = useTaskStore((s) => s.isResultOpen);
  const runScenarioById = useTaskStore((s) => s.runScenarioById);
  const submitPrompt = useTaskStore((s) => s.submitPrompt);
  const retryLastPrompt = useTaskStore((s) => s.retryLastPrompt);
  const lastFailedPrompt = useTaskStore((s) => s.lastFailedPrompt);
  const stopTask = useTaskStore((s) => s.stopTask);
  const setResultOpen = useTaskStore((s) => s.setResultOpen);
  const setSettingsOpen = useTaskStore((s) => s.setSettingsOpen);
  const setMode = useTaskStore((s) => s.setMode);
  const setFocusedAgent = useTaskStore((s) => s.setFocusedAgent);
  const clearError = useTaskStore((s) => s.clearError);

  const isRunning = status === 'running';
  const isAIMode = mode === 'ai';
  const activeProfile = activeAgentId ? AGENT_PROFILES[activeAgentId] : null;
  const focusedProfile = focusedAgentId ? AGENT_PROFILES[focusedAgentId] : null;
  const progressPercent =
    totalSteps > 0 ? Math.min(100, Math.round((currentStepIndex / totalSteps) * 100)) : 0;

  const sendMessage = () => {
    if (!input.trim() || isRunning) return;
    void submitPrompt(input);
    setInput('');
    setResultOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleQuickScenario = (id: string) => {
    if (isRunning) return;
    runScenarioById(id);
    setResultOpen(true);
  };

  return (
    <section
      className={`fixed bottom-4 z-40 flex flex-col items-center gap-2 pointer-events-none transition-all duration-300 ${
        isResultOpen
          ? 'left-3.5 right-3.5 lg:left-6 lg:right-[464px] lg:mx-auto lg:max-w-[700px]'
          : 'left-1/2 w-[min(94vw,760px)] -translate-x-1/2'
      }`}
    >
      {/* Error Banner */}
      {errorMessage && (
        <div className="pointer-events-auto cozy-glass flex w-full items-center justify-between gap-2 rounded-2xl bg-[#FFF2F6]/95 px-3.5 py-2 text-xs font-semibold text-[#9E3556] border border-[#F7B2C4] animate-bubble-pop">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="shrink-0" size={15} />
            <span className="truncate sm:whitespace-normal">{errorMessage}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {lastFailedPrompt && (
              <button
                type="button"
                onClick={() => void retryLastPrompt()}
                className="cozy-btn inline-flex items-center gap-1 rounded-xl bg-[#FFD6E0] px-2.5 py-1 text-[11px] font-bold text-[#5A3D33] hover:bg-[#F7B7C8] cursor-pointer"
              >
                <RefreshCw size={11} />
                Thử lại
              </button>
            )}
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="cozy-btn rounded-xl bg-white px-2.5 py-1 text-[11px] font-bold text-[#5A3D33] border border-[#FFD6E0] hover:bg-[#FFD6E0] cursor-pointer"
            >
              Cài đặt AI
            </button>
            {isAIMode && (
              <button
                type="button"
                onClick={() => setMode('demo')}
                className="cozy-btn rounded-xl bg-[#FFF0B8] px-2.5 py-1 text-[11px] font-bold text-[#6E5019] hover:bg-[#FFE693] cursor-pointer"
              >
                Dùng Demo
              </button>
            )}
            <button
              type="button"
              onClick={clearError}
              className="rounded-xl p-1 hover:bg-[#FFD6E0]/60 cursor-pointer"
              aria-label="Đóng thông báo lỗi"
            >
              <X size={13} />
            </button>
          </div>
        </div>
      )}

      {/* Status pill or quick chips */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5">
        {isRunning ? (
          <div className="cozy-glass flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-bold text-[#5A3D33] border border-[#9EDAC0] animate-bubble-pop">
            <Loader2 className="animate-spin text-[#4FAE86]" size={13} />
            <span>
              {currentStepIndex === 0 && isAIMode
                ? 'Đang gửi nguyên vẹn câu hỏi tới Gemini AI...'
                : activeProfile
                  ? `${activeProfile.name} đang trả lời...`
                  : 'Đang gọi team gấu...'}
            </span>
            {totalSteps > 0 && (
              <div className="flex items-center gap-1.5">
                <div className="h-1.5 w-14 overflow-hidden rounded-full bg-[#E9F6EF]">
                  <div
                    className="h-full rounded-full bg-[#68C79F] transition-all duration-300"
                    style={{ width: `${Math.max(12, progressPercent)}%` }}
                  />
                </div>
                <span className="text-[10px] tabular-nums text-[#2F634A]">
                  {currentStepIndex}/{totalSteps}
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={stopTask}
              className="cozy-btn ml-0.5 flex items-center gap-1 rounded-full bg-[#FFD6E0] hover:bg-[#F7B2C4] px-2.5 py-0.5 text-[10px] font-bold text-[#5A3D33] cursor-pointer"
            >
              <Square fill="currentColor" size={8} />
              Dừng
            </button>
          </div>
        ) : (
          <>
            {shift.phase === 'sleeping' && (
              <span className="rounded-full bg-[#E5DCF7]/95 border border-[#C5B4E3] px-2.5 py-0.5 text-[10.5px] font-bold text-[#4E3B78] backdrop-blur-xs">
                🌙 Đang giờ ngủ — gửi câu hỏi sẽ đánh thức team dậy ngay
              </span>
            )}
            {shift.phase === 'overtime' && (
              <span className="rounded-full bg-[#FFE4CC]/95 border border-[#F0B47F] px-2.5 py-0.5 text-[10.5px] font-bold text-[#7C3E12] backdrop-blur-xs">
                🔥 Team đang trực tăng ca OT
              </span>
            )}
            {focusedProfile && (
              <div className="cozy-glass flex items-center gap-1.5 rounded-full border border-[#F5B7C9] bg-[#FFF4F7]/95 pl-1 pr-2 py-0.5 text-[11px] font-bold text-[#5A3D33] animate-bubble-pop">
                <BearAvatar agentId={focusedProfile.id} size={20} className="rounded-full border" />
                <span>Hỏi riêng {focusedProfile.name}</span>
                <button
                  type="button"
                  onClick={() => setFocusedAgent(null)}
                  className="rounded-full p-0.5 text-[#8E6E62] hover:bg-[#FFD6E0] hover:text-[#5A3D33] cursor-pointer"
                  aria-label="Bỏ chọn hỏi riêng"
                >
                  <X size={11} />
                </button>
              </div>
            )}
            {shift.phase !== 'sleeping' &&
              MOCK_SCENARIOS.map((scenario) => (
                <button
                  key={scenario.id}
                  type="button"
                  onClick={() => handleQuickScenario(scenario.id)}
                  className="cozy-btn cozy-glass flex items-center gap-1.5 rounded-full hover:bg-[#FFE8EF] px-2.5 py-1 text-[10.5px] font-bold text-[#5A3D33] border border-[#FFD6E0] cursor-pointer"
                >
                  <span>{scenario.emoji}</span>
                  <span>{scenario.shortTitle}</span>
                </button>
              ))}
          </>
        )}
      </div>

      {/* Main Composer */}
      <form
        onSubmit={handleSubmit}
        className={`pointer-events-auto cozy-glass flex w-full items-center gap-2 rounded-[26px] p-1.5 pl-2 border-2 transition-colors ${
          isAIMode
            ? 'border-[#A6DEC5] focus-within:border-[#6FC49F]'
            : 'border-[#FFD6E0] focus-within:border-[#F5A3B8]'
        }`}
      >
        <BearAvatar
          agentId={focusedAgentId ?? 'boss'}
          size={36}
          className="rounded-full shadow-xs"
        />

        <textarea
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isRunning}
          placeholder={
            focusedProfile
              ? `Hỏi thẳng ${focusedProfile.name} (Enter gửi, Shift+Enter xuống dòng)...`
              : isAIMode
                ? 'Boss hỏi bất kỳ điều gì (Gemini AI trả lời đúng nguyên câu hỏi)...'
                : 'Boss nhập câu hỏi (hỏi giờ, toán, chào hỏi chạy ngay; gắn API Key để trả lời AI thật)...'
          }
          className="flex-1 min-w-0 max-h-24 resize-none bg-transparent px-1 py-1.5 text-xs sm:text-sm font-semibold text-[#5A3D33] placeholder:text-[#AE9286] focus:outline-none disabled:opacity-60 leading-snug"
        />

        <button
          type="submit"
          disabled={!input.trim() || isRunning}
          className={`cozy-btn flex shrink-0 items-center gap-1.5 rounded-2xl disabled:opacity-45 disabled:cursor-not-allowed px-4 py-2.5 text-xs font-bold shadow-xs cursor-pointer ${
            isAIMode
              ? 'bg-[#C7F0DB] hover:bg-[#9FDDC0] text-[#295942]'
              : 'bg-[#FFD6E0] hover:bg-[#F7B7C8] text-[#5A3D33]'
          }`}
        >
          {isAIMode ? <Sparkles size={13} /> : <Send size={13} />}
          <span className="hidden sm:inline">{isAIMode ? 'Gửi AI' : 'Gửi'}</span>
        </button>
      </form>

      {!isResultOpen && (
        <p className="rounded-full bg-white/75 px-3 py-0.5 text-[10px] font-semibold text-[#8E6E62] backdrop-blur-xs shadow-2xs">
          Bấm đồng hồ để chỉnh giờ/tăng ca/đi ngủ • Bấm bé gấu để điều khiển • Phím H ẩn UI
        </p>
      )}
    </section>
  );
}
