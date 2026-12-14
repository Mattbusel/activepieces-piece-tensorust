import { createPiece } from '@activepieces/pieces-framework';
import { PieceCategory } from '@activepieces/shared';
import { tensorustAuth } from './lib/auth';
import { issueBadge, ownershipExposure, screenBatch, screenBusiness } from './lib/actions/restricted-parties';
import { computeBill, getPrice, listPriceChanges } from './lib/actions/llm-prices';
import { airspaceCheck, ridAnalyze } from './lib/actions/uas';
import { sbomAttest, sbomVerify } from './lib/actions/sbom';
import { checkGrounding, reportRouterUsage, routeModel } from './lib/actions/router';

export { tensorustAuth, validateKeys, keyFor } from './lib/auth';
export { tensorustRequest, TensorustError, BASE_URLS, CHECKOUT_URLS } from './lib/client';

export const tensorust = createPiece({
  displayName: 'Tensorust',
  description:
    'Restricted-party screening, LLM prices, exact bills and model routing, UAS airspace and Remote ID analysis, SBOM attestation.',
  auth: tensorustAuth,
  minimumSupportedRelease: '0.30.0',
  logoUrl: 'https://raw.githubusercontent.com/Mattbusel/activepieces-piece-tensorust/main/logo.svg',
  categories: [PieceCategory.BUSINESS_INTELLIGENCE, PieceCategory.DEVELOPER_TOOLS],
  authors: ['Tensorust'],
  actions: [
    screenBusiness,
    screenBatch,
    ownershipExposure,
    issueBadge,
    getPrice,
    listPriceChanges,
    computeBill,
    airspaceCheck,
    ridAnalyze,
    sbomVerify,
    sbomAttest,
    routeModel,
    checkGrounding,
    reportRouterUsage,
  ],
  triggers: [],
});
