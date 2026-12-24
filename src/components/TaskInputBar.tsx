import { useState, type FormEvent } from 'react';
import { AlertCircle, Loader2, Send, Sparkles, Square, X } from 'lucide-react';
import { AGENT_PROFILES } from '../config/agents';
import { MOCK_SCENARIOS } from '../agents/mockScenarios';
import { useTaskStore } from '../store/useTaskStore';

export function TaskInputBar() {
  const [input, setInput] = useState('');

  const mode = useTaskStore((s) => s.mode);
  const status = useTaskStore((s) => s.status);
  const errorMessage = useTaskStore((s) => s.errorMessage);
  const activeAgentId = useTaskStore((s) => s.activeAgentId);
  const currentStepIndex = useTaskStore((s) => s.currentStepIndex);
  const totalSteps = useTaskStore((s) => s.totalSteps);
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
    void submitPrompt(input);
    setInput('');
    setResultOpen(true);
  };

  const handleQuickScenario = (id: string) => {
    if (isRunning) return;
    runScenarioById(id);
    setResultOpen(true);
  };

  return (
    <section className="fixed bottom-4 left-1/2 z-40 w-[min(94vw,760px)] -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none">
      {/* Banner báo lỗi API nếu có */}
      {errorMessage && (
        <div className="pointer-events-auto flex w-full items-center justify-between gap-2 rounded-2xl bg-[#FFF3F6]/95 px-3.5 py-2 text-xs font-semibold text-[#9A3C58] shadow-sm border border-[#F7B2C4] backdrop-blur-md animate-bubble-pop">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="shrink-0" size="{15}"/>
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
              <X size="{13}"/>
            </button>
          </div>
        </div>
      )}

      {/* Trạng thái đang chạy hoặc 3 gợi ý nhanh */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5">
        {isRunning ? (
          <div className="flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-1 text-[11px] font-bold text-[#5D4037] shadow-sm border border-[#9EDAC0] backdrop-blur-md">
            <Loader2 className="animate-spin text-[#5EB693]" size="{13}"/>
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
              <Square fill="currentColor" size="{9}"/>
              Dừng
            </button>
          </div>
        ) : (
          MOCK_SCENARIOS.map((scenario) => (
            <button
              key={scenario.id}
              type="button"
              onClick={() => handleQuickScenario(scenario.id)}
              className="flex items-center gap-1.5 rounded-full bg-white/85 hover:bg-[#FFD6E0] px-3 py-1 text-[11px] font-bold text-[#5D4037] shadow-sm border border-[#FFD6E0] backdrop-blur-md transition-colors cursor-pointer"
            >
              <span>{scenario.emoji}</span>
              <span>{scenario.shortTitle}</span>
            </button>
          ))
        )}
      </div>

      {/* Ô giao việc cho Boss Bear */}
      <form
        onSubmit={handleSubmit}
        className={`pointer-events-auto flex w-full items-center gap-2 rounded-3xl bg-white/90 p-2 pl-4 shadow-md backdrop-blur-md border ${
          isAIMode ? 'border-[#9EDAC0]' : 'border-[#FFD6E0]'
        }`}
      >
        <span className="text-base" aria-hidden="true">
          {isAIMode ? '✨' : '💬'}
        </span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isRunning}
          placeholder={
            isAIMode
              ? 'Giao việc thật bất kỳ cho Boss Bear (Gemini AI sẽ điều phối cả 4 bé gấu)...'
              : 'Giao việc cho Boss Bear (Demo Mode — bấm "Cài đặt AI" để gắn key miễn phí)...'
          }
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
          {isAIMode ? <Sparkles size="{13}"/> : <Send size="{13}"/>}
          <span className="hidden sm:inline">
            {isAIMode ? 'Giao việc AI' : 'Gửi Demo'}
          </span>
        </button>
      </form>

      {/* Dòng gợi ý thao tác */}
      <p className="rounded-full bg-white/70 px-3 py-0.5 text-[10px] font-medium text-[#8D6E63] backdrop-blur-sm">
        Bấm vào một bé gấu để xem thông tin • Chuột trái xoay • Lăn chuột zoom • Chuột phải kéo
      </p>
    </section>
  );
}