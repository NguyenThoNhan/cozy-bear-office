import { GoogleGenAI, Type, type Schema } from '@google/genai';
import type { AgentId } from '../config/agents';
import type { BubbleTone, DispatchTarget } from './mockScenarios';
import { buildSystemPrompt, buildUserTaskPrompt } from './prompts';

export interface ModelOption {
  id: string;
  label: string;
  note: string;
}

export const RECOMMENDED_MODELS: ModelOption[] = [
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash-Lite (Khuyên dùng)',
    note: 'Nhanh, hỗ trợ Free Tier & JSON chuẩn',
  },
  {
    id: 'gemini-3.8-flash',
    label: 'Gemini 3.8 Flash',
    note: 'Thông minh hơn cho tác vụ phức tạp, có Free Tier',
  },
  {
    id: 'gemini-2.5-flash-lite',
    label: 'Gemini 2.5 Flash-Lite',
    note: 'Dự phòng siêu nhẹ, tốc độ phản hồi nhanh',
  },
];

export const DEFAULT_GEMINI_MODEL = RECOMMENDED_MODELS[0].id;

export interface AIWorkflowStep {
  agentId: AgentId;
  stepLabel: string;
  bubbleText: string;
  bubbleTone: BubbleTone;
  logText: string;
}

export interface AIWorkflowPayload {
  title: string;
  steps: AIWorkflowStep[];
  outputMarkdown: string;
}

const WORKFLOW_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: 'Tiêu đề ngắn gọn (5-12 từ) cho báo cáo kết quả',
    },
    steps: {
      type: Type.ARRAY,
      description: 'Các bước phối hợp giữa Boss và nhân viên theo đúng quy tắc',
      items: {
        type: Type.OBJECT,
        properties: {
          agentId: {
            type: Type.STRING,
            enum: ['boss', 'seo', 'content', 'it'],
          },
          stepLabel: {
            type: Type.STRING,
            description: 'Nhãn ngắn 2-5 từ mô tả bước làm việc',
          },
          bubbleText: {
            type: Type.STRING,
            description: 'Câu thoại ngắn dễ thương tối đa 10 từ hiện trên đầu bé gấu',
          },
          bubbleTone: {
            type: Type.STRING,
            enum: ['thinking', 'working', 'done', 'chat'],
          },
          logText: {
            type: Type.STRING,
            description: '1-2 câu mô tả chi tiết đóng góp của bé gấu ở bước này',
          },
        },
        required: ['agentId', 'stepLabel', 'bubbleText', 'bubbleTone', 'logText'],
      },
    },
    outputMarkdown: {
      type: Type.STRING,
      description: 'Báo cáo kết quả hoàn chỉnh định dạng Markdown sạch, không dùng bảng pipe',
    },
  },
  required: ['title', 'steps', 'outputMarkdown'],
};

const VALID_AGENT_IDS = new Set<AgentId>(['boss', 'seo', 'content', 'it']);
const VALID_TONES = new Set<BubbleTone>(['thinking', 'working', 'done', 'chat']);

function stripJsonCodeFence(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('```')) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();
  }
  return trimmed;
}

function normalizePayload(raw: unknown, fallbackPrompt: string): AIWorkflowPayload {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Phản hồi từ AI không đúng định dạng JSON.');
  }

  const obj = raw as Record<string, unknown>;
  const title =
    typeof obj.title === 'string' && obj.title.trim()
      ? obj.title.trim()
      : `Kết quả: ${fallbackPrompt.slice(0, 48)}`;

  const outputMarkdown =
    typeof obj.outputMarkdown === 'string' && obj.outputMarkdown.trim()
      ? obj.outputMarkdown.trim()
      : '# Kết quả công việc\n\nTeam gấu đã hoàn tất yêu cầu nhưng nội dung phản hồi đang trống.';

  const rawSteps = Array.isArray(obj.steps) ? obj.steps : [];
  const normalizedSteps: AIWorkflowStep[] = rawSteps
    .map((item): AIWorkflowStep | null => {
      if (!item || typeof item !== 'object') return null;
      const step = item as Record<string, unknown>;
      const agentId = VALID_AGENT_IDS.has(step.agentId as AgentId)
        ? (step.agentId as AgentId)
        : 'boss';
      const bubbleTone = VALID_TONES.has(step.bubbleTone as BubbleTone)
        ? (step.bubbleTone as BubbleTone)
        : 'working';

      return {
        agentId,
        stepLabel:
          typeof step.stepLabel === 'string' && step.stepLabel.trim()
            ? step.stepLabel.trim()
            : 'Đang xử lý',
        bubbleText:
          typeof step.bubbleText === 'string' && step.bubbleText.trim()
            ? step.bubbleText.trim().slice(0, 72)
            : 'Đang phối hợp cùng team!',
        bubbleTone,
        logText:
          typeof step.logText === 'string' && step.logText.trim()
            ? step.logText.trim()
            : 'Đã hoàn thành phần việc được giao.',
      };
    })
    .filter((s): s is AIWorkflowStep => s !== null);

  if (normalizedSteps.length === 0) {
    normalizedSteps.push({
      agentId: 'boss',
      stepLabel: 'Hoàn tất tổng hợp',
      bubbleText: 'Xong rồi! Mở khung Kết quả xem nhé ✨',
      bubbleTone: 'done',
      logText: 'Boss Bear đã tổng hợp xong báo cáo từ Gemini AI.',
    });
  }

  return {
    title,
    steps: normalizedSteps,
    outputMarkdown,
  };
}

