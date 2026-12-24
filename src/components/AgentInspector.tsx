import { Coffee, Laptop, Moon, RotateCcw, X } from 'lucide-react';
import { AGENT_PROFILES, SHARED_SPOTS } from '../config/agents';
import { useOfficeStore } from '../store/useOfficeStore';
import { useTaskStore } from '../store/useTaskStore';

const ACTIVITY_LABELS: Record<string, string> = {
  working: 'Đang làm việc ở bàn 💻',
  walking: 'Đang di chuyển 🐾',
  coffee: 'Đang pha cà phê ☕',
  sleeping: 'Đang ngủ sofa 💤',
};

export function AgentInspector() {
  const selectedAgentId = useTaskStore((s) => s.selectedAgentId);
  const selectAgent = useTaskStore((s) => s.selectAgent);
  const bubble = useTaskStore((s) =>
    selectedAgentId ? s.bubbles[selectedAgentId] : undefined
  );
  const activeAgentId = useTaskStore((s) => s.activeAgentId);

  const agent = useOfficeStore((s) =>
    selectedAgentId ? s.agents[selectedAgentId] : undefined
  );
  const sendAgentTo = useOfficeStore((s) => s.sendAgentTo);
  const setAgentBusy = useOfficeStore((s) => s.setAgentBusy);
  const releaseAgentToAuto = useOfficeStore((s) => s.releaseAgentToAuto);

  if (!selectedAgentId || !agent) return null;

  const profile = AGENT_PROFILES[selectedAgentId];
  const isBusyWithTask = activeAgentId === selectedAgentId;

  const handleGoDesk = () => {
    setAgentBusy(selectedAgentId, true);
    sendAgentTo(
      selectedAgentId,
      'working',
      profile.deskSeat,
      profile.deskFacingY,
      120
    );
  };

  const handleGoCoffee = () => {
    setAgentBusy(selectedAgentId, true);
    sendAgentTo(
      selectedAgentId,
      'coffee',
      SHARED_SPOTS.coffeeQueue,
      Math.PI,
      90
    );
  };

  const handleGoSofa = () => {
    setAgentBusy(selectedAgentId, true);
    sendAgentTo(
      selectedAgentId,
      'sleeping',
      SHARED_SPOTS.sofaNap,
      -Math.PI / 4,
      90
    );
  };

  return (
    <aside className="fixed top-20 left-4 z-40 w-72 rounded-3xl bg-white/90 p-4 shadow-md backdrop-blur-md border border-[#FFD6E0] animate-bubble-pop">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-white shadow-sm text-lg"
            style={{ backgroundColor: profile.shirtColor }}
          >
            🐻
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#5D4037]">{profile.name}</h2>
            <p className="text-[11px] font-medium text-[#8D6E63]">
              {profile.role}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => selectAgent(null)}
          className="rounded-xl p-1 text-[#8D6E63] hover:bg-[#FFF0F3] hover:text-[#5D4037] transition-colors cursor-pointer"
          aria-label="Đóng thẻ nhân vật"
        >
          <X size={16} />
        </button>
      </div>

      <div className="mt-3 space-y-2 rounded-2xl bg-[#FFF8F0] p-3 text-xs border border-[#F3E5D8]">
        <div className="flex items-center justify-between">
          <span className="text-[#8D6E63]">Trạng thái</span>
          <span className="font-bold text-[#5D4037]">
            {ACTIVITY_LABELS[agent.activity] ?? agent.activity}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#8D6E63]">Chế độ</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
              isBusyWithTask
                ? 'bg-[#C7F0DB] text-[#355B48]'
                : agent.isBusy
                  ? 'bg-[#FFF0B8] text-[#6D5223]'
                  : 'bg-[#FFE9EF] text-[#B36078]'
            }`}
          >
            {isBusyWithTask
              ? 'Đang xử lý Demo'
              : agent.isBusy
                ? 'Điều khiển tay'
                : 'Auto Life'}
          </span>
        </div>
        {bubble && (
          <div className="rounded-xl bg-white px-2.5 py-1.5 text-[11px] text-[#5D4037] border border-[#FFD6E0]">
            “{bubble.text}”
          </div>
        )}
      </div>

      <p className="mt-3 mb-1.5 text-[11px] font-bold text-[#8D6E63]">
        Điều khiển hành động nhanh
      </p>
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={handleGoDesk}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-[#FFF8F0] hover:bg-[#FFD6E0] px-2.5 py-2 text-[11px] font-bold text-[#5D4037] border border-[#F3E5D8] transition-colors cursor-pointer"
        >
          <Laptop size={13} />
          Về bàn
        </button>
        <button
          type="button"
          onClick={handleGoCoffee}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-[#FFF8F0] hover:bg-[#C7F0DB] px-2.5 py-2 text-[11px] font-bold text-[#5D4037] border border-[#F3E5D8] transition-colors cursor-pointer"
        >
          <Coffee size={13} />
          Pha cà phê
        </button>
        <button
          type="button"
          onClick={handleGoSofa}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-[#FFF8F0] hover:bg-[#E2D9F3] px-2.5 py-2 text-[11px] font-bold text-[#5D4037] border border-[#F3E5D8] transition-colors cursor-pointer"
        >
          <Moon size={13} />
          Ngủ sofa
        </button>
        <button
          type="button"
          onClick={() => releaseAgentToAuto(selectedAgentId)}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-[#F5EFEA] hover:bg-[#EBDED3] px-2.5 py-2 text-[11px] font-bold text-[#5D4037] border border-[#E5D5C7] transition-colors cursor-pointer"
        >
          <RotateCcw size={13} />
          Auto Life
        </button>
      </div>
    </aside>
  );
}