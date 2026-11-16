"""Lightweight zero-dependency ASGI test client for FastAPI applications."""

from __future__ import annotations

import asyncio
import json
from dataclasses import dataclass
from typing import Any
from urllib.parse import urlencode, urlsplit


@dataclass
class AsgiResponse:
    status_code: int
    headers: dict[str, str]
    body: bytes

    def json(self) -> Any:
        return json.loads(self.body.decode("utf-8"))

    @property
    def text(self) -> str:
        return self.body.decode("utf-8")


class AsgiTestClient:
    """Executes HTTP requests directly against an ASGI 3.0 application in memory."""

    def __init__(self, app: Any, client_host: str = "127.0.0.1") -> None:
        self.app = app
        self.client_host = client_host

    def request(
        self,
        method: str,
        path: str,
        params: dict[str, Any] | None = None,
        headers: dict[str, str] | None = None,
        json_body: Any | None = None,
        raw_body: bytes | None = None,
    ) -> AsgiResponse:
        return asyncio.run(
            self._async_request(
                method=method,
                path=path,
                params=params,
                headers=headers,
                json_body=json_body,
                raw_body=raw_body,
            )
        )

    def get(
        self,
        path: str,
        params: dict[str, Any] | None = None,
        headers: dict[str, str] | None = None,
    ) -> AsgiResponse:
        return self.request("GET", path, params=params, headers=headers)

    def post(
        self,
        path: str,
        json_body: Any | None = None,
        headers: dict[str, str] | None = None,
        raw_body: bytes | None = None,
    ) -> AsgiResponse:
        return self.request("POST", path, headers=headers, json_body=json_body, raw_body=raw_body)

    async def _async_request(
        self,
        method: str,
        path: str,
        params: dict[str, Any] | None = None,
        headers: dict[str, str] | None = None,
        json_body: Any | None = None,
        raw_body: bytes | None = None,
    ) -> AsgiResponse:
        parsed = urlsplit(path)
        query_string = parsed.query
        if params:
            encoded_params = urlencode({k: v for k, v in params.items() if v is not None})
            query_string = f"{query_string}&{encoded_params}".lstrip("&") if query_string else encoded_params

        body_bytes = b""
        req_headers: dict[str, str] = {"host": "testserver"}
        if headers:
            for k, v in headers.items():
                req_headers[k.lower()] = v

        if json_body is not None:
            body_bytes = json.dumps(json_body).encode("utf-8")
            req_headers.setdefault("content-type", "application/json")
            req_headers.setdefault("content-length", str(len(body_bytes)))
        elif raw_body is not None:
            body_bytes = raw_body
            req_headers.setdefault("content-length", str(len(body_bytes)))

        raw_header_pairs = [
            (k.encode("latin-1"), v.encode("latin-1")) for k, v in req_headers.items()
        ]

        scope = {
            "type": "http",
            "asgi": {"version": "3.0", "spec_version": "2.3"},
            "http_version": "1.1",
            "method": method.upper(),
            "scheme": "https",
            "path": parsed.path,
            "raw_path": parsed.path.encode("utf-8"),
            "query_string": query_string.encode("utf-8"),
            "headers": raw_header_pairs,
            "client": (self.client_host, 54321),
            "server": ("testserver", 443),
        }

        request_sent = False
        response_status = 500
        response_headers: dict[str, str] = {}
        response_body_chunks: list[bytes] = []

        async def receive() -> dict[str, Any]:
            nonlocal request_sent
            if not request_sent:
                request_sent = True
                return {"type": "http.request", "body": body_bytes, "more_body": False}
            return {"type": "http.disconnect"}

        async def send(message: dict[str, Any]) -> None:
            nonlocal response_status, response_headers
            if message["type"] == "http.response.start":
                response_status = int(message["status"])
                response_headers = {
                    k.decode("latin-1").lower(): v.decode("latin-1")
                    for k, v in message.get("headers", [])
                }
            elif message["type"] == "http.response.body":
                response_body_chunks.append(message.get("body", b""))

        await self.app(scope, receive, send)
        return AsgiResponse(
            status_code=response_status,
            headers=response_headers,
            body=b"".join(response_body_chunks),
        )