export function formatGeminiError(error: unknown): string {
  const message =
    error instanceof Error ? error.message : String(error ?? 'Lỗi không xác định');
  const lower = message.toLowerCase();

  if (
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('401') ||
    lower.includes('403') ||
    lower.includes('permission_denied')
  ) {
    return 'API Key không hợp lệ hoặc chưa có quyền truy cập Gemini API. Hãy kiểm tra lại key trong Cài đặt AI.';
  }
  if (lower.includes('429') || lower.includes('quota') || lower.includes('resource_exhausted')) {
    return 'API Key đã chạm giới hạn lượt gọi miễn phí (Rate Limit 429). Hãy đợi vài chục giây rồi thử lại hoặc chuyển sang Demo Mode.';
  }
  if (lower.includes('404') || lower.includes('not found')) {
    return 'Model đã chọn không khả dụng với API Key hiện tại. Hãy thử đổi sang model khác trong Cài đặt AI (VD: gemini-3.5-flash-lite).';
  }
  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return 'Không thể kết nối tới máy chủ Google AI. Vui lòng kiểm tra kết nối mạng của bạn.';
  }

  return `Không thể gọi Gemini AI: ${message}`;
}

export async function testGeminiConnection(
  apiKey: string,
  model: string
): Promise<string> {
  const cleanKey = apiKey.trim();
  const cleanModel = model.trim() || DEFAULT_GEMINI_MODEL;

  if (!cleanKey) {
    throw new Error('Vui lòng nhập Gemini API Key trước khi kiểm tra.');
  }

  try {
    const ai = new GoogleGenAI({ apiKey: cleanKey });
    const response = await ai.models.generateContent({
      model: cleanModel,
      contents: 'Reply with exactly one word: OK',
      config: { temperature: 0 },
    });

    const text = response.text?.trim();
    if (!text) {
      throw new Error('Máy chủ trả về phản hồi rỗng.');
    }
    return `Kết nối thành công tới ${cleanModel}!`;
  } catch (err) {
    throw new Error(formatGeminiError(err));
  }
}

export async function generateOfficeWorkflow(params: {
  apiKey: string;
  model: string;
  prompt: string;
  target: DispatchTarget;
}): Promise<AIWorkflowPayload> {
  const cleanKey = params.apiKey.trim();
  const cleanModel = params.model.trim() || DEFAULT_GEMINI_MODEL;

  if (!cleanKey) {
    throw new Error('Chưa có Gemini API Key. Hãy mở Cài đặt AI để dán key miễn phí.');
  }

  try {
    const ai = new GoogleGenAI({ apiKey: cleanKey });
    const response = await ai.models.generateContent({
      model: cleanModel,
      contents: buildUserTaskPrompt(params.prompt, params.target),
      config: {
        systemInstruction: buildSystemPrompt(params.target),
        responseMimeType: 'application/json',
        responseSchema: WORKFLOW_RESPONSE_SCHEMA,
        temperature: 0.7,
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error('Gemini AI không trả về nội dung. Vui lòng thử lại.');
    }

    const parsed: unknown = JSON.parse(stripJsonCodeFence(rawText));
    return normalizePayload(parsed, params.prompt);
  } catch (err) {
    throw new Error(formatGeminiError(err));
  }
}