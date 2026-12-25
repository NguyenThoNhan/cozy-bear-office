import { create } from 'zustand';
import {
  AGENT_LIST,
  AGENT_PROFILES,
  type AgentActivity,
  type AgentId,
} from '../config/agents';
import { findPath } from '../simulation/pathfinding';
import { decideNextActivity } from '../simulation/scheduleEngine';

export type SimulationSpeed = 0.5 | 1 | 2;
export type EmployeeId = Exclude<AgentId, 'boss'>;

export interface AgentRuntimeState {
  id: AgentId;
  activity: AgentActivity;
  targetActivity: Exclude<AgentActivity, 'walking'>;
  position: [number, number];
  targetFacingY: number;
  path: [number, number][];
  nextDecisionAt: number;
  isBusy: boolean;
}

// Lưu tọa độ thời gian thực ngoài React state để chống giật/teleport
export const liveAgentPositions: Record<AgentId, [number, number]> = {
  boss: [...AGENT_PROFILES.boss.deskSeat],
  seo: [...AGENT_PROFILES.seo.deskSeat],
  content: [...AGENT_PROFILES.content.deskSeat],
  it: [...AGENT_PROFILES.it.deskSeat],
};

export function getTimePeriodInfo(totalMinutes: number): {
  label: string;
  emoji: string;
} {
  const hour = Math.floor((totalMinutes % 1440) / 60);
  if (hour >= 5 && hour < 11) return { label: 'Buổi sáng', emoji: '🌤️' };
  if (hour >= 11 && hour < 14) return { label: 'Buổi trưa', emoji: '☀️' };
  if (hour >= 14 && hour < 18) return { label: 'Buổi chiều', emoji: '🍵' };
  return { label: 'Buổi tối', emoji: '🌙' };
}

interface OfficeStore {
  virtualMinutes: number;
  isPaused: boolean;
  speed: SimulationSpeed;
  autoLifeEnabled: boolean;
  agents: Record<AgentId, AgentRuntimeState>;
  togglePause: () => void;
  setSpeed: (speed: SimulationSpeed) => void;
  toggleAutoLife: () => void;
  advanceClock: (deltaSeconds: number) => void;
  completeWalk: (id: AgentId, finalPos: [number, number]) => void;
  sendAgentTo: (
    id: AgentId,
    targetActivity: Exclude<AgentActivity, 'walking'>,
    destination: [number, number],
    facingY: number,
    holdMinutes?: number
  ) => void;
  bossVisitDesk: (targetId: EmployeeId, holdMinutes?: number) => void;
  summonAllTeamMeeting: (holdMinutes?: number) => void;
  sendEmployeesToDesks: (holdMinutes?: number) => void;
  setAgentBusy: (id: AgentId, isBusy: boolean) => void;
  releaseAgentToAuto: (id: AgentId) => void;
  releaseAllToAuto: () => void;
}

const INITIAL_MINUTES = 9 * 60 + 20;

function createInitialAgents(): Record<AgentId, AgentRuntimeState> {
  const record = {} as Record<AgentId, AgentRuntimeState>;
  AGENT_LIST.forEach((profile, index) => {
    liveAgentPositions[profile.id] = [...profile.deskSeat];
    record[profile.id] = {
      id: profile.id,
      activity: 'working',
      targetActivity: 'working',
      position: [...profile.deskSeat],
      targetFacingY: profile.deskFacingY,
      path: [],
      nextDecisionAt: INITIAL_MINUTES + 12 + index * 10,
      isBusy: false,
    };
  });
  return record;
}

