import type { AgentId } from '../config/agents';
import type { ScenarioStep } from './mockScenarios';
import { buildDynamicDemoWorkflow } from './mockScenarios';
import { generateOfficeWorkflow } from './geminiClient';
import type { ConversationTurn, OfficeTimeContext } from './prompts';

export type AppMode = 'demo' | 'ai';

export interface OrchestratedWorkflow {
  source: AppMode;
  modelUsed?: string;
  scenarioId: string;
  originalQuestion: string;
  title: string;
  chatReply: string;
  steps: ScenarioStep[];
  outputMarkdown: string;
}

export async function runOfficeOrchestration(params: {
  mode: AppMode;
  prompt: string;
  apiKey: string;
  model: string;
  targetAgent?: AgentId | null;
  history?: ConversationTurn[];
  timeContext?: OfficeTimeContext;
}): Promise<OrchestratedWorkflow> {
  const trimmedPrompt = params.prompt.trim();

  if (params.mode === 'demo') {
    const scenario = buildDynamicDemoWorkflow(
      trimmedPrompt,
      params.targetAgent,
      params.timeContext
    );
    return {
      source: 'demo',
      scenarioId: scenario.id,
      originalQuestion: trimmedPrompt,
      title: scenario.title,
      chatReply: scenario.chatReply,
      steps: scenario.steps,
      outputMarkdown: scenario.outputMarkdown,
    };
  }

  // Chế độ AI thật — truyền đúng câu hỏi gốc & ngữ cảnh thời gian thực của văn phòng
  const aiResult = await generateOfficeWorkflow({
    apiKey: params.apiKey,
    model: params.model,
    prompt: trimmedPrompt,
    targetAgent: params.targetAgent,
    history: params.history,
    timeContext: params.timeContext,
  });

  const steps: ScenarioStep[] = aiResult.steps.map((step, index) => ({
    ...step,
    delayMs: index === 0 ? 220 : 1500,
  }));

  return {
    source: 'ai',
    modelUsed: params.model,
    scenarioId: `ai-${Date.now()}`,
    originalQuestion: trimmedPrompt,
    title: aiResult.title,
    chatReply: aiResult.chatReply,
    steps,
    outputMarkdown: aiResult.outputMarkdown,
  };
}
