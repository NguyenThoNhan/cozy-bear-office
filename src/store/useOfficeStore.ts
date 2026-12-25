import { create } from 'zustand';
import {
  AGENT_LIST,
  AGENT_PROFILES,
  type AgentActivity,
  type AgentId,
} from '../config/agents';
import { findPath } from '../simulation/pathfinding';
import {
  decideNextActivity,
  getRealMinutesOfDay,
  getShiftInfo,
  type ShiftPhase,
} from '../simulation/scheduleEngine';

export type SimulationSpeed = 1 | 30 | 120;
export type ClockMode = 'realtime' | 'simulation';

export interface AgentRuntimeState {
  id: AgentId;
  activity: AgentActivity;
  targetActivity: Exclude<AgentActivity, 'walking'>;
  position: [number, number];
  targetFacingY: number;
  path: [number, number][];
  nextDecisionAtSec: number;
  isBusy: boolean;
}

// Lưu tọa độ thực tế mỗi frame ngoài React state để tránh re-render và chống teleport
export const liveAgentPositions: Record<AgentId, [number, number]> = {
  boss: [...AGENT_PROFILES.boss.deskSeat],
  seo: [...AGENT_PROFILES.seo.deskSeat],
  content: [...AGENT_PROFILES.content.deskSeat],
  it: [...AGENT_PROFILES.it.deskSeat],
  reception: [...AGENT_PROFILES.reception.deskSeat],
};

function getInitialDestinationForShift(
  id: AgentId,
  minutes: number
): {
  activity: Exclude<AgentActivity, 'walking'>;
  pos: [number, number];
  facingY: number;
} {
  const profile = AGENT_PROFILES[id];
  const shift = getShiftInfo(minutes);
  if (shift.phase === 'sleeping' || shift.phase === 'lunch_nap') {
    return {
      activity: 'sleeping',
      pos: [...profile.sleepSpot],
      facingY: profile.sleepFacingY,
    };
  }
  if (shift.phase === 'overtime') {
    return {
      activity: 'overtime',
      pos: [...profile.deskSeat],
      facingY: profile.deskFacingY,
    };
  }
  return {
    activity: 'working',
    pos: [...profile.deskSeat],
    facingY: profile.deskFacingY,
  };
}

function createInitialAgents(minutes: number): Record<AgentId, AgentRuntimeState> {
  const record = {} as Record<AgentId, AgentRuntimeState>;
  AGENT_LIST.forEach((profile, index) => {
    const start = getInitialDestinationForShift(profile.id, minutes);
    liveAgentPositions[profile.id] = [...start.pos];
    record[profile.id] = {
      id: profile.id,
      activity: start.activity,
      targetActivity: start.activity,
      position: [...start.pos],
      targetFacingY: start.facingY,
      path: [],
      nextDecisionAtSec: 12 + index * 7,
      isBusy: false,
    };
  });
  return record;
}

function buildShiftTransitionAgents(
  currentAgents: Record<AgentId, AgentRuntimeState>,
  minutes: number,
  elapsedSec: number,
  options: { overtimeForced: boolean; sleepForced: boolean },
  forceAllNonBusy = true
): Record<AgentId, AgentRuntimeState> {
  const updated = { ...currentAgents };
  (Object.keys(updated) as AgentId[]).forEach((id, idx) => {
    const agent = updated[id];
    if (agent.isBusy && !forceAllNonBusy) return;
    if (agent.isBusy) return;

    const decision = decideNextActivity(id, minutes, options);
    const startPos = liveAgentPositions[id];
    const dist = Math.hypot(
      decision.destination[0] - startPos[0],
      decision.destination[1] - startPos[1]
    );
    const path = dist < 0.25 ? [] : findPath(startPos, decision.destination);

    updated[id] = {
      ...agent,
      activity: path.length > 0 ? 'walking' : decision.targetActivity,
      targetActivity: decision.targetActivity,
      targetFacingY: decision.facingY,
      path,
      nextDecisionAtSec: elapsedSec + decision.durationSeconds + idx * 3,
    };
  });
  return updated;
}

interface OfficeStore {
  clockMode: ClockMode;
  virtualMinutes: number;
  elapsedSeconds: number;
  isPaused: boolean;
  speed: SimulationSpeed;
  autoLifeEnabled: boolean;
  overtimeForced: boolean;
  sleepForced: boolean;
  lastShiftPhase: ShiftPhase;
  agents: Record<AgentId, AgentRuntimeState>;

