import { create } from 'zustand';
import { AGENT_PROFILES, type AgentId } from '../config/agents';
import { MOCK_SCENARIOS, type BubbleTone } from '../agents/mockScenarios';
import { DEFAULT_GEMINI_MODEL } from '../agents/geminiClient';
import {
  runOfficeOrchestration,
  type AppMode,
  type OrchestratedWorkflow,
} from '../agents/orchestrator';
import type { ConversationTurn, OfficeTimeContext } from '../agents/prompts';
import {
  formatVietnameseDate,
  formatVirtualTime,
  getShiftInfo,
} from '../simulation/scheduleEngine';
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

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  originalQuestion?: string; // Luôn giữ nguyên 100% câu hỏi gốc của Boss
  timeText: string;
  agentId?: AgentId;
  title?: string;
  outputMarkdown?: string;
  source?: AppMode;
  model?: string | null;
  isError?: boolean;
  isPreset?: boolean;
  shiftNote?: string;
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

function getCurrentTimeContext(): OfficeTimeContext {
  const office = useOfficeStore.getState();
  const shift = getShiftInfo(office.virtualMinutes, {
    overtimeForced: office.overtimeForced,
    sleepForced: office.sleepForced,
  });

  return {
    timeText: formatVirtualTime(office.virtualMinutes, true),
    dateText: formatVietnameseDate(new Date()),
    shiftLabel: shift.label,
    isOvertime: shift.phase === 'overtime',
    isSleeping: shift.phase === 'sleeping',
  };
}

interface TaskStore {
  mode: AppMode;
  apiKey: string;
  model: string;
  isSettingsOpen: boolean;
  isUiHidden: boolean;

