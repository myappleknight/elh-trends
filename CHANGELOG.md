# Changelog

## 2026-12-05
- x402 pay-per-request on Base mainnet (USDC): 0.005 / 0.01 / 0.02 per request. `GET /v1/x402`, `/.well-known/x402.json`. Example in `examples/x402`.
- Python and JavaScript SDKs (`sdk/python`, `sdk/js`), zero dependencies.
- MCP server 1.1.0: `trends_charts`, `trends_pricing`, `trends_status` (11 tools).
- `x-request-id` on every response; `/status`, `/privacy`, `/terms`.

## 2026-11-30
- Charts: Taiwan music, TV series, films (weekly since 2021) and AI-generated short dramas. `GET /v1/charts`.
- More sources; trial keys sent by email after purchase.

## 2026-11-28
- First release: ranking, topic history, related topics, classifier, county map. MCP server 1.0.0.
