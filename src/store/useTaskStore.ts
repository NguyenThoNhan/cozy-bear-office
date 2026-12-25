import { create } from 'zustand';
import { AGENT_PROFILES, type AgentId } from '../config/agents';
import {
  MOCK_SCENARIOS,
  type BubbleTone,
  type DispatchTarget,
} from '../agents/mockScenarios';
import { DEFAULT_GEMINI_MODEL } from '../agents/geminiClient';
import {
  runOfficeOrchestration,
  type AppMode,
  type OrchestratedWorkflow,
} from '../agents/orchestrator';
import { useOfficeStore, type EmployeeId } from './useOfficeStore';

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
  const envKey =
    (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim() ?? '';

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedAISettings>;
      const apiKey =
        typeof parsed.apiKey === 'string' ? parsed.apiKey.trim() : envKey;
      const model =
        typeof parsed.model === 'string' && parsed.model.trim()
          ? parsed.model.trim()
          : DEFAULT_GEMINI_MODEL;
      const mode: AppMode = parsed.mode === 'ai' && apiKey ? 'ai' : 'demo';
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
  dispatchTarget: DispatchTarget;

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
  setDispatchTarget: (target: DispatchTarget) => void;
  saveAISettings: (apiKey: string, model: string, switchToAI?: boolean) => void;
  clearApiKey: () => void;
  setSettingsOpen: (open: boolean) => void;
  selectAgent: (id: AgentId | null) => void;
  setResultOpen: (open: boolean) => void;
  showAmbientBubble: (id: AgentId, text: string, durationMs?: number) => void;
  quickBossCommand: (target: DispatchTarget) => void;
  runScenarioById: (scenarioId: string) => void;
  submitPrompt: (prompt: string, overrideTarget?: DispatchTarget) => Promise<void>;
  stopTask: () => void;
  clearResult: () => void;
  clearError: () => void;
}

let activeTimers: number[] = [];
let ambientTimer: number | null = null;
let activeRunId = 0;

function clearAllTimers() {
  activeTimers.forEach((timerId) => window.clearTimeout(timerId));
  activeTimers = [];
  if (ambientTimer !== null) {
    window.clearTimeout(ambientTimer);
    ambientTimer = null;
  }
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
      dispatchTarget: workflow.target,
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

        const office = useOfficeStore.getState();
        const isFirst = idx === 0;
        const isLast = idx === workflow.steps.length - 1;

        // Đạo diễn di chuyển 3D thông minh theo từng bước
        if (isFirst) {
          if (workflow.target === 'all') {
            office.summonAllTeamMeeting(120);
          } else {
            office.bossVisitDesk(workflow.target, 120);
          }
        } else if (isLast) {
          // Bước chốt cuối: Boss quay về bàn chính công bố kết quả (nếu họp All) hoặc đứng cạnh duyệt bài (nếu 1-1)
          const bossProfile = AGENT_PROFILES.boss;
          if (workflow.target === 'all') {
            office.sendEmployeesToDesks(120);
            office.setAgentBusy('boss', true);
            office.sendAgentTo(
              'boss',
              'working',
              bossProfile.deskSeat,
              bossProfile.deskFacingY,
              120
            );
          } else {
            office.bossVisitDesk(workflow.target, 120);
          }
        } else {
          // Các bước nhân viên thực thi: cả team về bàn gõ phím, Boss đi bộ tới tận bàn nhân viên đang làm việc để cổ vũ!
          if (workflow.target === 'all') {
            office.sendEmployeesToDesks(120);
          }
          if (step.agentId !== 'boss') {
            office.bossVisitDesk(step.agentId as EmployeeId, 120);
          }
        }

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

        if (isLast) {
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
    dispatchTarget: 'all',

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

    setDispatchTarget: (target) => set({ dispatchTarget: target }),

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

    // Bong bóng thoại ngẫu nhiên nhẹ nhàng khi Auto Life đang chạy ở trạng thái nghỉ
    showAmbientBubble: (id, text, durationMs = 3600) => {
      if (get().status === 'running') return;
      if (ambientTimer !== null) {
        window.clearTimeout(ambientTimer);
      }
      set({
        bubbles: {
          [id]: { text, tone: 'chat' },
        },
      });
      ambientTimer = window.setTimeout(() => {
        if (get().status !== 'running') {
          set({ bubbles: {} });
        }
        ambientTimer = null;
      }, durationMs);
    },

    // Điều khiển trực tiếp Boss đi tới bàn nhân viên hoặc triệu tập họp All Team ngay lập tức
    quickBossCommand: (target) => {
      if (get().status === 'running') return;
      const office = useOfficeStore.getState();

      if (target === 'all') {
        office.summonAllTeamMeeting(90);
        set({
          dispatchTarget: 'all',
          bubbles: {
            boss: {
              text: 'All Team ra bàn tròn họp nhanh nhé! 📢',
              tone: 'thinking',
            },
          },
        });
      } else {
        const empName = AGENT_PROFILES[target].name;
        office.bossVisitDesk(target, 90);
        set({
          dispatchTarget: target,
          bubbles: {
            boss: {
              text: `${empName} ơi, qua trao đổi công việc chút nhé!`,
              tone: 'thinking',
            },
            [target]: {
              text: 'Dạ sếp! Em sẵn sàng nhận việc ạ 🐻',
              tone: 'chat',
            },
          },
        });
      }

      if (ambientTimer !== null) window.clearTimeout(ambientTimer);
      ambientTimer = window.setTimeout(() => {
        if (get().status !== 'running') {
          set({ bubbles: {} });
        }
        ambientTimer = null;
      }, 5500);
    },

    runScenarioById: (scenarioId) => {
      const scenario =
        MOCK_SCENARIOS.find((s) => s.id === scenarioId) ?? MOCK_SCENARIOS[0];
      const { mode, apiKey } = get();

      set({ dispatchTarget: scenario.target });

      if (mode === 'ai' && apiKey.trim()) {
        void get().submitPrompt(scenario.prompt, scenario.target);
        return;
      }

      activeRunId += 1;
      const runId = activeRunId;
      useOfficeStore.getState().releaseAllToAuto();

      playWorkflow(
        {
          source: 'demo',
          target: scenario.target,
          scenarioId: scenario.id,
          title: scenario.title,
          steps: scenario.steps,
          outputMarkdown: scenario.outputMarkdown,
        },
        scenario.prompt,
        runId
      );
    },

    submitPrompt: async (prompt, overrideTarget) => {
      const trimmed = prompt.trim();
      if (!trimmed) return;

      const { mode, apiKey, model, dispatchTarget } = get();
      const target = overrideTarget ?? dispatchTarget;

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

      if (mode === 'ai') {
        if (target === 'all') {
          office.summonAllTeamMeeting(120);
        } else {
          office.bossVisitDesk(target, 120);
        }

        const targetLabel =
          target === 'all'
            ? 'All Team'
            : AGENT_PROFILES[target].name;

        set({
          status: 'running',
          errorMessage: null,
          dispatchTarget: target,
          currentPrompt: trimmed,
          activeAgentId: 'boss',
          currentStepIndex: 0,
          totalSteps: target === 'all' ? 5 : 4,
          bubbles: {
            boss: {
              text: `Đang gọi Gemini AI lên brief cho ${targetLabel}...`,
              tone: 'thinking',
            },
          },
          logs: [
            {
              id: `ai-init-${Date.now()}`,
              agentId: 'boss',
              stepLabel: 'Kết nối Gemini AI',
              text: `Đang gửi yêu cầu (${targetLabel}) tới ${model} bằng 1 API Key duy nhất...`,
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
          target,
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