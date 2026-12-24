import { create } from 'zustand';
import { AGENT_PROFILES, type AgentId } from '../config/agents';
import { MOCK_SCENARIOS, type BubbleTone } from '../agents/mockScenarios';
import { DEFAULT_GEMINI_MODEL } from '../agents/geminiClient';
import {
  runOfficeOrchestration,
  type AppMode,
  type OrchestratedWorkflow,
} from '../agents/orchestrator';
import { useOfficeStore } from './useOfficeStore';

export type TaskStatus = 'idle' | 'running' | 'completed' | 'error';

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

interface PersistedAISettings {
  apiKey: string;
  model: string;
  mode: AppMode;
}

const STORAGE_KEY = 'cozy_bear_office_ai_settings_v1';

function loadSavedSettings(): PersistedAISettings {
  const envKey = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim() ?? '';

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedAISettings>;
      const apiKey = typeof parsed.apiKey === 'string' ? parsed.apiKey.trim() : envKey;
      const model =
        typeof parsed.model === 'string' && parsed.model.trim()
          ? parsed.model.trim()
          : DEFAULT_GEMINI_MODEL;
      const mode: AppMode =
        parsed.mode === 'ai' && apiKey ? 'ai' : 'demo';
      return { apiKey, model, mode };
    }
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }

  return {
    apiKey: envKey,
    model: DEFAULT_GEMINI_MODEL,
    mode: envKey ? 'ai' : 'demo',
  };
}

function persistSettings(settings: PersistedAISettings) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Bỏ qua nếu không ghi được localStorage
  }
}

interface TaskStore {
  mode: AppMode;
  apiKey: string;
  model: string;
  isSettingsOpen: boolean;

  status: TaskStatus;
  errorMessage: string | null;
  activeScenarioId: string | null;
  currentPrompt: string;
  activeAgentId: AgentId | null;
  currentStepIndex: number;
  totalSteps: number;
  bubbles: Partial<Record<AgentId, SpeechBubbleState>>;
  logs: TaskLogEntry[];
  resultTitle: string;
  resultMarkdown: string;
  resultSource: AppMode | null;
  resultModel: string | null;
  isResultOpen: boolean;
  hasUnreadResult: boolean;
  selectedAgentId: AgentId | null;

  setMode: (mode: AppMode) => void;
  saveAISettings: (apiKey: string, model: string, switchToAI?: boolean) => void;
  clearApiKey: () => void;
  setSettingsOpen: (open: boolean) => void;
  selectAgent: (id: AgentId | null) => void;
  setResultOpen: (open: boolean) => void;
  runScenarioById: (scenarioId: string) => void;
  submitPrompt: (prompt: string) => Promise<void>;
  stopTask: () => void;
  clearResult: () => void;
  clearError: () => void;
}

