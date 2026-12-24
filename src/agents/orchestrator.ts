import type { ScenarioStep } from './mockScenarios';
import { matchScenarioForPrompt } from './mockScenarios';
import { generateOfficeWorkflow } from './geminiClient';

export type AppMode = 'demo' | 'ai';

export interface OrchestratedWorkflow {
  source: AppMode;
  modelUsed?: string;
  scenarioId: string;
  title: string;
  steps: ScenarioStep[];
  outputMarkdown: string;
}

export async function runOfficeOrchestration(params: {
  mode: AppMode;
  prompt: string;
  apiKey: string;
  model: string;
}): Promise<OrchestratedWorkflow> {
  const trimmedPrompt = params.prompt.trim();

  if (params.mode === 'demo') {
    const scenario = matchScenarioForPrompt(trimmedPrompt);
    const personalizedHeader =
      trimmedPrompt !== scenario.prompt.trim()
        ? `> **Yêu cầu của bạn (Demo Mode):** ${trimmedPrompt}\n\n`
        : '';

    return {
      source: 'demo',
      scenarioId: scenario.id,
      title: scenario.title,
      steps: scenario.steps,
      outputMarkdown: `${personalizedHeader}${scenario.outputMarkdown}`,
    };
  }

  // Chế độ AI thật với 1 API Key Gemini duy nhất
  const aiResult = await generateOfficeWorkflow({
    apiKey: params.apiKey,
    model: params.model,
    prompt: trimmedPrompt,
  });

  const steps: ScenarioStep[] = aiResult.steps.map((step, index) => ({
    ...step,
    delayMs: index === 0 ? 250 : 2100,
  }));

  return {
    source: 'ai',
    modelUsed: params.model,
    scenarioId: `ai-${Date.now()}`,
    title: aiResult.title,
    steps,
    outputMarkdown: aiResult.outputMarkdown,
  };
}