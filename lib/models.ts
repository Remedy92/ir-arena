/**
 * A blind label shown in place of a model's identity (A, B, C, … and, beyond
 * the alphabet, AA, AB, …). Generalized from the original fixed A–D union so
 * the arena can compare any number of selected models.
 */
export type BlindLabel = string;

export interface ModelConfig {
  id: string;
  label: string;
  slug: string;
  provider: string;
  dotColor: string;
  substituted?: boolean;
  footnote?: string;
  /**
   * Premium "top tier" arm whose per-token price is high enough to draw down the
   * wallet several times faster than the rest of the catalog. Flagged in the
   * picker so users choose it deliberately. Threshold: output ≥ $10/M tokens
   * (GPT-6.2 Sol and Claude Sonnet 5.5, both $10; the next model, Grok 4.7, is
   * $6). Static product designation, kept in sync with gateway pricing by hand —
   * see `scripts/dump-pricing.mjs` for current per-token rates.
   */
  highCost?: boolean;
}

/**
 * Curated catalog of models offered in the picker. Every slug is a real entry
 * in the installed AI Gateway `GatewayModelId` union — the server whitelist
 * (`isKnownModelSlug`) is derived from this list, so the gateway is never an
 * open proxy.
 */
export const MODEL_CATALOG: ModelConfig[] = [
  {
    id: 'gpt-6-luna',
    label: 'GPT-6 Luna',
    slug: 'openai/gpt-6-luna',
    provider: 'OpenAI',
    dotColor: '#10A37F',
  },
  {
    id: 'gpt-6.2-sol',
    label: 'GPT-6.2 Sol',
    slug: 'openai/gpt-6.2-sol',
    provider: 'OpenAI',
    dotColor: '#10A37F',
    highCost: true,
  },
  {
    id: 'claude-haiku-5.5',
    label: 'Claude Haiku 5.5',
    slug: 'anthropic/claude-haiku-5.5',
    provider: 'Anthropic',
    dotColor: '#D97757',
  },
  {
    id: 'claude-sonnet-5.5',
    label: 'Claude Sonnet 5.5',
    slug: 'anthropic/claude-sonnet-5.5',
    provider: 'Anthropic',
    dotColor: '#D97757',
    highCost: true,
  },
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen',
    slug: 'google/gemini-4-hydrogen',
    provider: 'Google',
    dotColor: '#4285F4',
  },
  {
    id: 'gemma-4-31b',
    label: 'Gemma 4 31B',
    slug: 'google/gemma-4-31b-it',
    provider: 'Google',
    dotColor: '#34A853',
    substituted: true,
    footnote:
      'MedGemma unavailable via gateway — this arm uses Gemma 4 31B and should not be analyzed as MedGemma',
  },
  {
    id: 'grok-4.7',
    label: 'Grok 4.7',
    slug: 'spacexai/grok-4.7',
    provider: 'xAI',
    dotColor: '#1DA1F2',
  },
  {
    id: 'mistral-large-4',
    label: 'Mistral Large 4',
    slug: 'mistral/mistral-large-4',
    provider: 'Mistral',
    dotColor: '#FA520F',
  },
  {
    id: 'glm-5.3-flash',
    label: 'GLM 5.3 Flash',
    slug: 'zai/glm-5.3-flash',
    provider: 'Z.ai',
    dotColor: '#D946EF',
  },
  {
    id: 'qwen3.8-flash',
    label: 'Qwen 3.8 Flash',
    slug: 'alibaba/qwen3.8-flash',
    provider: 'Alibaba',
    dotColor: '#FF6A00',
  },
  {
    id: 'deepseek-v4.1-flash',
    label: 'DeepSeek V4.1 Flash',
    slug: 'deepseek/deepseek-v4.1-flash',
    provider: 'DeepSeek',
    dotColor: '#6B4FBB',
  },
  {
    id: 'minimax-m3.1-flash',
    label: 'MiniMax M3.1 Flash',
    slug: 'minimax/minimax-m3.1-flash',
    provider: 'MiniMax',
    dotColor: '#0F766E',
  },
  {
    id: 'muse-ember',
    label: 'Muse Ember',
    slug: 'meta/muse-ember',
    provider: 'Meta',
    dotColor: '#0866FF',
  },
];

/**
 * Default comparison: a cost-conscious, provider-diverse spread that a brand-new
 * user can run inside the starter wallet. All four are verified to stream
 * schema-valid triage on both the starter and tough tiers (see
 * `scripts/probe-cheap.mjs`). The premium frontier arms (GPT-6.2 Sol, Claude
 * Sonnet 5.5 — flagged `highCost`) are intentionally NOT defaults: at the worst-case
 * reservation they alone can exceed the wallet, so users opt into them.
 */
export const DEFAULT_MODEL_IDS: string[] = [
  'gpt-6-luna',
  'claude-haiku-5.5',
  'gemini-4-hydrogen',
  'deepseek-v4.1-flash',
];

export const MODEL_SLUGS = MODEL_CATALOG.map((model) => model.slug);

export function getModelBySlug(slug: string): ModelConfig | undefined {
  return MODEL_CATALOG.find((model) => model.slug === slug);
}

export function getModelById(id: string): ModelConfig | undefined {
  return MODEL_CATALOG.find((model) => model.id === id);
}

export function defaultSelectedModels(): ModelConfig[] {
  return DEFAULT_MODEL_IDS.map((id) => getModelById(id)).filter(
    (model): model is ModelConfig => model !== undefined,
  );
}

export function isKnownModelSlug(slug: string): boolean {
  return MODEL_SLUGS.includes(slug);
}

export function hasSubstitutionFootnote(model: ModelConfig): boolean {
  return model.substituted === true && typeof model.footnote === 'string';
}

export function isHighCostModel(model: ModelConfig): boolean {
  return model.highCost === true;
}

/**
 * Spreadsheet-style label for a slot index: 0→A, 25→Z, 26→AA, 27→AB, …
 * Correct for any non-negative integer; in practice only A–L are used.
 */
export function labelFromIndex(index: number): BlindLabel {
  let n = index;
  let label = '';
  do {
    label = String.fromCharCode(65 + (n % 26)) + label;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return label;
}

export function labelsForCount(count: number): BlindLabel[] {
  return Array.from({ length: count }, (_, index) => labelFromIndex(index));
}