  setClockMode: (mode: ClockMode) => void;
  setSimulatedMinutes: (minutes: number) => void;
  togglePause: () => void;
  setSpeed: (speed: SimulationSpeed) => void;
  toggleAutoLife: () => void;
  toggleOvertimeForced: () => void;
  toggleSleepForced: () => void;
  resumeScheduleNow: () => void;
  advanceClock: (deltaSeconds: number) => void;
  completeWalk: (id: AgentId, finalPos: [number, number]) => void;
  sendAgentTo: (
    id: AgentId,
    targetActivity: Exclude<AgentActivity, 'walking'>,
    destination: [number, number],
    facingY: number,
    holdSeconds?: number
  ) => void;
  setAgentBusy: (id: AgentId, isBusy: boolean) => void;
  releaseAgentToAuto: (id: AgentId) => void;
  releaseAllToAuto: () => void;
}

const INITIAL_MINUTES = getRealMinutesOfDay(new Date());
const INITIAL_SHIFT = getShiftInfo(INITIAL_MINUTES);

export const useOfficeStore = create<OfficeStore>((set, get) => ({
  clockMode: 'realtime',
  virtualMinutes: INITIAL_MINUTES,
  elapsedSeconds: 0,
  isPaused: false,
  speed: 1,
  autoLifeEnabled: true,
  overtimeForced: false,
  sleepForced: false,
  lastShiftPhase: INITIAL_SHIFT.phase,
  agents: createInitialAgents(INITIAL_MINUTES),

  setClockMode: (mode) => {
    const state = get();
    const nextMinutes =
      mode === 'realtime' ? getRealMinutesOfDay(new Date()) : state.virtualMinutes;
    const nextShift = getShiftInfo(nextMinutes, {
      overtimeForced: state.overtimeForced,
      sleepForced: state.sleepForced,
    });

    set({
      clockMode: mode,
      virtualMinutes: nextMinutes,
      isPaused: false,
      lastShiftPhase: nextShift.phase,
      agents: buildShiftTransitionAgents(
        state.agents,
        nextMinutes,
        state.elapsedSeconds,
        {
          overtimeForced: state.overtimeForced,
          sleepForced: state.sleepForced,
        }
      ),
    });
  },

  setSimulatedMinutes: (minutes) => {
    const state = get();
    const safeMinutes = ((minutes % 1440) + 1440) % 1440;
    const nextShift = getShiftInfo(safeMinutes, {
      overtimeForced: false,
      sleepForced: false,
    });
    set({
      clockMode: 'simulation',
      virtualMinutes: safeMinutes,
      overtimeForced: false,
      sleepForced: false,
      lastShiftPhase: nextShift.phase,
      agents: buildShiftTransitionAgents(
        state.agents,
        safeMinutes,
        state.elapsedSeconds,
        { overtimeForced: false, sleepForced: false }
      ),
    });
  },

  togglePause: () => set((s) => ({ isPaused: !s.isPaused })),

  setSpeed: (speed) => set({ speed }),

  toggleAutoLife: () => set((s) => ({ autoLifeEnabled: !s.autoLifeEnabled })),

  toggleOvertimeForced: () => {
    const state = get();
    const nextOT = !state.overtimeForced;
    const nextSleep = nextOT ? false : state.sleepForced;
    const nextShift = getShiftInfo(state.virtualMinutes, {
      overtimeForced: nextOT,
      sleepForced: nextSleep,
    });
    set({
      overtimeForced: nextOT,
      sleepForced: nextSleep,
      lastShiftPhase: nextShift.phase,
      agents: buildShiftTransitionAgents(
        state.agents,
        state.virtualMinutes,
        state.elapsedSeconds,
        { overtimeForced: nextOT, sleepForced: nextSleep }
      ),
    });
  },

  toggleSleepForced: () => {
    const state = get();
    const nextSleep = !state.sleepForced;
    const nextOT = nextSleep ? false : state.overtimeForced;
    const nextShift = getShiftInfo(state.virtualMinutes, {
      overtimeForced: nextOT,
      sleepForced: nextSleep,
    });
    set({
      sleepForced: nextSleep,
      overtimeForced: nextOT,
      lastShiftPhase: nextShift.phase,
      agents: buildShiftTransitionAgents(
        state.agents,
        state.virtualMinutes,
        state.elapsedSeconds,
        { overtimeForced: nextOT, sleepForced: nextSleep }
      ),
    });
  },

  resumeScheduleNow: () => {
    const state = get();
    const nextMinutes =
      state.clockMode === 'realtime'
        ? getRealMinutesOfDay(new Date())
        : state.virtualMinutes;
    const nextShift = getShiftInfo(nextMinutes);
    set({
      virtualMinutes: nextMinutes,
      overtimeForced: false,
      sleepForced: false,
      lastShiftPhase: nextShift.phase,
      agents: buildShiftTransitionAgents(
        state.agents,
        nextMinutes,
        state.elapsedSeconds,
        { overtimeForced: false, sleepForced: false }
      ),
    });
  },

  advanceClock: (deltaSeconds: number) => {
    const state = get();
    const nextElapsed = state.elapsedSeconds + deltaSeconds;

    let nextMinutes = state.virtualMinutes;
    if (state.clockMode === 'realtime') {
      nextMinutes = getRealMinutesOfDay(new Date());
    } else if (!state.isPaused) {
      nextMinutes = (state.virtualMinutes + (deltaSeconds * state.speed) / 60) % 1440;
    }

    const nextShift = getShiftInfo(nextMinutes, {
      overtimeForced: state.overtimeForced,
      sleepForced: state.sleepForced,
    });

    const shiftChanged = nextShift.phase !== state.lastShiftPhase;
    let updatedAgents = state.agents;
    let hasAgentChange = false;

    if (shiftChanged && state.autoLifeEnabled) {
      updatedAgents = buildShiftTransitionAgents(
        state.agents,
        nextMinutes,
        nextElapsed,
        {
          overtimeForced: state.overtimeForced,
          sleepForced: state.sleepForced,
        }
      );
      hasAgentChange = true;
    } else if (state.autoLifeEnabled && !state.isPaused) {
      const nextCopy = { ...state.agents };
      for (const id of Object.keys(nextCopy) as AgentId[]) {
        const agent = nextCopy[id];
        if (
          !agent.isBusy &&
          agent.activity !== 'walking' &&
          nextElapsed >= agent.nextDecisionAtSec
        ) {
          const decision = decideNextActivity(id, nextMinutes, {
            overtimeForced: state.overtimeForced,
            sleepForced: state.sleepForced,
          });
          const startPos = liveAgentPositions[id];
          const dist = Math.hypot(
            decision.destination[0] - startPos[0],
            decision.destination[1] - startPos[1]
          );
          const path = dist < 0.25 ? [] : findPath(startPos, decision.destination);

          nextCopy[id] = {
            ...agent,
            activity: path.length > 0 ? 'walking' : decision.targetActivity,
            targetActivity: decision.targetActivity,
            targetFacingY: decision.facingY,
            path,
            nextDecisionAtSec: nextElapsed + decision.durationSeconds,
          };
          hasAgentChange = true;
        }
      }
      if (hasAgentChange) {
        updatedAgents = nextCopy;
      }
    }

    set({
      elapsedSeconds: nextElapsed,
      virtualMinutes: nextMinutes,
      lastShiftPhase: nextShift.phase,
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

  sendAgentTo: (id, targetActivity, destination, facingY, holdSeconds = 45) => {
    const state = get();
    const agent = state.agents[id];
    const startPos = liveAgentPositions[id];
    const dist = Math.hypot(
      destination[0] - startPos[0],
      destination[1] - startPos[1]
    );

    if (dist < 0.22) {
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
            nextDecisionAtSec: state.elapsedSeconds + holdSeconds,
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
          nextDecisionAtSec: state.elapsedSeconds + holdSeconds,
        },
      },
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
            nextDecisionAtSec: isBusy
              ? state.elapsedSeconds + 99999
              : state.elapsedSeconds + 8 + Math.random() * 10,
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
            nextDecisionAtSec: state.elapsedSeconds,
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
          nextDecisionAtSec: state.elapsedSeconds + 1.5 + idx * 1.2,
        };
      });
      return { agents: updated };
    }),
}));
