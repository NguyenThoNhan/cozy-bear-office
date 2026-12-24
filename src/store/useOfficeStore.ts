import { create } from 'zustand';
import { AGENT_LIST, type AgentActivity, type AgentId } from '../config/agents';
import { findPath } from '../simulation/pathfinding';
import { decideNextActivity } from '../simulation/scheduleEngine';

export interface AgentRuntimeState {
  id: AgentId;
  activity: AgentActivity;
  targetActivity: Exclude<AgentActivity, 'walking'>;
  position: [number, number];
  targetFacingY: number;
  path: [number, number][];
  nextDecisionAt: number; // Mốc phút ảo sẽ đổi hành động
}

interface OfficeStore {
  virtualMinutes: number; // Bắt đầu từ 09:00 (540 phút)
  isPaused: boolean;
  agents: Record<AgentId, AgentRuntimeState>;
  togglePause: () => void;
  advanceClock: (deltaSeconds: number) => void;
  completeWalk: (id: AgentId, finalPos: [number, number]) => void;
}

const INITIAL_MINUTES = 9 * 60; // 09:00 AM

function createInitialAgents(): Record<AgentId, AgentRuntimeState> {
  const record = {} as Record<AgentId, AgentRuntimeState>;
  AGENT_LIST.forEach((profile, index) => {
    record[profile.id] = {
      id: profile.id,
      activity: 'working',
      targetActivity: 'working',
      position: [...profile.deskSeat],
      targetFacingY: profile.deskFacingY,
      path: [],
      // Stagger thời điểm đổi hành động để 4 bé không đi cùng 1 giây
      nextDecisionAt: INITIAL_MINUTES + 12 + index * 10,
    };
  });
  return record;
}

export const useOfficeStore = create<OfficeStore>((set, get) => ({
  virtualMinutes: INITIAL_MINUTES,
  isPaused: false,
  agents: createInitialAgents(),

  togglePause: () => set((s) => ({ isPaused: !s.isPaused })),

  advanceClock: (deltaSeconds: number) => {
    const state = get();
    if (state.isPaused) return;

    // 1 giây thực = 3 phút ảo (nhanh vừa đủ để thấy sinh hoạt sống động)
    const nextMinutes = state.virtualMinutes + deltaSeconds * 3;
    const updatedAgents = { ...state.agents };
    let hasAgentChange = false;

    const isSofaOccupied = Object.values(updatedAgents).some(
      (a) => a.activity === 'sleeping' || a.targetActivity === 'sleeping'
    );

    for (const id of Object.keys(updatedAgents) as AgentId[]) {
      const agent = updatedAgents[id];
      if (agent.activity !== 'walking' && nextMinutes >= agent.nextDecisionAt) {
        const decision = decideNextActivity(id, nextMinutes, isSofaOccupied);
        const path = findPath(agent.position, decision.destination);

        updatedAgents[id] = {
          ...agent,
          activity: path.length > 0 ? 'walking' : decision.targetActivity,
          targetActivity: decision.targetActivity,
          targetFacingY: decision.facingY,
          path,
          nextDecisionAt: nextMinutes + decision.durationMinutes,
        };
        hasAgentChange = true;
      }
    }

    set({
      virtualMinutes: nextMinutes,
      ...(hasAgentChange ? { agents: updatedAgents } : {}),
    });
  },

  completeWalk: (id, finalPos) =>
    set((state) => {
      const agent = state.agents[id];
      return {
        agents: {
          ...state.agents,
          [id]: {
            ...agent,
            position: finalPos,
            activity: agent.targetActivity,
            path: [],
          },
        },
      };
    }),
}));