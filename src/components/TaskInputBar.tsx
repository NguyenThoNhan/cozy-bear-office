import { useState, type FormEvent } from 'react';
import { Loader2, Send, Square } from 'lucide-react';
import { AGENT_PROFILES } from '../config/agents';
import { MOCK_SCENARIOS } from '../agents/mockScenarios';
import { useTaskStore } from '../store/useTaskStore';

export function TaskInputBar() {
  const [input, setInput] = useState('');

  const status = useTaskStore((s) => s.status);
  const activeAgentId = useTaskStore((s) => s.activeAgentId);
  const currentStepIndex = useTaskStore((s) => s.currentStepIndex);
  const totalSteps = useTaskStore((s) => s.totalSteps);
  const runScenarioById = useTaskStore((s) => s.runScenarioById);
  const submitPrompt = useTaskStore((s) => s.submitPrompt);
  const stopTask = useTaskStore((s) => s.stopTask);
  const setResultOpen = useTaskStore((s) => s.setResultOpen);

  const isRunning = status === 'running';
  const activeProfile = activeAgentId ? AGENT_PROFILES[activeAgentId] : null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    submitPrompt(input);
    setInput('');
    setResultOpen(true);
  };

  const handleQuickScenario = (id: string) => {
    runScenarioById(id);
    setResultOpen(true);
  };

  return (
    <section className="fixed bottom-4 left-1/2 z-40 w-[min(94vw,760px)] -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none">
      {/* Trạng thái đang chạy hoặc 3 kịch bản Demo nhanh */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5">
        {isRunning ? (
          <div className="flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-1 text-[11px] font-bold text-[#5D4037] shadow-sm border border-[#9EDAC0] backdrop-blur-md">
            <Loader2 size={13} className="animate-spin text-[#5EB693]" />
            <span>
              {activeProfile
                ? `${activeProfile.name} đang xử lý...`
                : 'Đang khởi động team...'}
            </span>
            <span className="rounded-full bg-[#C7F0DB] px-2 py-0.5 text-[10px] tabular-nums text-[#355B48]">
              {currentStepIndex}/{totalSteps}
            </span>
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
        className="pointer-events-auto flex w-full items-center gap-2 rounded-3xl bg-white/90 p-2 pl-4 shadow-md backdrop-blur-md border border-[#FFD6E0]"
      >
        <span className="text-base" aria-hidden="true">
          💬
        </span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Giao việc cho Boss Bear (Demo Mode: VD nghiên cứu từ khóa villa Đà Nẵng)..."
          className="flex-1 bg-transparent text-xs sm:text-sm font-medium text-[#5D4037] placeholder:text-[#A99289] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="flex items-center gap-1.5 rounded-2xl bg-[#FFD6E0] hover:bg-[#F7B2C4] disabled:opacity-45 disabled:cursor-not-allowed px-4 py-2 text-xs font-bold text-[#5D4037] transition-colors cursor-pointer"
        >
          <Send size={13} />
          <span className="hidden sm:inline">Gửi Demo</span>
        </button>
      </form>

      {/* Dòng gợi ý thao tác */}
      <p className="rounded-full bg-white/70 px-3 py-0.5 text-[10px] font-medium text-[#8D6E63] backdrop-blur-sm">
        Bấm vào một bé gấu để xem thông tin • Chuột trái xoay • Lăn chuột zoom • Chuột phải kéo
      </p>
    </section>
  );
}