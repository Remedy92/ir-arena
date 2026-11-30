import { describe, expect, it } from 'vitest';

import { defaultSelectedModels } from './models';
import { parseSelection } from './use-selected-models';

const ids = (raw: string | null) => parseSelection(raw).map((model) => model.id);
const defaults = defaultSelectedModels().map((model) => model.id);

describe('parseSelection', () => {
  it('uses defaults on first visit', () => {
    expect(ids(null)).toEqual(defaults);
  });

  it('falls back to defaults when retired models leave fewer than two', () => {
    const stale = ['gpt-5.4-mini', 'gemini-3.5-flash', 'gemma-4-31b', 'deepseek-v4-pro'];
    expect(ids(JSON.stringify(stale))).toEqual(defaults);
  });

  it('keeps surviving models when at least two remain', () => {
    const mixed = ['gpt-5.5', 'gpt-6-luna', 'gemma-4-31b'];
    expect(ids(JSON.stringify(mixed))).toEqual(['gpt-6-luna', 'gemma-4-31b']);
  });

  it('keeps a deliberate single-model selection', () => {
    expect(ids(JSON.stringify(['gpt-6-luna']))).toEqual(['gpt-6-luna']);
  });
});
