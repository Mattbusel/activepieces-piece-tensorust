import { createAction, Property } from '@activepieces/pieces-framework';
import { tensorustAuth, keyFor } from '../auth';
import { asJson, tensorustRequest } from '../client';

export const sbomVerify = createAction({
  auth: tensorustAuth,
  name: 'sbom_verify',
  displayName: 'Verify SBOM Receipt',
  description: "Verify a release receipt's hash and signature.",
  aiMetadata: { description: 'Verifies a signed SBOM release receipt; returns valid true/false.', idempotent: true },
  props: {
    receipt: Property.Json({ displayName: 'Receipt', description: 'The receipt JSON, or {"receipt": {...}}.', required: true }),
  },
  async run({ auth, propsValue }) {
    return tensorustRequest('sbom', keyFor('sbom', auth, true), {
      method: 'POST',
      path: '/api/sbom/verify',
      body: asJson(propsValue.receipt, 'Receipt'),
    });
  },
});

export const sbomAttest = createAction({
  auth: tensorustAuth,
  name: 'sbom_attest',
  displayName: 'Attest SBOM',
  description: 'Attest a release SBOM (CycloneDX or SPDX JSON) and get a signed receipt.',
  aiMetadata: { description: 'Attests a release SBOM for a project and release; returns a signed receipt.', idempotent: false },
  props: {
    project: Property.ShortText({ displayName: 'Project', description: 'e.g. acme/api', required: true }),
    release: Property.ShortText({ displayName: 'Release', description: 'e.g. 1.4.0', required: true }),
    sbom: Property.Json({ displayName: 'SBOM', description: 'CycloneDX or SPDX JSON document.', required: true }),
  },
  async run({ auth, propsValue }) {
    return tensorustRequest('sbom', keyFor('sbom', auth), {
      method: 'POST',
      path: '/api/sbom/attest',
      query: { project: propsValue.project, release: propsValue.release },
      body: asJson(propsValue.sbom, 'SBOM'),
    });
  },
});
