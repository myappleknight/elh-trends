# elh-trends (Python)

Client for the [ELH Taiwan Trending Topics API](https://api.easylifehub.net/trends/). No dependencies.
台灣熱門話題 API 的 Python 套件，不需要任何相依套件。

```bash
pip install elh-trends
```

```python
from elh_trends import TrendsClient

c = TrendsClient(api_key="trd_...")   # or set ELH_TRENDS_KEY
for t in c.trends(period=7, limit=10)["items"]:
    print(t["rank"], t["term"], t["sources"], t["articles"])

c.charts("music")                     # music, drama-tv, drama-film, ai-drama
c.topic_history("<topic id>", days=30)
c.classify("台積電法說會")
print(c.last_quota_remaining)
```

No key yet? `TrendsClient().new_trial_key()` gives a free 3-day key with 30 requests.

## Pay per request (x402)

Without a key, paid endpoints answer HTTP 402 with x402 payment terms (USDC on Base, from 0.005 USDC).
Catch `PaymentRequired` to read them, or pass `x402_signer` to pay automatically. See `examples/x402/`.

Errors raise `TrendsError` with `status`, `code`, `message` and `request_id`.
