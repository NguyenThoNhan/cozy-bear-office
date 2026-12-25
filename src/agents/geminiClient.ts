import { GoogleGenAI, Type, type Schema } from '@google/genai';
import type { AgentId } from '../config/agents';
import type { BubbleTone } from './mockScenarios';
import {
  ANSWER_STYLE_OPTIONS,
  buildUserTaskPrompt,
  OFFICE_SYSTEM_PROMPT,
  type AnswerStyle,
  type ConversationTurn,
  type OfficeTimeContext,
} from './prompts';

export interface ModelOption {
  id: string;
  label: string;
  note: string;
}

export const RECOMMENDED_MODELS: ModelOption[] = [
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash-Lite (Nhanh & Free Tier)',
    note: 'Tốc độ cao, ổn định, JSON rất chuẩn',
  },
  {
    id: 'gemini-3.8-flash',
    label: 'Gemini 3.8 Flash (Thông minh nhất)',
    note: 'Phân tích sâu, code & suy luận tốt vượt trội',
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
  originalQuestion: string;
  title: string;
  chatReply: string;
  steps: AIWorkflowStep[];
  outputMarkdown: string;
  modelUsed: string;
}

const WORKFLOW_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: 'Tiêu đề ngắn gọn bám sát ý gốc câu hỏi của Boss (không đổi nghĩa)',
    },
    chatReply: {
      type: Type.STRING,
      description:
        'Câu trả lời TRỰC TIẾP, đầy đủ, có cấu trúc Markdown rõ ràng (không viết "xem tab báo cáo")',
    },
    steps: {
      type: Type.ARRAY,
      description:
        'Từ 2 đến 5 bước làm việc của đúng những bé gấu liên quan tới câu hỏi gốc',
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
            description: 'Câu thoại ngắn tối đa 9 từ hiện trên đầu bé gấu 3D',
          },
          bubbleTone: {
            type: Type.STRING,
            enum: ['thinking', 'working', 'done', 'chat'],
          },
          logText: {
            type: Type.STRING,
            description: '1-2 câu chuyên nghiệp bám sát đúng câu hỏi gốc của Boss',
          },
        },
        required: ['agentId', 'stepLabel', 'bubbleText', 'bubbleTone', 'logText'],
      },
    },
    outputMarkdown: {
      type: Type.STRING,
      description:
        'Bản trình bày hoàn chỉnh, chi tiết, chuyên nghiệp định dạng Markdown sạch (không dùng bảng pipe)',
    },
  },
  required: ['title', 'chatReply', 'steps', 'outputMarkdown'],
};

const VALID_AGENT_IDS = new Set<AgentId>(['boss', 'seo', 'content', 'it']);
const VALID_TONES = new Set<BubbleTone>(['thinking', 'working', 'done', 'chat']);

function extractJsonString(raw: string): string {
  const trimmed = raw.trim();
  const withoutFence = trimmed.startsWith('```')
    ? trimmed
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/, '')
        .trim()
    : trimmed;

  if (withoutFence.startsWith('{') && withoutFence.endsWith('}')) {
    return withoutFence;
  }

  const firstBrace = withoutFence.indexOf('{');
  const lastBrace = withoutFence.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return withoutFence.slice(firstBrace, lastBrace + 1);
  }

  return withoutFence;
}

function getBackupModel(primary: string): string | null {
  const match = RECOMMENDED_MODELS.find((m) => m.id !== primary);
  return match ? match.id : null;
}

function shouldRetryWithBackup(error: unknown): boolean {
  const lower = (
    error instanceof Error ? error.message : String(error ?? '')
  ).toLowerCase();
  return (
    lower.includes('404') ||
    lower.includes('not found') ||
    lower.includes('503') ||
    lower.includes('overloaded') ||
    lower.includes('unavailable')
  );
}

function buildFallbackFromPlainText(
  rawText: string,
  exactPrompt: string,
  modelUsed: string
): AIWorkflowPayload {
  const clean = rawText.trim();
  return {
    originalQuestion: exactPrompt.trim(),
    title: exactPrompt.trim(),
    chatReply: clean,
    steps: [
      {
        agentId: 'boss',
        stepLabel: 'Tiếp nhận câu hỏi',
        bubbleText: 'Đã nhận đúng câu hỏi của Boss!',
        bubbleTone: 'thinking',
        logText: `Ghi nhận nguyên vẹn: "${exactPrompt.trim()}".`,
      },
      {
        agentId: 'boss',
        stepLabel: 'Hoàn tất trả lời',
        bubbleText: 'Đã trả lời xong rồi ạ! ✨',
        bubbleTone: 'done',
        logText: `Đã hiển thị trực tiếp câu trả lời đầy đủ từ ${modelUsed}.`,
      },
    ],
    outputMarkdown: clean,
    modelUsed,
  };
}

