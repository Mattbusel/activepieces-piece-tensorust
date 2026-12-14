// Live, read-only check against production through the built piece's action run() functions.
const { tensorust, tensorustAuth } = require('../dist/src/index.js');
const props = {
	feedApiKey: process.env.TENSORUST_FEED_API_KEY,
	pricesApiKey: process.env.TENSORUST_PRICES_API_KEY,
	uasApiKey: process.env.TENSORUST_UAS_API_KEY,
};
const auth = { type: 'CUSTOM_AUTH', props };
const run = (name, propsValue) => tensorust.getAction(name).run({ auth, propsValue });
(async () => {
	const meta = tensorust.metadata();
	console.log('metadata ok:', meta.displayName, Object.keys(meta.actions).length, 'actions');
	console.log('auth validate:', JSON.stringify(await tensorustAuth.validate({ auth: props, server: {} })));
	console.log('auth validate bad key:', JSON.stringify(await tensorustAuth.validate({ auth: { pricesApiKey: 'bad_key' }, server: {} })));
	let r = await run('screen_business', { name: 'Huawei Technologies' });
	console.log('screen_business ->', r.results[0].decision, r.results[0].reasons.length, 'reasons');
	r = await run('ownership_exposure', { name: 'Huawei' });
	console.log('ownership_exposure ->', r.release, JSON.stringify(r.graph.covered));
	r = await run('get_price', { provider: 'openai', model: 'gpt-4o' });
	console.log('get_price ->', r.model.input, r.model.output, r.model.unit);
	r = await run('list_price_changes', { limit: 2 });
	console.log('list_price_changes ->', r.events.length, 'events, next_cursor', r.next_cursor);
	r = await run('airspace_check', { points: [{ lat: 38.8977, lon: -77.0365, alt_m: 60 }] });
	console.log('airspace_check ->', r.hits.map((h) => h.code).join(','));
	r = await run('sbom_verify', { receipt: { receipt: { body: { project: 'x' }, hash: '00', signature: 'AA==', public_key: 'AA==' } } });
	console.log('sbom_verify ->', JSON.stringify(r));
})().catch((e) => {
	console.error('LIVE FAIL', e.message);
	process.exit(1);
});