export const useOfficeStore = create<OfficeStore>((set, get) => ({
  virtualMinutes: INITIAL_MINUTES,
  isPaused: false,
  speed: 1,
  autoLifeEnabled: true,
  agents: createInitialAgents(),

  togglePause: () => set((s) => ({ isPaused: !s.isPaused })),

  setSpeed: (speed) => set({ speed }),

  toggleAutoLife: () =>
    set((s) => ({ autoLifeEnabled: !s.autoLifeEnabled })),

  advanceClock: (deltaSeconds: number) => {
    const state = get();
    if (state.isPaused) return;

    const nextMinutes = state.virtualMinutes + deltaSeconds * 3 * state.speed;
    let hasAgentChange = false;
    const updatedAgents = { ...state.agents };

    if (state.autoLifeEnabled) {
      const isSofaOccupied = Object.values(updatedAgents).some(
        (a) => a.activity === 'sleeping' || a.targetActivity === 'sleeping'
      );

      for (const id of Object.keys(updatedAgents) as AgentId[]) {
        const agent = updatedAgents[id];
        if (
          !agent.isBusy &&
          agent.activity !== 'walking' &&
          nextMinutes >= agent.nextDecisionAt
        ) {
          const decision = decideNextActivity(id, nextMinutes, isSofaOccupied);
          const startPos = liveAgentPositions[id];
          const path = findPath(startPos, decision.destination);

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
    }

    set({
      virtualMinutes: nextMinutes,
      ...(hasAgentChange ? { agents: updatedAgents } : {}),
    });
  },

  completeWalk: (id, finalPos) => {
    liveAgentPositions[id] = [...finalPos];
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
    });
  },

  sendAgentTo: (id, targetActivity, destination, facingY, holdMinutes = 60) => {
    const state = get();
    const agent = state.agents[id];
    const startPos = liveAgentPositions[id];
    const dist = Math.hypot(
      destination[0] - startPos[0],
      destination[1] - startPos[1]
    );

    if (dist < 0.2) {
      liveAgentPositions[id] = [...destination];
      set({
        agents: {
          ...state.agents,
          [id]: {
            ...agent,
            position: [...destination],
            activity: targetActivity,
            targetActivity,
            targetFacingY: facingY,
            path: [],
            nextDecisionAt: state.virtualMinutes + holdMinutes,
          },
        },
      });
      return;
    }

    const path = findPath(startPos, destination);
    set({
      agents: {
        ...state.agents,
        [id]: {
          ...agent,
          activity: 'walking',
          targetActivity,
          targetFacingY: facingY,
          path,
          nextDecisionAt: state.virtualMinutes + holdMinutes,
        },
      },
    });
  },

  // Boss đi bộ tới tận bàn của nhân viên được chọn để giao việc
  bossVisitDesk: (targetId, holdMinutes = 120) => {
    const targetProfile = AGENT_PROFILES[targetId];
    const { setAgentBusy, sendAgentTo } = get();

    setAgentBusy('boss', true);
    setAgentBusy(targetId, true);

    sendAgentTo(
      targetId,
      'working',
      targetProfile.deskSeat,
      targetProfile.deskFacingY,
      holdMinutes
    );
    sendAgentTo(
      'boss',
      'briefing',
      targetProfile.bossVisitSpot,
      targetProfile.bossVisitFacingY,
      holdMinutes
    );
  },

  // Boss triệu tập toàn bộ 4 bé tập trung họp quanh bàn tròn bánh donut
  summonAllTeamMeeting: (holdMinutes = 120) => {
    const { setAgentBusy, sendAgentTo } = get();
    AGENT_LIST.forEach((profile) => {
      setAgentBusy(profile.id, true);
      sendAgentTo(
        profile.id,
        'briefing',
        profile.meetingSpot,
        profile.meetingFacingY,
        holdMinutes
      );
    });
  },

  // Gọi SEO, Content, IT quay về bàn làm việc sau khi họp xong
  sendEmployeesToDesks: (holdMinutes = 120) => {
    const { setAgentBusy, sendAgentTo } = get();
    (['seo', 'content', 'it'] as EmployeeId[]).forEach((id) => {
      const profile = AGENT_PROFILES[id];
      setAgentBusy(id, true);
      sendAgentTo(
        id,
        'working',
        profile.deskSeat,
        profile.deskFacingY,
        holdMinutes
      );
    });
  },

  setAgentBusy: (id, isBusy) =>
    set((state) => {
      const agent = state.agents[id];
      return {
        agents: {
          ...state.agents,
          [id]: {
            ...agent,
            isBusy,
            nextDecisionAt: isBusy
              ? state.virtualMinutes + 9999
              : state.virtualMinutes + 10 + Math.random() * 12,
          },
        },
      };
    }),

  releaseAgentToAuto: (id) =>
    set((state) => {
      const agent = state.agents[id];
      return {
        agents: {
          ...state.agents,
          [id]: {
            ...agent,
            isBusy: false,
            nextDecisionAt: state.virtualMinutes,
          },
        },
      };
    }),

  releaseAllToAuto: () =>
    set((state) => {
      const updated = { ...state.agents };
      (Object.keys(updated) as AgentId[]).forEach((id, idx) => {
        updated[id] = {
          ...updated[id],
          isBusy: false,
          nextDecisionAt: state.virtualMinutes + 8 + idx * 7,
        };
      });
      return { agents: updated };
    }),
}));