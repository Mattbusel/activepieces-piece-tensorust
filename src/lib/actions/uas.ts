import { createAction, Property } from '@activepieces/pieces-framework';
import { tensorustAuth, keyFor } from '../auth';
import { asJson, tensorustRequest } from '../client';

export const airspaceCheck = createAction({
  auth: tensorustAuth,
  name: 'airspace_check',
  displayName: 'Check Airspace',
  description: 'Check points against live FAA airspace, restrictions, facility maps and TFRs.',
  aiMetadata: { description: 'Checks lat/lon points (optional alt_m MSL, height_m AGL) against live FAA airspace and TFRs.', idempotent: true },
  props: {
    points: Property.Json({
      displayName: 'Points',
      description: 'JSON array of {"lat", "lon", "alt_m"?, "height_m"?, "t_ms"?}.',
      required: true,
      defaultValue: [{ lat: 38.8977, lon: -77.0365, alt_m: 60 }],
    }),
  },
  async run({ auth, propsValue }) {
    const points = asJson(propsValue.points, 'Points');
    if (!Array.isArray(points)) throw new Error('Points must be a JSON array');
    return tensorustRequest('uas', keyFor('uas', auth), { method: 'POST', path: '/api/v1/airspace/check', body: { points } });
  },
});

export const ridAnalyze = createAction({
  auth: tensorustAuth,
  name: 'rid_analyze',
  displayName: 'Analyze Remote ID',
  description: 'Fuse Remote ID records from many receivers: tracks, spoofing, airspace, Part 89 and incidents.',
  aiMetadata: { description: 'Analyzes Remote ID frames ({records, receivers?, options?}) into tracks with spoofing and airspace findings.', idempotent: false },
  props: {
    body: Property.Json({
      displayName: 'Request Body',
      description: 'JSON with "records" (Remote ID frames), optional "receivers" and "options".',
      required: true,
      defaultValue: { records: [], options: { airspace: true, history: false } },
    }),
  },
  async run({ auth, propsValue }) {
    return tensorustRequest('uas', keyFor('uas', auth), {
      method: 'POST',
      path: '/api/v1/rid/analyze',
      body: asJson(propsValue.body, 'Request Body'),
    });
  },
});
