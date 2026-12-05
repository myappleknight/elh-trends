# x402 pay-per-request · x402 按次付費

No account, no API key. An agent pays in USDC on Base for each request.
不用註冊、不用金鑰，AI 代理人每次呼叫用 Base 鏈上的 USDC 付款。

| Tier | USDC | Endpoints |
|---|---|---|
| Light 輕量 | 0.005 | `/v1/trends` (today, ≤ 7 days, ≤ 20 items), `/v1/topics/search` |
| Standard 標準 | 0.01 | other `/v1/trends`, topic history, related, `/v1/classify`, past charts |
| Advanced 進階 | 0.02 | `/v1/overview` |

Live terms: `GET https://api.easylifehub.net/trends/v1/x402` · `/.well-known/x402.json`

- Network: Base mainnet `eip155:8453`, Circle USDC `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`
- Pay to: `0x485A1D8351856c93FA7F42c5da9666B1382f5395`
- Protocol: x402 v2, scheme `exact` (EIP-3009). Headers `PAYMENT-REQUIRED` → `PAYMENT-SIGNATURE` → `PAYMENT-RESPONSE`.
- Each signed authorization works once. If settlement fails, no data is served and nothing is charged.

## Node

```bash
npm install @x402/fetch @x402/evm viem
PAYER_KEY=0x... node pay.mjs
```

Use a wallet that holds only a few cents of USDC. Never commit its private key.
請用只放少量 USDC 的錢包，私鑰不要放進程式碼或 GitHub。
