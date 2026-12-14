# @tensorust/piece-tensorust

Activepieces piece for the Tensorust APIs.

| Action | What it does |
| --- | --- |
| Screen Business | Screen one business against US restricted-party lists (DoD 1260H, Section 889, FCC Covered List, UFLPA, BIOSECURE, OFAC) and the companies those parties own: `hit`, `review` or `clear` with reasons |
| Screen Batch | Screen many businesses in one call |
| Get Ownership Exposure | Owned or controlled affiliates under the OFAC 50 Percent Rule and BIS Affiliates Rule |
| Issue Screen Badge | A signed, verifiable screen badge for a business |
| Get Model Price | One LLM's current price and capabilities |
| List Price Changes | The LLM price change log after a cursor |
| Compute Bill | The exact cost of your usage rows against the live price table |
| Check Airspace | Points against live FAA airspace, restrictions, facility maps and TFRs |
| Analyze Remote ID | Fuse Remote ID frames from many receivers into tracks with spoofing and airspace findings |
| Verify SBOM Receipt | Check a release receipt's hash and signature (no key needed) |
| Attest SBOM | Attest a release SBOM and get a signed receipt |

## Install

In Activepieces: **Settings → My Pieces → Install Piece**, package name `@tensorust/piece-tensorust`.

Self-hosted, from GitHub (builds on install): `npm install github:Mattbusel/activepieces-piece-tensorust`, or
build it (`npm ci && npm run build`) and upload the packed archive (`npm pack`) under **Install Piece**.

## Connection

One connection holds a key per Tensorust API; fill in the ones you use. Saving the connection checks each key against the API.

| Field | Get a key |
| --- | --- |
| Restricted Parties API Key | https://tensorust.com/restricted-parties?channel=activepieces |
| LLM Prices API Key | https://prices.tensorust.com/checkout?plan=pro&interval=month&channel=activepieces |
| UAS API Key | https://uas.tensorust.com/api/checkout?plan=pro&channel=activepieces |
| SBOM Attest API Key | https://sbom.tensorust.com/api/checkout?product=sbom&plan=pro&channel=activepieces |

## Develop

```bash
npm install
npm run build
npm test
```

Built against `@activepieces/pieces-framework` 0.32.0 (`minimumSupportedRelease` 0.30.0).

## License

MIT, Tensorust LLC.
