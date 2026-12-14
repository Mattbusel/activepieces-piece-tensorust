const { test } = require('node:test');
const assert = require('node:assert/strict');
const { tensorust, validateKeys } = require('../dist/src/index.js');

const auth = { type: 'CUSTOM_AUTH', props: { feedApiKey: 'k_feed', pricesApiKey: 'k_prices', uasApiKey: 'k_uas', sbomApiKey: 'k_sbom', routerApiKey: 'trk_router' } };

function withFetch(status, body, fn) {
	const seen = [];
	const orig = globalThis.fetch;
	globalThis.fetch = async (url, init) => {
		seen.push({ url, init });
		return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
	};
	return fn(seen).finally(() => (globalThis.fetch = orig));
}

const action = (name) => tensorust.getAction(name);

const cases = [
	['screen_business', { name: 'Huawei Technologies', country: 'CN' }, 'GET', 'https://feed.tensorust.com/v1/screen?name=Huawei+Technologies&country=CN', 'k_feed'],
	['screen_batch', { entities: '[{"name":"Acme"}]' }, 'POST', 'https://feed.tensorust.com/v1/screen/batch', 'k_feed', { entities: [{ name: 'Acme' }] }],
	['ownership_exposure', { name: 'Huawei' }, 'GET', 'https://feed.tensorust.com/v1/exposure?name=Huawei', 'k_feed'],
	['issue_badge', { name: 'Acme', country: 'US' }, 'POST', 'https://feed.tensorust.com/v1/badge', 'k_feed', { name: 'Acme', country: 'US' }],
	['get_price', { provider: 'openai', model: 'gpt-4o' }, 'GET', 'https://prices.tensorust.com/v1/prices/openai/gpt-4o', 'k_prices'],
	['list_price_changes', { limit: 2 }, 'GET', 'https://prices.tensorust.com/v1/changes?limit=2', 'k_prices'],
	['compute_bill', { usage: [{ model: 'gpt-4o', input_tokens: 1 }] }, 'POST', 'https://prices.tensorust.com/v1/bill', 'k_prices', { usage: [{ model: 'gpt-4o', input_tokens: 1 }] }],
	['airspace_check', { points: [{ lat: 1, lon: 2 }] }, 'POST', 'https://uas.tensorust.com/api/v1/airspace/check', 'k_uas', { points: [{ lat: 1, lon: 2 }] }],
	['rid_analyze', { body: { records: [] } }, 'POST', 'https://uas.tensorust.com/api/v1/rid/analyze', 'k_uas', { records: [] }],
	['sbom_verify', { receipt: { receipt: {} } }, 'POST', 'https://sbom.tensorust.com/api/sbom/verify', 'k_sbom', { receipt: {} }],
	['sbom_attest', { project: 'acme/api', release: '1.0.0', sbom: { bomFormat: 'CycloneDX' } }, 'POST', 'https://sbom.tensorust.com/api/sbom/attest?project=acme%2Fapi&release=1.0.0', 'k_sbom', { bomFormat: 'CycloneDX' }],
	['route_model', { prompt: 'What is 2+2?', models: ['openai/gpt-4o', 'openai/gpt-4o-mini'] }, 'POST', 'https://router.tensorust.com/v1/route', 'trk_router', { prompt: 'What is 2+2?', models: ['openai/gpt-4o', 'openai/gpt-4o-mini'] }],
	['check_grounding', { source: 'Revenue was $5M.', answer: 'Revenue was $7M.' }, 'POST', 'https://router.tensorust.com/v1/grounding', 'trk_router', { source: 'Revenue was $5M.', answer: 'Revenue was $7M.' }],
	['report_router_usage', { decisionId: 'dec_1', inputTokens: 10, outputTokens: 5 }, 'POST', 'https://router.tensorust.com/v1/usage', 'trk_router', { decision_id: 'dec_1', input_tokens: 10, output_tokens: 5 }],
];

test('piece exposes all 14 actions', () => {
	assert.equal(Object.keys(tensorust.actions()).length, 14);
});

for (const [name, propsValue, method, url, key, body] of cases) {
	test(`${name} -> ${method} ${url}`, () =>
		withFetch(200, { ok: true }, async (seen) => {
			const out = await action(name).run({ auth, propsValue });
			assert.deepEqual(out, { ok: true });
			assert.equal(seen[0].init.method, method);
			assert.equal(seen[0].url, url);
			assert.equal(seen[0].init.headers.authorization, `Bearer ${key}`);
			if (body) assert.deepEqual(JSON.parse(seen[0].init.body), body);
		}));
}

test('missing product key is a clear error with the plan link', async () => {
	await assert.rejects(
		action('get_price').run({ auth: { props: { feedApiKey: 'k' } }, propsValue: { provider: 'a', model: 'b' } }),
		/pricesApiKey.*channel=activepieces/,
	);
});

test('sbom verify works without a key', () =>
	withFetch(200, { valid: false }, async (seen) => {
		await action('sbom_verify').run({ auth: { props: {} }, propsValue: { receipt: {} } });
		assert.equal(seen[0].init.headers.authorization, undefined);
	}));

test('API errors carry status and body', () =>
	withFetch(401, { error: 'invalid API key' }, async () => {
		await assert.rejects(action('get_price').run({ auth, propsValue: { provider: 'a', model: 'b' } }), (e) => e.status === 401 && e.body.error === 'invalid API key');
	}));

test('validateKeys: needs one key; reports a bad one', async () => {
	assert.equal((await validateKeys({})).valid, false);
	await withFetch(401, { error: 'invalid API key' }, async () => {
		const r = await validateKeys({ pricesApiKey: 'bad' });
		assert.equal(r.valid, false);
		assert.match(r.error, /pricesApiKey/);
	});
	await withFetch(200, {}, async (seen) => {
		assert.deepEqual(await validateKeys({ uasApiKey: 'good' }), { valid: true });
		assert.equal(seen[0].url, 'https://uas.tensorust.com/api/v1/me');
	});
});
