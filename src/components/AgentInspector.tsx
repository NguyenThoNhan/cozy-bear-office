import {
  Coffee,
  Flame,
  Flower2,
  Laptop,
  MessageCircleHeart,
  Moon,
  RotateCcw,
  X,
} from 'lucide-react';
import { AGENT_PROFILES } from '../config/agents';
import { useOfficeStore } from '../store/useOfficeStore';
import { useTaskStore } from '../store/useTaskStore';
import { BearAvatar } from './BearAvatar';

const ACTIVITY_LABELS: Record<string, string> = {
  working: 'Đang làm việc 💻',
  overtime: 'Đang tăng ca OT 🔥',
  walking: 'Đang di chuyển 🐾',
  coffee: 'Đang pha cà phê ☕',
  sleeping: 'Đang ngủ 💤',
  briefing: 'Đang họp nhanh 📢',
  garden: 'Đang dạo vườn 🌸',
};

export function AgentInspector() {
  const selectedAgentId = useTaskStore((s) => s.selectedAgentId);
  const selectAgent = useTaskStore((s) => s.selectAgent);
  const setFocusedAgent = useTaskStore((s) => s.setFocusedAgent);
  const setResultOpen = useTaskStore((s) => s.setResultOpen);
  const mode = useTaskStore((s) => s.mode);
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

  const handleOvertime = () => {
    setAgentBusy(selectedAgentId, true);
    sendAgentTo(
      selectedAgentId,
      'overtime',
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
      profile.coffeeSpot,
      profile.coffeeFacingY,
      90
    );
  };

  const handleGoSleep = () => {
    setAgentBusy(selectedAgentId, true);
    sendAgentTo(
      selectedAgentId,
      'sleeping',
      profile.sleepSpot,
      profile.sleepFacingY,
      180
    );
  };

  const handleGoGarden = () => {
    setAgentBusy(selectedAgentId, true);
    sendAgentTo(
      selectedAgentId,
      'garden',
      profile.gardenSpot,
      profile.gardenFacingY,
      90
    );
  };

  const handleAskDirectly = () => {
    setFocusedAgent(selectedAgentId);
    setResultOpen(true);
    selectAgent(null);
  };

  return (
    <aside className="cozy-glass cozy-card-shadow fixed top-20 left-3.5 z-40 w-[285px] rounded-[26px] p-4 border-2 border-[#FFD6E0] animate-bubble-pop">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <BearAvatar agentId={selectedAgentId} size={46} />
          <div>
            <h2 className="text-sm font-bold text-[#5A3D33]">{profile.name}</h2>
            <span
              className="mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold text-[#5A3D33]"
              style={{ backgroundColor: profile.shirtColor }}
            >
              {profile.role}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => selectAgent(null)}
          className="cozy-btn rounded-xl p-1 text-[#8E6E62] hover:bg-[#FFE9EF] hover:text-[#5A3D33] cursor-pointer"
          aria-label="Đóng thẻ nhân vật"
        >
          <X size={16} />
        </button>
      </div>

      <div className="mt-3 space-y-2 rounded-2xl bg-[#FFF8F1] p-3 text-xs border border-[#F3E2D4]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#8E6E62] font-medium">Trạng thái</span>
          <span className="font-bold text-[#5A3D33]">
            {ACTIVITY_LABELS[agent.activity] ?? agent.activity}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#8E6E62] font-medium">Chế độ</span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
              isBusyWithTask
                ? 'bg-[#C7F0DB] text-[#295942]'
                : agent.isBusy
                  ? 'bg-[#FFF0B8] text-[#6E5019]'
                  : 'bg-[#FFE9EF] text-[#B85C79]'
            }`}
          >
            {isBusyWithTask
              ? mode === 'ai'
                ? 'Đang xử lý AI'
                : 'Đang xử lý'
              : agent.isBusy
                ? 'Điều khiển tay'
                : 'Theo lịch thực'}
          </span>
        </div>
        {bubble && (
          <div className="rounded-xl bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#5A3D33] border border-[#FFD6E0]">
            “{bubble.text}”
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={handleAskDirectly}
        className="cozy-btn mt-3 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[#FFD6E0] hover:bg-[#F7B7C8] px-3 py-2 text-xs font-bold text-[#5A3D33] cursor-pointer shadow-2xs"
      >
        <MessageCircleHeart size={14} />
        Hỏi riêng {profile.name}
      </button>

      <p className="mt-3 mb-1.5 text-[11px] font-bold text-[#8E6E62]">
        Điều khiển nhanh
      </p>
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={handleGoDesk}
          className="cozy-btn flex items-center justify-center gap-1.5 rounded-xl bg-[#FFF8F1] hover:bg-[#FFD6E0] px-2.5 py-2 text-[11px] font-bold text-[#5A3D33] border border-[#F3E2D4] cursor-pointer"
        >
          <Laptop size={13} />
          Làm việc
        </button>
        <button
          type="button"
          onClick={handleOvertime}
          className="cozy-btn flex items-center justify-center gap-1.5 rounded-xl bg-[#FFF8F1] hover:bg-[#FFE4CC] px-2.5 py-2 text-[11px] font-bold text-[#7C3E12] border border-[#F3E2D4] cursor-pointer"
        >
          <Flame size={13} />
          Tăng ca OT
        </button>
        <button
          type="button"
          onClick={handleGoCoffee}
          className="cozy-btn flex items-center justify-center gap-1.5 rounded-xl bg-[#FFF8F1] hover:bg-[#C7F0DB] px-2.5 py-2 text-[11px] font-bold text-[#5A3D33] border border-[#F3E2D4] cursor-pointer"
        >
          <Coffee size={13} />
          Pha cà phê
        </button>
        <button
          type="button"
          onClick={handleGoSleep}
          className="cozy-btn flex items-center justify-center gap-1.5 rounded-xl bg-[#FFF8F1] hover:bg-[#E5DCF7] px-2.5 py-2 text-[11px] font-bold text-[#4E3B78] border border-[#F3E2D4] cursor-pointer"
        >
          <Moon size={13} />
          Đi ngủ
        </button>
        <button
          type="button"
          onClick={handleGoGarden}
          className="cozy-btn col-span-2 flex items-center justify-center gap-1.5 rounded-xl bg-[#FFF0F6] hover:bg-[#FFDDE9] px-2.5 py-1.5 text-[11px] font-bold text-[#8A3A56] border border-[#F5BDD0] cursor-pointer"
        >
          <Flower2 size={13} />
          Ra góc vườn hoa anh đào
        </button>
      </div>
      <button
        type="button"
        onClick={() => releaseAgentToAuto(selectedAgentId)}
        className="cozy-btn mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#F5ECE4] hover:bg-[#EBDED3] px-2.5 py-1.5 text-[11px] font-bold text-[#5A3D33] border border-[#E5D5C7] cursor-pointer"
      >
        <RotateCcw size={12} />
        Quay lại lịch thời gian thực
      </button>
    </aside>
  );
}