  status: TaskStatus;
  errorMessage: string | null;
  activeScenarioId: string | null;
  currentPrompt: string;
  activeAgentId: AgentId | null;
  focusedAgentId: AgentId | null;
  currentStepIndex: number;
  totalSteps: number;
  bubbles: Partial<Record<AgentId, SpeechBubbleState>>;
  logs: TaskLogEntry[];
  messages: ChatMessage[];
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
  setUiHidden: (hidden: boolean) => void;
  toggleUiHidden: () => void;
  selectAgent: (id: AgentId | null) => void;
  setFocusedAgent: (id: AgentId | null) => void;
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
  ).padStart(2, '0')}`;
}

function formatNowFull(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
}

function buildConversationHistory(messages: ChatMessage[]): ConversationTurn[] {
  const turns: ConversationTurn[] = [];
  for (let i = 0; i < messages.length - 1; i++) {
    const curr = messages[i];
    const next = messages[i + 1];
    if (
      curr.role === 'user' &&
      next.role === 'assistant' &&
      !next.isError &&
      !next.isPreset
    ) {
      turns.push({
        prompt: curr.text,
        answerSummary: next.text.slice(0, 260),
      });
    }
  }
  return turns.slice(-4);
}

export const useTaskStore = create<TaskStore>((set, get) => {
  const initialSettings = loadSavedSettings();

  const playWorkflow = (
    workflow: OrchestratedWorkflow,
    runId: number,
    options?: {
      leadAgentId?: AgentId;
      isPreset?: boolean;
      shiftNote?: string;
      workActivity?: 'working' | 'overtime';
    }
  ) => {
    if (runId !== activeRunId) return;
    clearAllTimers();

    const exactQuestion = workflow.originalQuestion;

    set({
      status: 'running',
      errorMessage: null,
      activeScenarioId: workflow.scenarioId,
      currentPrompt: exactQuestion,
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
    const deskActivity = options?.workActivity ?? 'working';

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
          deskActivity,
          profile.deskSeat,
          profile.deskFacingY,
          90
        );

        const newLog: TaskLogEntry = {
          id: `${workflow.scenarioId}-${idx}-${Date.now()}`,
          agentId: step.agentId,
          stepLabel: step.stepLabel,
          text: step.logText,
          timeText: formatNowFull(),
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
          const assistantMsg: ChatMessage = {
            id: `msg-a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            role: 'assistant',
            text: workflow.chatReply,
            originalQuestion: exactQuestion,
            timeText: formatNowShort(),
            agentId: options?.leadAgentId ?? 'boss',
            title: workflow.title,
            outputMarkdown: workflow.outputMarkdown,
            source: workflow.source,
            model: workflow.modelUsed ?? null,
            isPreset: options?.isPreset,
            shiftNote: options?.shiftNote,
          };

          set((state) => ({
            status: 'completed',
            currentPrompt: exactQuestion,
            resultTitle: workflow.title,
            resultMarkdown: workflow.outputMarkdown,
            resultSource: workflow.source,
            resultModel: workflow.modelUsed ?? null,
            hasUnreadResult: !state.isResultOpen,
            messages: [...state.messages, assistantMsg],
          }));

          const cleanupTimer = window.setTimeout(() => {
            if (runId !== activeRunId) return;
            useOfficeStore.getState().releaseAllToAuto();
            set({ activeAgentId: null, bubbles: {} });
          }, 7000);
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
    isUiHidden: false,

    status: 'idle',
    errorMessage: null,
    activeScenarioId: null,
    currentPrompt: '',
    activeAgentId: null,
    focusedAgentId: null,
    currentStepIndex: 0,
    totalSteps: 0,
    bubbles: {},
    logs: [],
    messages: [],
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

    setUiHidden: (hidden) => set({ isUiHidden: hidden }),

    toggleUiHidden: () => set((state) => ({ isUiHidden: !state.isUiHidden })),

    selectAgent: (id) => set({ selectedAgentId: id }),

    setFocusedAgent: (id) => set({ focusedAgentId: id }),

    setResultOpen: (open) =>
      set((state) => ({
        isResultOpen: open,
        hasUnreadResult: open ? false : state.hasUnreadResult,
      })),

    runScenarioById: (scenarioId) => {
      const scenario =
        MOCK_SCENARIOS.find((s) => s.id === scenarioId) ?? MOCK_SCENARIOS[0];
      const { mode, apiKey } = get();

      if (mode === 'ai' && apiKey.trim()) {
        void get().submitPrompt(scenario.prompt);
        return;
      }

      activeRunId += 1;
      const runId = activeRunId;
      useOfficeStore.getState().releaseAllToAuto();

      const timeContext = getCurrentTimeContext();
      const shiftNote = timeContext.isSleeping
        ? 'Gọi dậy xử lý gấp'
        : timeContext.isOvertime
          ? 'Tăng ca OT'
          : undefined;

      const userMsg: ChatMessage = {
        id: `msg-u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'user',
        text: scenario.prompt,
        originalQuestion: scenario.prompt,
        timeText: formatNowShort(),
        isPreset: true,
        shiftNote,
      };

      set((state) => ({
        messages: [...state.messages, userMsg],
        currentPrompt: scenario.prompt,
      }));

      playWorkflow(
        {
          source: 'demo',
          scenarioId: scenario.id,
          originalQuestion: scenario.prompt,
          title: scenario.title,
          chatReply: scenario.chatReply,
          steps: scenario.steps,
          outputMarkdown: scenario.outputMarkdown,
        },
        runId,
        {
          leadAgentId: 'boss',
          isPreset: true,
          shiftNote,
          workActivity:
            timeContext.isOvertime || timeContext.isSleeping
              ? 'overtime'
              : 'working',
        }
      );
    },

    submitPrompt: async (prompt) => {
      const trimmed = prompt.trim();
      if (!trimmed) return;

      const { mode, apiKey, model, focusedAgentId, messages } = get();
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

      const timeContext = getCurrentTimeContext();
      const shiftNote = timeContext.isSleeping
        ? 'Gọi dậy trả lời gấp'
        : timeContext.isOvertime
          ? 'Trả lời trong giờ OT'
          : undefined;
      const workActivity =
        timeContext.isOvertime || timeContext.isSleeping ? 'overtime' : 'working';

      const leadAgent: AgentId = focusedAgentId ?? 'boss';
      const userMsg: ChatMessage = {
        id: `msg-u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'user',
        text: trimmed,
        originalQuestion: trimmed,
        timeText: formatNowShort(),
        agentId: focusedAgentId ?? undefined,
        shiftNote,
      };

      const history = buildConversationHistory(messages);

      // Ghi nhận nguyên vẹn 100% câu hỏi gốc của Boss ngay lập tức
      set((state) => ({
        messages: [...state.messages, userMsg],
        currentPrompt: trimmed,
        errorMessage: null,
        status: 'running',
      }));

      if (mode === 'ai') {
        const leadProfile = AGENT_PROFILES[leadAgent];
        office.setAgentBusy(leadAgent, true);
        office.sendAgentTo(
          leadAgent,
          workActivity,
          leadProfile.deskSeat,
          leadProfile.deskFacingY,
          90
        );

        set({
          activeAgentId: leadAgent,
          currentStepIndex: 0,
          totalSteps: 4,
          bubbles: {
            [leadAgent]: {
              text: timeContext.isSleeping
                ? 'Dậy nghe Boss hỏi gấp nè!'
                : 'Đang đọc đúng câu hỏi của Boss...',
              tone: 'thinking',
            },
          },
          logs: [
            {
              id: `ai-init-${Date.now()}`,
              agentId: leadAgent,
              stepLabel: 'Kết nối Gemini AI',
              text: `Đang gửi nguyên vẹn câu hỏi tới ${model}...`,
              timeText: formatNowFull(),
            },
          ],
          resultTitle: trimmed,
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
          targetAgent: focusedAgentId,
          history,
          timeContext,
        });

        if (runId !== activeRunId) return;
        playWorkflow(workflow, runId, {
          leadAgentId: leadAgent,
          shiftNote,
          workActivity,
        });
      } catch (err) {
        if (runId !== activeRunId) return;
        useOfficeStore.getState().releaseAllToAuto();
        const message =
          err instanceof Error
            ? err.message
            : 'Đã xảy ra lỗi khi kết nối Gemini AI.';

        const errorMsg: ChatMessage = {
          id: `msg-e-${Date.now()}`,
          role: 'assistant',
          text: message,
          originalQuestion: trimmed,
          timeText: formatNowShort(),
          agentId: 'boss',
          isError: true,
        };

        set((state) => ({
          status: 'error',
          errorMessage: message,
          activeAgentId: null,
          bubbles: {
            boss: {
              text: 'Ôi, kết nối AI gặp trục trặc rồi!',
              tone: 'chat',
            },
          },
          messages: [...state.messages, errorMsg],
        }));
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
        messages: [],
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
