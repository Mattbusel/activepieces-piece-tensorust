import { createAction, Property } from '@activepieces/pieces-framework';
import { tensorustAuth, keyFor } from '../auth';
import { asJson, tensorustRequest } from '../client';

export const screenBusiness = createAction({
  auth: tensorustAuth,
  name: 'screen_business',
  displayName: 'Screen Business',
  description: 'Screen one business against US restricted-party lists: hit, review or clear with reasons.',
  aiMetadata: {
    description:
      'Screens one business name against US restricted-party lists (DoD 1260H, Section 889, FCC Covered List, UFLPA, BIOSECURE, OFAC) and owned affiliates. Returns decision hit/review/clear with reasons.',
    idempotent: true,
  },
  props: {
    name: Property.ShortText({ displayName: 'Business Name', description: 'Legal or trading name.', required: true }),
    country: Property.ShortText({ displayName: 'Country', description: 'ISO 3166-1 alpha-2 registration country.', required: false }),
    as_of: Property.ShortText({ displayName: 'As Of', description: 'YYYY-MM-DD; default today.', required: false }),
    reference: Property.ShortText({ displayName: 'Reference', description: 'Your own ID, echoed back.', required: false }),
  },
  async run({ auth, propsValue }) {
    return tensorustRequest('feed', keyFor('feed', auth), {
      method: 'GET',
      path: '/v1/screen',
      query: { name: propsValue.name, country: propsValue.country, as_of: propsValue.as_of, reference: propsValue.reference },
    });
  },
});

export const screenBatch = createAction({
  auth: tensorustAuth,
  name: 'screen_batch',
  displayName: 'Screen Batch',
  description: 'Screen many businesses in one call.',
  aiMetadata: { description: 'Screens a list of businesses ({name, country?, reference?}) in one call.', idempotent: true },
  props: {
    entities: Property.Json({
      displayName: 'Entities',
      description: 'JSON array of {"name": "...", "country": "US", "reference": "..."}.',
      required: true,
      defaultValue: [{ name: 'Acme Supply LLC', country: 'US' }],
    }),
    threshold: Property.Number({ displayName: 'Threshold', description: 'Match threshold 0.80-1.', required: false }),
  },
  async run({ auth, propsValue }) {
    const entities = asJson(propsValue.entities, 'Entities');
    if (!Array.isArray(entities)) throw new Error('Entities must be a JSON array');
    return tensorustRequest('feed', keyFor('feed', auth), {
      method: 'POST',
      path: '/v1/screen/batch',
      query: { threshold: propsValue.threshold },
      body: { entities },
    });
  },
});

export const ownershipExposure = createAction({
  auth: tensorustAuth,
  name: 'ownership_exposure',
  displayName: 'Get Ownership Exposure',
  description: 'Owned or controlled affiliates under the OFAC 50 Percent Rule and BIS Affiliates Rule.',
  aiMetadata: { description: 'Returns ownership exposure for a business name or entity id.', idempotent: true },
  props: {
    name: Property.ShortText({ displayName: 'Business Name', required: false }),
    entity_id: Property.ShortText({ displayName: 'Entity ID', description: 'Entity id from a screen result.', required: false }),
  },
  async run({ auth, propsValue }) {
    if (!propsValue.name && !propsValue.entity_id) throw new Error('Enter a business name or an entity ID');
    return tensorustRequest('feed', keyFor('feed', auth), {
      method: 'GET',
      path: '/v1/exposure',
      query: { name: propsValue.name, entity_id: propsValue.entity_id },
    });
  },
});

export const issueBadge = createAction({
  auth: tensorustAuth,
  name: 'issue_badge',
  displayName: 'Issue Screen Badge',
  description: 'Issue a verifiable screen badge for a business.',
  aiMetadata: { description: 'Screens a business and issues a signed, verifiable badge URL.', idempotent: false },
  props: {
    name: Property.ShortText({ displayName: 'Business Name', required: true }),
    country: Property.ShortText({ displayName: 'Country', description: 'ISO 3166-1 alpha-2.', required: false }),
  },
  async run({ auth, propsValue }) {
    return tensorustRequest('feed', keyFor('feed', auth), {
      method: 'POST',
      path: '/v1/badge',
      body: propsValue.country ? { name: propsValue.name, country: propsValue.country } : { name: propsValue.name },
    });
  },
});
