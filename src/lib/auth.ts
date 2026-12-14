import { PieceAuth } from '@activepieces/pieces-framework';
import { CHECKOUT_URLS, KEY_CHECK_PATHS, type Product, tensorustRequest } from './client';

export const tensorustAuth = PieceAuth.CustomAuth({
  displayName: 'Tensorust API keys',
  description: `Each Tensorust API has its own key. Fill in the keys for the products you use.

- Restricted parties: ${CHECKOUT_URLS.feed}
- LLM prices: ${CHECKOUT_URLS.prices}
- UAS: ${CHECKOUT_URLS.uas}
- SBOM Attest: ${CHECKOUT_URLS.sbom}
- Spend Router: ${CHECKOUT_URLS.router}`,
  required: true,
  props: {
    feedApiKey: PieceAuth.SecretText({
      displayName: 'Restricted Parties API Key',
      description: 'Key for screening, exposure and badges (starts with urp_).',
      required: false,
    }),
    pricesApiKey: PieceAuth.SecretText({
      displayName: 'LLM Prices API Key',
      description: 'Key for prices, change log and bills.',
      required: false,
    }),
    uasApiKey: PieceAuth.SecretText({
      displayName: 'UAS API Key',
      description: 'Key for airspace checks and Remote ID analysis.',
      required: false,
    }),
    sbomApiKey: PieceAuth.SecretText({
      displayName: 'SBOM Attest API Key',
      description: 'Key for SBOM attestation. Receipt verification needs no key.',
      required: false,
    }),
    routerApiKey: PieceAuth.SecretText({
      displayName: 'Spend Router API Key',
      description: 'Key for model routing and grounding checks (starts with trk_). Without it, routing and grounding run as a rate-limited demo.',
      required: false,
    }),
  },
  validate: async ({ auth }) => {
    const a = auth as unknown as { props?: Record<string, unknown> } & Record<string, unknown>;
    return validateKeys(a.props ?? a);
  },
});

const PROP_FOR: Record<Product, string> = {
  feed: 'feedApiKey',
  prices: 'pricesApiKey',
  uas: 'uasApiKey',
  sbom: 'sbomApiKey',
  router: 'routerApiKey',
};

/** Checks every key that was filled in against an authenticated read-only endpoint. */
export async function validateKeys(
  props: Record<string, unknown>,
  fetchImpl: typeof fetch = fetch,
): Promise<{ valid: true } | { valid: false; error: string }> {
  const given = (Object.keys(PROP_FOR) as Product[]).filter((p) => typeof props[PROP_FOR[p]] === 'string' && props[PROP_FOR[p]]);
  if (given.length === 0) return { valid: false, error: 'Enter at least one Tensorust API key.' };
  for (const product of given) {
    try {
      await tensorustRequest(product, props[PROP_FOR[product]] as string, { method: 'GET', path: KEY_CHECK_PATHS[product] }, fetchImpl);
    } catch (e) {
      return { valid: false, error: `${PROP_FOR[product]}: ${(e as Error).message}` };
    }
  }
  return { valid: true };
}

/** Returns the key for a product from the connection, or throws a clear error. */
export function keyFor(product: Product, auth: unknown, optional = false): string | undefined {
  const props = ((auth as { props?: Record<string, unknown> })?.props ?? auth) as Record<string, unknown> | undefined;
  const key = props?.[PROP_FOR[product]];
  if (typeof key === 'string' && key) return key;
  if (optional) return undefined;
  throw new Error(`This action needs the ${PROP_FOR[product]} field of the Tensorust connection. Get a key: ${CHECKOUT_URLS[product]}`);
}