function normalizePayload(
  raw: unknown,
  exactPrompt: string,
  modelUsed: string
): AIWorkflowPayload {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Phản hồi từ AI không đúng định dạng JSON.');
  }

  const obj = raw as Record<string, unknown>;
  const cleanPrompt = exactPrompt.trim();

  const title =
    typeof obj.title === 'string' && obj.title.trim()
      ? obj.title.trim()
      : cleanPrompt;

  const outputMarkdown =
    typeof obj.outputMarkdown === 'string' && obj.outputMarkdown.trim()
      ? obj.outputMarkdown.trim()
      : '';

  const chatReply =
    typeof obj.chatReply === 'string' && obj.chatReply.trim()
      ? obj.chatReply.trim()
      : outputMarkdown || `Đã nhận câu hỏi: "${cleanPrompt}" nhưng nội dung AI trả về đang trống.`;

  const finalMarkdown = outputMarkdown || chatReply;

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
            : 'Đang trả lời câu hỏi của Boss!',
        bubbleTone,
        logText:
          typeof step.logText === 'string' && step.logText.trim()
            ? step.logText.trim()
            : 'Đã hoàn thành phần đóng góp cho đúng câu hỏi của Boss.',
      };
    })
    .filter((s): s is AIWorkflowStep => s !== null);

  if (normalizedSteps.length === 0) {
    normalizedSteps.push({
      agentId: 'boss',
      stepLabel: 'Hoàn tất trả lời',
      bubbleText: 'Đã trả lời xong câu hỏi của Boss!',
      bubbleTone: 'done',
      logText: `Boss Bear đã tổng hợp câu trả lời trực tiếp cho: "${cleanPrompt}".`,
    });
  }

  return {
    originalQuestion: cleanPrompt,
    title,
    chatReply,
    steps: normalizedSteps,
    outputMarkdown: finalMarkdown,
    modelUsed,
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
    return 'Model đã chọn không khả dụng với API Key hiện tại. Hãy thử đổi sang gemini-3.5-flash-lite hoặc gemini-3.8-flash trong Cài đặt AI.';
  }
  if (lower.includes('503') || lower.includes('overloaded')) {
    return 'Máy chủ Gemini đang quá tải tạm thời. Hãy bấm Thử lại sau vài giây hoặc chuyển model trong Cài đặt AI.';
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

async function callSingleModel(params: {
  apiKey: string;
  model: string;
  prompt: string;
  targetAgent?: AgentId | null;
  history?: ConversationTurn[];
  timeContext?: OfficeTimeContext;
  answerStyle: AnswerStyle;
}): Promise<AIWorkflowPayload> {
  const styleMeta =
    ANSWER_STYLE_OPTIONS.find((o) => o.id === params.answerStyle) ??
    ANSWER_STYLE_OPTIONS[0];
  const ai = new GoogleGenAI({ apiKey: params.apiKey });

  const response = await ai.models.generateContent({
    model: params.model,
    contents: buildUserTaskPrompt(params.prompt, {
      targetAgent: params.targetAgent,
      history: params.history,
      timeContext: params.timeContext,
      answerStyle: params.answerStyle,
    }),
    config: {
      systemInstruction: OFFICE_SYSTEM_PROMPT,
      responseMimeType: 'application/json',
      responseSchema: WORKFLOW_RESPONSE_SCHEMA,
      temperature: styleMeta.temperature,
      maxOutputTokens: 8192,
    },
  });

  const rawText = response.text;
  if (!rawText) {
    throw new Error('Gemini AI không trả về nội dung. Vui lòng thử lại.');
  }

  try {
    const parsed: unknown = JSON.parse(extractJsonString(rawText));
    return normalizePayload(parsed, params.prompt, params.model);
  } catch {
    // Fallback an toàn: không bao giờ đánh mất câu trả lời của Boss chỉ vì lỗi format JSON
    return buildFallbackFromPlainText(rawText, params.prompt, params.model);
  }
}

export async function generateOfficeWorkflow(params: {
  apiKey: string;
  model: string;
  prompt: string;
  targetAgent?: AgentId | null;
  history?: ConversationTurn[];
  timeContext?: OfficeTimeContext;
  answerStyle?: AnswerStyle;
}): Promise<AIWorkflowPayload> {
  const cleanKey = params.apiKey.trim();
  const cleanModel = params.model.trim() || DEFAULT_GEMINI_MODEL;
  const answerStyle = params.answerStyle ?? 'balanced';

  if (!cleanKey) {
    throw new Error('Chưa có Gemini API Key. Hãy mở Cài đặt AI để dán key miễn phí.');
  }

  try {
    return await callSingleModel({
      ...params,
      apiKey: cleanKey,
      model: cleanModel,
      answerStyle,
    });
  } catch (err) {
    const backup = getBackupModel(cleanModel);
    if (backup && shouldRetryWithBackup(err)) {
      try {
        return await callSingleModel({
          ...params,
          apiKey: cleanKey,
          model: backup,
          answerStyle,
        });
      } catch (backupErr) {
        throw new Error(formatGeminiError(backupErr));
      }
    }
    throw new Error(formatGeminiError(err));
  }
}
