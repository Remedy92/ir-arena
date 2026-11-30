import { gateway } from 'ai';

import studySettings from '../lib/study-settings.ts';

const { STUDY_GENERATION_SETTINGS } = studySettings;

const slugs = [
  'openai/gpt-6-luna',
  'openai/gpt-6.2-sol',
  'anthropic/claude-haiku-5.5',
  'anthropic/claude-sonnet-5.5',
  'google/gemini-4-hydrogen',
  'google/gemma-4-31b-it',
  'spacexai/grok-4.7',
  'mistral/mistral-large-4',
  'zai/glm-5.3-flash',
  'alibaba/qwen3.8-flash',
  'deepseek/deepseek-v4.1-flash',
  'minimax/minimax-m3.1-flash',
  'meta/muse-ember',
];

const { models } = await gateway.getAvailableModels();
const byId = new Map(models.map((m) => [m.id, m]));

// MAX_INPUT_TOKENS mirrors lib/usage/pricing.ts; OUT is derived from the single
// source of truth (STUDY_GENERATION_SETTINGS.maxOutputTokens) so this script and
// the reservation ceiling can never drift after a cap change.
const IN = 4000;
const OUT = STUDY_GENERATION_SETTINGS.maxOutputTokens;

for (const slug of slugs) {
  const m = byId.get(slug);
  if (!m) { console.log(slug, 'NOT FOUND'); continue; }
  const p = m.pricing ?? m.specification?.pricing;
  if (!p) { console.log(slug, 'no pricing', Object.keys(m).join(',')); continue; }
  const inP = Number(p.input);
  const outP = Number(p.output);
  const estUsd = inP * IN + outP * OUT;
  console.log(
    `${slug.padEnd(32)} in=$${(inP * 1e6).toFixed(2)}/M out=$${(outP * 1e6).toFixed(2)}/M  -> ceiling ~${Math.ceil(estUsd * 1e6)} micro-USD ($${estUsd.toFixed(4)})`,
  );
}
