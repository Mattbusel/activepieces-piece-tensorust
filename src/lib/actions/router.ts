import { createAction, Property } from '@activepieces/pieces-framework';
import { tensorustAuth, keyFor } from '../auth';
import { tensorustRequest } from '../client';

export const routeModel = createAction({
  auth: tensorustAuth,
  name: 'route_model',
  displayName: 'Route Prompt to Cheapest Model',
  description: 'Pick the cheapest LLM predicted to answer this prompt as well as your baseline model.',
  aiMetadata: {
    description:
      'Returns the chosen model id (with OpenRouter, Vercel, LiteLLM, Bedrock and Cloudflare ids), the estimated saving and each candidate model with predicted quality and cost.',
    idempotent: true,
  },
  props: {
    prompt: Property.LongText({ displayName: 'Prompt', required: true }),
    models: Property.Array({ displayName: 'Candidate Models', description: 'Model ids, e.g. openai/gpt-4o-mini. Leave empty for every model cheaper than the baseline.', required: false }),
    baseline: Property.ShortText({ displayName: 'Baseline Model', description: 'The model you would otherwise call.', required: false, defaultValue: 'openai/gpt-4o' }),
    requestHash: Property.ShortText({ displayName: 'Request Hash', description: 'Your own id for this request, to report usage by hash later.', required: false }),
  },
  async run({ auth, propsValue }) {
    const models = (propsValue.models ?? []).map((m) => String(m).trim()).filter(Boolean);
    return tensorustRequest('router', keyFor('router', auth, true), {
      method: 'POST',
      path: '/v1/route',
      body: {
        prompt: propsValue.prompt,
        ...(models.length ? { models } : {}),
        ...(propsValue.baseline ? { baseline: propsValue.baseline } : {}),
        ...(propsValue.requestHash ? { request_hash: propsValue.requestHash } : {}),
      },
    });
  },
});

export const checkGrounding = createAction({
  auth: tensorustAuth,
  name: 'check_grounding',
  displayName: 'Check Answer Grounding',
  description: 'Flag an answer that states numbers or names its source does not contain.',
  aiMetadata: { description: 'Returns hallucination_probability, flagged and the unsupported numbers and names in the answer.', idempotent: true },
  props: {
    source: Property.LongText({ displayName: 'Source', description: 'The documents, RAG context or tool output the answer should rest on.', required: true }),
    answer: Property.LongText({ displayName: 'Answer', required: true }),
    question: Property.ShortText({ displayName: 'Question', required: false }),
  },
  async run({ auth, propsValue }) {
    return tensorustRequest('router', keyFor('router', auth, true), {
      method: 'POST',
      path: '/v1/grounding',
      body: { source: propsValue.source, answer: propsValue.answer, ...(propsValue.question ? { question: propsValue.question } : {}) },
    });
  },
});

export const reportRouterUsage = createAction({
  auth: tensorustAuth,
  name: 'report_router_usage',
  displayName: 'Report Routed Call Usage',
  description: 'Record the tokens a routed call used; returns the measured savings.',
  props: {
    decisionId: Property.ShortText({ displayName: 'Decision ID', description: 'decision_id from Route Prompt to Cheapest Model.', required: true }),
    inputTokens: Property.Number({ displayName: 'Input Tokens', required: true }),
    outputTokens: Property.Number({ displayName: 'Output Tokens', required: true }),
  },
  async run({ auth, propsValue }) {
    return tensorustRequest('router', keyFor('router', auth), {
      method: 'POST',
      path: '/v1/usage',
      body: { decision_id: propsValue.decisionId, input_tokens: propsValue.inputTokens, output_tokens: propsValue.outputTokens },
    });
  },
});
