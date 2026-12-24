import { create } from 'zustand';
import { AGENT_PROFILES, type AgentId } from '../config/agents';
import {
  MOCK_SCENARIOS,
  matchScenarioForPrompt,
  type BubbleTone,
  type MockScenario,
} from '../agents/mockScenarios';
import { useOfficeStore } from './useOfficeStore';

export type TaskStatus = 'idle' | 'running' | 'completed';

export interface SpeechBubbleState {
  text: string;
  tone: BubbleTone;
}

export interface TaskLogEntry {
  id: string;
  agentId: AgentId;
  stepLabel: string;
  text: string;
  timeText: string;
}

interface TaskStore {
  mode: 'demo';
  status: TaskStatus;
  activeScenarioId: string | null;
  currentPrompt: string;
  activeAgentId: AgentId | null;
  currentStepIndex: number;
  totalSteps: number;
  bubbles: Partial<Record<AgentId, SpeechBubbleState>>;
  logs: TaskLogEntry[];
  resultTitle: string;
  resultMarkdown: string;
  isResultOpen: boolean;
  hasUnreadResult: boolean;
  selectedAgentId: AgentId | null;

  selectAgent: (id: AgentId | null) => void;
  setResultOpen: (open: boolean) => void;
  runScenarioById: (scenarioId: string) => void;
  submitPrompt: (prompt: string) => void;
  stopTask: () => void;
  clearResult: () => void;
}

let activeTimers: number[] = [];

function clearAllTimers() {
  activeTimers.forEach((timerId) => window.clearTimeout(timerId));
  activeTimers = [];
}

function formatNowShort(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
}

export const useTaskStore = create<TaskStore>((set, get) => {
  const executeScenario = (scenario: MockScenario, promptText: string) => {
    clearAllTimers();
    const office = useOfficeStore.getState();
    office.releaseAllToAuto();

    set({
      status: 'running',
      activeScenarioId: scenario.id,
      currentPrompt: promptText,
      activeAgentId: null,
      currentStepIndex: 0,
      totalSteps: scenario.steps.length,
      bubbles: {},
      logs: [],
      resultTitle: scenario.title,
      resultMarkdown: '',
      hasUnreadResult: false,
    });

    let accumulatedMs = 0;

    scenario.steps.forEach((step, idx) => {
      accumulatedMs += step.delayMs;

      const timerId = window.setTimeout(() => {
        const officeState = useOfficeStore.getState();
        const prevActive = get().activeAgentId;

        if (prevActive && prevActive !== step.agentId) {
          officeState.setAgentBusy(prevActive, false);
        }

        // Gọi bé gấu đang nhận việc quay về bàn làm việc gõ phím
        const profile = AGENT_PROFILES[step.agentId];
        officeState.setAgentBusy(step.agentId, true);
        officeState.sendAgentTo(
          step.agentId,
          'working',
          profile.deskSeat,
          profile.deskFacingY,
          120
        );

        const newLog: TaskLogEntry = {
          id: `${scenario.id}-${idx}-${Date.now()}`,
          agentId: step.agentId,
          stepLabel: step.stepLabel,
          text: step.logText,
          timeText: formatNowShort(),
        };

        set((state) => ({
          activeAgentId: step.agentId,
          currentStepIndex: idx + 1,
          bubbles: {
            ...state.bubbles,
            [step.agentId]: {
              text: step.bubbleText,
              tone: step.bubbleTone,
            },
          },
          logs: [...state.logs, newLog],
        }));

        // Khi chạy đến bước cuối cùng -> xuất kết quả Markdown
        if (idx === scenario.steps.length - 1) {
          const personalizedHeader =
            promptText.trim() !== scenario.prompt.trim()
              ? `> **Yêu cầu của bạn (Demo Mode):** ${promptText.trim()}\n\n`
              : '';

          set({
            status: 'completed',
            resultTitle: scenario.title,
            resultMarkdown: `${personalizedHeader}${scenario.outputMarkdown}`,
            hasUnreadResult: !get().isResultOpen,
          });

          // Sau 8 giây: trả toàn bộ bé gấu về Auto Life và ẩn dần bong bóng thoại
          const cleanupTimer = window.setTimeout(() => {
            useOfficeStore.getState().releaseAllToAuto();
            set({ activeAgentId: null, bubbles: {} });
          }, 8000);
          activeTimers.push(cleanupTimer);
        }
      }, accumulatedMs);

      activeTimers.push(timerId);
    });
  };

  return {
    mode: 'demo',
    status: 'idle',
    activeScenarioId: null,
    currentPrompt: '',
    activeAgentId: null,
    currentStepIndex: 0,
    totalSteps: 0,
    bubbles: {},
    logs: [],
    resultTitle: '',
    resultMarkdown: '',
    isResultOpen: false,
    hasUnreadResult: false,
    selectedAgentId: null,

    selectAgent: (id) => set({ selectedAgentId: id }),

    setResultOpen: (open) =>
      set((state) => ({
        isResultOpen: open,
        hasUnreadResult: open ? false : state.hasUnreadResult,
      })),

    runScenarioById: (scenarioId) => {
      const scenario =
        MOCK_SCENARIOS.find((s) => s.id === scenarioId) ?? MOCK_SCENARIOS[0];
      executeScenario(scenario, scenario.prompt);
    },

    submitPrompt: (prompt) => {
      const trimmed = prompt.trim();
      if (!trimmed) return;
      const scenario = matchScenarioForPrompt(trimmed);
      executeScenario(scenario, trimmed);
    },

    stopTask: () => {
      clearAllTimers();
      useOfficeStore.getState().releaseAllToAuto();
      set({
        status: 'idle',
        activeAgentId: null,
        currentStepIndex: 0,
        totalSteps: 0,
        bubbles: {},
      });
    },

    clearResult: () => {
      clearAllTimers();
      useOfficeStore.getState().releaseAllToAuto();
      set({
        status: 'idle',
        activeScenarioId: null,
        currentPrompt: '',
        activeAgentId: null,
        currentStepIndex: 0,
        totalSteps: 0,
        bubbles: {},
        logs: [],
        resultTitle: '',
        resultMarkdown: '',
        hasUnreadResult: false,
      });
    },
  };
});