# Security

Report vulnerabilities to **support@easylifehub.net** with "Security" in the subject. Please do not open a public issue. We reply within 7 days.

- This repository holds only the client, MCP server, SDKs and examples. No keys, secrets or server code.
- API keys are stored hashed on the server. Payments do not pass card data through this service.
- x402: each payment authorization is accepted once; unknown settlement means no data and no second charge.
- Never put a wallet private key or API key in code, issues or pull requests.