let activeTimers: number[] = [];
let activeRunId = 0;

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
  const initialSettings = loadSavedSettings();

  const playWorkflow = (
    workflow: OrchestratedWorkflow,
    promptText: string,
    runId: number
  ) => {
    if (runId !== activeRunId) return;
    clearAllTimers();

    set({
      status: 'running',
      errorMessage: null,
      activeScenarioId: workflow.scenarioId,
      currentPrompt: promptText,
      activeAgentId: null,
      currentStepIndex: 0,
      totalSteps: workflow.steps.length,
      bubbles: {},
      logs: [],
      resultTitle: workflow.title,
      resultMarkdown: '',
      resultSource: workflow.source,
      resultModel: workflow.modelUsed ?? null,
      hasUnreadResult: false,
    });

    let accumulatedMs = 0;

    workflow.steps.forEach((step, idx) => {
      accumulatedMs += step.delayMs;

      const timerId = window.setTimeout(() => {
        if (runId !== activeRunId) return;

        const officeState = useOfficeStore.getState();
        const prevActive = get().activeAgentId;

        if (prevActive && prevActive !== step.agentId) {
          officeState.setAgentBusy(prevActive, false);
        }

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
          id: `${workflow.scenarioId}-${idx}-${Date.now()}`,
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

        if (idx === workflow.steps.length - 1) {
          set({
            status: 'completed',
            resultTitle: workflow.title,
            resultMarkdown: workflow.outputMarkdown,
            resultSource: workflow.source,
            resultModel: workflow.modelUsed ?? null,
            hasUnreadResult: !get().isResultOpen,
          });

          const cleanupTimer = window.setTimeout(() => {
            if (runId !== activeRunId) return;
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
    mode: initialSettings.mode,
    apiKey: initialSettings.apiKey,
    model: initialSettings.model,
    isSettingsOpen: false,

    status: 'idle',
    errorMessage: null,
    activeScenarioId: null,
    currentPrompt: '',
    activeAgentId: null,
    currentStepIndex: 0,
    totalSteps: 0,
    bubbles: {},
    logs: [],
    resultTitle: '',
    resultMarkdown: '',
    resultSource: null,
    resultModel: null,
    isResultOpen: false,
    hasUnreadResult: false,
    selectedAgentId: null,

    setMode: (mode) => {
      const { apiKey, model } = get();
      if (mode === 'ai' && !apiKey.trim()) {
        set({ isSettingsOpen: true });
        return;
      }
      persistSettings({ apiKey, model, mode });
      set({ mode, errorMessage: null });
    },

    saveAISettings: (apiKey, model, switchToAI = true) => {
      const cleanKey = apiKey.trim();
      const cleanModel = model.trim() || DEFAULT_GEMINI_MODEL;
      const nextMode: AppMode = cleanKey && switchToAI ? 'ai' : 'demo';

      persistSettings({
        apiKey: cleanKey,
        model: cleanModel,
        mode: nextMode,
      });

      set({
        apiKey: cleanKey,
        model: cleanModel,
        mode: nextMode,
        errorMessage: null,
      });
    },

    clearApiKey: () => {
      const { model } = get();
      persistSettings({ apiKey: '', model, mode: 'demo' });
      set({
        apiKey: '',
        mode: 'demo',
        errorMessage: null,
      });
    },

    setSettingsOpen: (open) => set({ isSettingsOpen: open }),

    selectAgent: (id) => set({ selectedAgentId: id }),

    setResultOpen: (open) =>
      set((state) => ({
        isResultOpen: open,
        hasUnreadResult: open ? false : state.hasUnreadResult,
      })),

    runScenarioById: (scenarioId) => {
      const scenario =
        MOCK_SCENARIOS.find((s) => s.id === scenarioId) ?? MOCK_SCENARIOS[0];
      const { mode, apiKey } = get();

      // Nếu đang bật AI Mode và đã có key -> gửi prompt mẫu đó cho Gemini AI thật xử lý
      if (mode === 'ai' && apiKey.trim()) {
        void get().submitPrompt(scenario.prompt);
        return;
      }

      // Nếu ở Demo Mode -> chạy kịch bản giả lập miễn phí
      activeRunId += 1;
      const runId = activeRunId;
      useOfficeStore.getState().releaseAllToAuto();

      playWorkflow(
        {
          source: 'demo',
          scenarioId: scenario.id,
          title: scenario.title,
          steps: scenario.steps,
          outputMarkdown: scenario.outputMarkdown,
        },
        scenario.prompt,
        runId
      );
    },

    submitPrompt: async (prompt) => {
      const trimmed = prompt.trim();
      if (!trimmed) return;

      const { mode, apiKey, model } = get();
      if (mode === 'ai' && !apiKey.trim()) {
        set({
          isSettingsOpen: true,
          errorMessage: 'Vui lòng nhập Gemini API Key để chạy chế độ AI thật.',
        });
        return;
      }

      activeRunId += 1;
      const runId = activeRunId;
      clearAllTimers();

      const office = useOfficeStore.getState();
      office.releaseAllToAuto();

      // Gọi Boss Bear về bàn tiếp nhận trong lúc chờ Gemini AI phản hồi
      if (mode === 'ai') {
        const bossProfile = AGENT_PROFILES.boss;
        office.setAgentBusy('boss', true);
        office.sendAgentTo(
          'boss',
          'working',
          bossProfile.deskSeat,
          bossProfile.deskFacingY,
          120
        );

        set({
          status: 'running',
          errorMessage: null,
          currentPrompt: trimmed,
          activeAgentId: 'boss',
          currentStepIndex: 0,
          totalSteps: 5,
          bubbles: {
            boss: {
              text: 'Đang kết nối Gemini AI phân việc...',
              tone: 'thinking',
            },
          },
          logs: [
            {
              id: `ai-init-${Date.now()}`,
              agentId: 'boss',
              stepLabel: 'Kết nối Gemini AI',
              text: `Đang gửi yêu cầu tới ${model} bằng 1 API Key duy nhất...`,
              timeText: formatNowShort(),
            },
          ],
          resultTitle: 'Đang xử lý yêu cầu AI...',
          resultMarkdown: '',
          resultSource: 'ai',
          resultModel: model,
          hasUnreadResult: false,
        });
      }

      try {
        const workflow = await runOfficeOrchestration({
          mode,
          prompt: trimmed,
          apiKey,
          model,
        });

        if (runId !== activeRunId) return;
        playWorkflow(workflow, trimmed, runId);
      } catch (err) {
        if (runId !== activeRunId) return;
        useOfficeStore.getState().releaseAllToAuto();
        const message =
          err instanceof Error
            ? err.message
            : 'Đã xảy ra lỗi khi kết nối Gemini AI.';

        set({
          status: 'error',
          errorMessage: message,
          activeAgentId: null,
          bubbles: {
            boss: {
              text: 'Ôi, kết nối AI gặp trục trặc rồi!',
              tone: 'chat',
            },
          },
        });
      }
    },

    stopTask: () => {
      activeRunId += 1;
      clearAllTimers();
      useOfficeStore.getState().releaseAllToAuto();
      set({
        status: 'idle',
        errorMessage: null,
        activeAgentId: null,
        currentStepIndex: 0,
        totalSteps: 0,
        bubbles: {},
      });
    },

    clearResult: () => {
      activeRunId += 1;
      clearAllTimers();
      useOfficeStore.getState().releaseAllToAuto();
      set({
        status: 'idle',
        errorMessage: null,
        activeScenarioId: null,
        currentPrompt: '',
        activeAgentId: null,
        currentStepIndex: 0,
        totalSteps: 0,
        bubbles: {},
        logs: [],
        resultTitle: '',
        resultMarkdown: '',
        resultSource: null,
        resultModel: null,
        hasUnreadResult: false,
      });
    },

    clearError: () => set({ errorMessage: null }),
  };
});