import { createAction, Property } from '@activepieces/pieces-framework';
import { tensorustAuth, keyFor } from '../auth';
import { asJson, tensorustRequest } from '../client';

export const getPrice = createAction({
  auth: tensorustAuth,
  name: 'get_price',
  displayName: 'Get Model Price',
  description: "One model's current price and capabilities.",
  aiMetadata: { description: 'Returns the current USD per 1M token prices for one LLM (provider + model).', idempotent: true },
  props: {
    provider: Property.ShortText({ displayName: 'Provider', description: 'e.g. openai, anthropic, google', required: true, defaultValue: 'openai' }),
    model: Property.ShortText({ displayName: 'Model', description: 'Model ID or alias, e.g. gpt-4o', required: true, defaultValue: 'gpt-4o' }),
  },
  async run({ auth, propsValue }) {
    return tensorustRequest('prices', keyFor('prices', auth), {
      method: 'GET',
      path: `/v1/prices/${encodeURIComponent(propsValue.provider)}/${encodeURIComponent(propsValue.model)}`,
    });
  },
});

export const listPriceChanges = createAction({
  auth: tensorustAuth,
  name: 'list_price_changes',
  displayName: 'List Price Changes',
  description: 'Price change log after a cursor.',
  aiMetadata: { description: 'Lists LLM price change events after a cursor; pass next_cursor to continue.', idempotent: true },
  props: {
    cursor: Property.Number({ displayName: 'Cursor', description: 'Events after this sequence number.', required: false }),
    limit: Property.Number({ displayName: 'Limit', required: false, defaultValue: 50 }),
    provider: Property.ShortText({ displayName: 'Provider', required: false }),
    model: Property.ShortText({ displayName: 'Model', required: false }),
  },
  async run({ auth, propsValue }) {
    return tensorustRequest('prices', keyFor('prices', auth), {
      method: 'GET',
      path: '/v1/changes',
      query: { cursor: propsValue.cursor, limit: propsValue.limit, provider: propsValue.provider, model: propsValue.model },
    });
  },
});

export const computeBill = createAction({
  auth: tensorustAuth,
  name: 'compute_bill',
  displayName: 'Compute Bill',
  description: 'Price usage rows exactly against the live price table.',
  aiMetadata: { description: 'Computes the exact USD cost of LLM usage rows (model, input_tokens, output_tokens, ...).', idempotent: true },
  props: {
    usage: Property.Json({
      displayName: 'Usage',
      description: 'JSON array of usage rows, or {"usage": [...]}, {"csv": "..."} or a provider usage export.',
      required: true,
      defaultValue: [{ model: 'gpt-4o', input_tokens: 1000000, output_tokens: 100000 }],
    }),
    period_days: Property.Number({ displayName: 'Period Days', required: false }),
  },
  async run({ auth, propsValue }) {
    const usage = asJson(propsValue.usage, 'Usage');
    return tensorustRequest('prices', keyFor('prices', auth), {
      method: 'POST',
      path: '/v1/bill',
      query: { period_days: propsValue.period_days },
      body: Array.isArray(usage) ? { usage } : usage,
    });
  },
});
