# elh-trends (JavaScript)

Client for the [ELH Taiwan Trending Topics API](https://api.easylifehub.net/trends/). No dependencies; Node 18+, Deno, Bun, browsers.
台灣熱門話題 API 的 JavaScript 套件。

```bash
npm install elh-trends
```

```js
import { TrendsClient } from 'elh-trends';
const c = new TrendsClient({ apiKey: 'trd_...' });   // or ELH_TRENDS_KEY
const { items } = await c.trends({ period: 7, limit: 10 });
await c.charts('music');
console.log(c.last.quotaRemaining);
```

## Pay per request (x402)

Pass a paying fetch from the official x402 client and skip the API key:

```js
import { wrapFetchWithPayment, x402Client } from '@x402/fetch';
import { registerExactEvmScheme } from '@x402/evm/exact/client';
import { privateKeyToAccount } from 'viem/accounts';

const client = new x402Client();
registerExactEvmScheme(client, { signer: privateKeyToAccount(process.env.PAYER_KEY) });
const c = new TrendsClient({ fetch: wrapFetchWithPayment(fetch, client) });
await c.trends();          // pays 0.005 USDC on Base
console.log(c.last.paymentResponse);
```
