"""ELH Taiwan Trending Topics API client. Zero dependencies (standard library only)."""
from __future__ import annotations

import base64
import json
import os
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Callable, Optional

__version__ = "0.1.0"
__all__ = ["TrendsClient", "TrendsError", "PaymentRequired"]

BASE_URL = "https://api.easylifehub.net/trends"


class TrendsError(Exception):
    """API error. `status` is the HTTP status, `code` the API error code, `body` the decoded JSON."""

    def __init__(self, status: int, code: str, message: str, body: Any = None, request_id: str = ""):
        super().__init__(f"{status} {code}: {message}")
        self.status = status
        self.code = code
        self.message = message
        self.body = body
        self.request_id = request_id


class PaymentRequired(TrendsError):
    """HTTP 402. `requirements` is the decoded x402 PAYMENT-REQUIRED object (accepts, resource, ...)."""

    def __init__(self, requirements: Any, body: Any = None, request_id: str = ""):
        super().__init__(402, "payment_required", "This request needs an API key or an x402 payment.", body, request_id)
        self.requirements = requirements


class TrendsClient:
    """
    client = TrendsClient(api_key="trd_...")          # or set ELH_TRENDS_KEY
    client.trends(period=7, limit=20)

    Without an API key, paid endpoints answer 402. Pass `x402_signer`, a function that takes the
    decoded PAYMENT-REQUIRED object and returns the base64 PAYMENT-SIGNATURE header, to pay per
    request in USDC on Base (see examples/x402).
    """

    def __init__(
        self,
        api_key: Optional[str] = None,
        base_url: str = BASE_URL,
        lang: Optional[str] = None,
        timeout: float = 30.0,
        x402_signer: Optional[Callable[[Any], str]] = None,
    ):
        self.api_key = api_key if api_key is not None else os.environ.get("ELH_TRENDS_KEY", "")
        self.base_url = base_url.rstrip("/")
        self.lang = lang
        self.timeout = timeout
        self.x402_signer = x402_signer
        self.last_quota_remaining: Optional[int] = None
        self.last_request_id = ""
        self.last_payment_response: Optional[Any] = None

    # ---------- endpoints ----------
    def trends(self, **params: Any) -> Any:
        """Ranking. Params: date, period (1/3/7/15/20), category, type, limit, sort (hot/new/rising), lang."""
        return self._get("/v1/trends", params)

    def topic_history(self, topic_id: str, days: Optional[int] = None, to: Optional[str] = None) -> Any:
        return self._get(f"/v1/topics/{urllib.parse.quote(str(topic_id))}/history", {"days": days, "to": to})

    def related(self, topic_id: str, **params: Any) -> Any:
        """Params: from, to, compare_from, compare_to, limit."""
        return self._get(f"/v1/topics/{urllib.parse.quote(str(topic_id))}/related", params)

    def search(self, q: str) -> Any:
        return self._get("/v1/topics/search", {"q": q})

    def categories(self) -> Any:
        return self._get("/v1/categories", {})

    def classify(self, text: Optional[str] = None, items: Optional[list] = None, **fields: Any) -> Any:
        body = {"items": items} if items is not None else {"text": text, **fields}
        return self._request("POST", "/v1/classify", {}, body)

    def overview(self, **params: Any) -> Any:
        """Dashboard bundle. Params: date, period, sort."""
        return self._get("/v1/overview", params)

    def charts(self, chart: Optional[str] = None, at: Optional[str] = None) -> Any:
        """chart: music, drama-tv, drama-film, ai-drama. Without chart, lists the charts."""
        if chart is None:
            return self._get("/v1/charts", {})
        return self._get(f"/v1/charts/{urllib.parse.quote(chart)}", {"at": at})

    def me(self) -> Any:
        return self._get("/v1/me", {})

    def pricing(self) -> Any:
        return self._get("/v1/x402", {})

    def status(self) -> Any:
        return self._get("/v1/status", {})

    def new_trial_key(self) -> Any:
        """Free 3-day trial key (30 requests). Shown once; store it."""
        return self._request("POST", "/v1/keys", {}, {})

    # ---------- transport ----------
    def _get(self, path: str, params: dict) -> Any:
        return self._request("GET", path, params, None)

    def _request(self, method: str, path: str, params: dict, body: Any, payment: Optional[str] = None) -> Any:
        q = {k: v for k, v in params.items() if v is not None}
        if self.lang and "lang" not in q:
            q["lang"] = self.lang
        url = self.base_url + path + ("?" + urllib.parse.urlencode(q) if q else "")
        headers = {"accept": "application/json", "user-agent": f"elh-trends-python/{__version__}"}
        if self.api_key:
            headers["x-api-key"] = self.api_key
        if payment:
            headers["payment-signature"] = payment
        data = None
        if body is not None:
            data = json.dumps(body).encode("utf-8")
            headers["content-type"] = "application/json"
        req = urllib.request.Request(url, data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as r:
                self._remember(r.headers)
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            self._remember(e.headers)
            raw = e.read().decode("utf-8", "replace")
            try:
                j = json.loads(raw)
            except ValueError:
                j = {"error": {"code": "http_error", "message": raw[:200]}}
            if e.code == 402:
                reqs = _decode(e.headers.get("payment-required")) or j
                if self.x402_signer and not payment:
                    return self._request(method, path, params, body, self.x402_signer(reqs))
                raise PaymentRequired(reqs, j, self.last_request_id) from None
            err = j.get("error") if isinstance(j, dict) else None
            if not isinstance(err, dict):
                err = {"code": str(err or "http_error"), "message": str(j.get("message", "")) if isinstance(j, dict) else ""}
            raise TrendsError(e.code, err.get("code", "http_error"), err.get("message", ""), j, self.last_request_id) from None

    def _remember(self, h: Any) -> None:
        self.last_request_id = h.get("x-request-id", "") or ""
        q = h.get("x-quota-remaining")
        self.last_quota_remaining = int(q) if q and q.lstrip("-").isdigit() else None
        self.last_payment_response = _decode(h.get("payment-response"))


def _decode(v: Optional[str]) -> Any:
    if not v:
        return None
    try:
        return json.loads(base64.b64decode(v).decode("utf-8"))
    except Exception:
        return None
