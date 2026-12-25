import {
  matchScenarioForPrompt,
  type DispatchTarget,
  type ScenarioStep,
} from './mockScenarios';
import { generateOfficeWorkflow } from './geminiClient';

export type AppMode = 'demo' | 'ai';

export interface OrchestratedWorkflow {
  source: AppMode;
  target: DispatchTarget;
  modelUsed?: string;
  scenarioId: string;
  title: string;
  steps: ScenarioStep[];
  outputMarkdown: string;
}

export async function runOfficeOrchestration(params: {
  mode: AppMode;
  target: DispatchTarget;
  prompt: string;
  apiKey: string;
  model: string;
}): Promise<OrchestratedWorkflow> {
  const trimmedPrompt = params.prompt.trim();

  if (params.mode === 'demo') {
    const scenario = matchScenarioForPrompt(trimmedPrompt, params.target);
    const personalizedHeader =
      trimmedPrompt !== scenario.prompt.trim()
        ? `> **Yêu cầu của bạn (Demo Mode):** ${trimmedPrompt}\n\n`
        : '';

    return {
      source: 'demo',
      target: params.target,
      scenarioId: scenario.id,
      title: scenario.title,
      steps: scenario.steps,
      outputMarkdown: `${personalizedHeader}${scenario.outputMarkdown}`,
    };
  }

  const aiResult = await generateOfficeWorkflow({
    apiKey: params.apiKey,
    model: params.model,
    prompt: trimmedPrompt,
    target: params.target,
  });

  const steps: ScenarioStep[] = aiResult.steps.map((step, index) => ({
    ...step,
    delayMs: index === 0 ? 300 : index === 1 && params.target === 'all' ? 3200 : 2500,
  }));

  return {
    source: 'ai',
    target: params.target,
    modelUsed: params.model,
    scenarioId: `ai-${Date.now()}`,
    title: aiResult.title,
    steps,
    outputMarkdown: aiResult.outputMarkdown,
  };
}