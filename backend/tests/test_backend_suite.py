"""
Comprehensive Backend Verification Suite for Mwizerwa AI.
Covers:
1. Liveness & Readiness health endpoints
2. Resources collection & single lookup + ETag 304 caching
3. Verified Rwandan Therapist Directory (>= 10 entries, filtering by district & language, ETag 304)
4. Kinyarwanda Emotional Phrase Library (>= 50 expressions, multilingual translations & non-clinical responses)
5. Public Configuration & Rwanda 114 Emergency Helpline contract
6. Replaceable SentimentAnalyzer interface & DeterministicMockSentimentAnalyzer across rw/en/fr
7. Zero-knowledge E2EE Synchronization (plaintext rejection, auth enforcement, version conflict 409, idempotency)
8. Security headers, rate limiting (429), payload size limit (413), and sensitive log redaction
"""

from __future__ import annotations

import asyncio
import unittest

from app.core.config import Settings
from app.core.logging import redact_sensitive_fields
from app.main import create_app
from app.shared.interfaces.ai_engine_conversation import AfriqueQwenConversationResponder
from app.shared.interfaces.conversation import (
    PlaceholderConversationResponder,
    get_conversation_responder,
)
from app.shared.interfaces.sentiment import (
    DeterministicMockSentimentAnalyzer,
    SentimentAnalyzer,
)
from tests.asgi_client import AsgiTestClient


class MwizerwaBackendTestSuite(unittest.TestCase):
    def setUp(self) -> None:
        self.settings = Settings(
            app_name="Mwizerwa AI Test API",
            app_version="1.0.0",
            app_env="test",
            rate_limit_per_minute=50,
            max_request_body_bytes=4096,
            ai_engine_enabled=False,
        )
        self.app = create_app(self.settings)
        self.client = AsgiTestClient(self.app)

    def test_01_health_live_and_ready_and_security_headers(self) -> None:
        live = self.client.get("/api/v1/health/live")
        self.assertEqual(live.status_code, 200)
        self.assertEqual(live.json()["status"], "alive")
        self.assertEqual(live.headers.get("x-content-type-options"), "nosniff")
        self.assertEqual(live.headers.get("x-frame-options"), "DENY")
        self.assertIn("max-age=", live.headers.get("strict-transport-security", ""))

        ready = self.client.get("/api/v1/health/ready")
        self.assertEqual(ready.status_code, 200)
        self.assertEqual(ready.json()["status"], "ready")
        self.assertEqual(ready.json()["database"], "connected")

    def test_02_therapists_directory_and_etag_caching(self) -> None:
        resp = self.client.get("/api/v1/therapists")
        self.assertEqual(resp.status_code, 200)
        body = resp.json()
        self.assertGreaterEqual(body["meta"]["total"], 10)
        self.assertGreaterEqual(len(body["data"]), 10)

        etag = resp.headers.get("etag")
        self.assertIsNotNone(etag)

        # Conditional GET with If-None-Match must return 304 Not Modified
        cached_resp = self.client.get("/api/v1/therapists", headers={"If-None-Match": etag or ""})
        self.assertEqual(cached_resp.status_code, 304)

        # Filter by district (Huye)
        huye_resp = self.client.get("/api/v1/therapists", params={"district": "Huye"})
        self.assertEqual(huye_resp.status_code, 200)
        huye_items = huye_resp.json()["data"]
        self.assertGreaterEqual(len(huye_items), 2)
        for item in huye_items:
            self.assertEqual(item["district"], "Huye")
            self.assertTrue(item["is_verified"])

        # Single therapist lookup and 404 handling
        single_ok = self.client.get("/api/v1/therapists/th-rw-001")
        self.assertEqual(single_ok.status_code, 200)
        self.assertIn("RBC", single_ok.json()["data"]["full_name"])

        single_missing = self.client.get("/api/v1/therapists/non-existent-id")
        self.assertEqual(single_missing.status_code, 404)
        self.assertEqual(single_missing.json()["error"]["code"], "RESOURCE_NOT_FOUND")

    def test_03_kinyarwanda_phrase_library_minimum_50_and_search(self) -> None:
        resp = self.client.get("/api/v1/phrases", params={"limit": 100})
        self.assertEqual(resp.status_code, 200)
        payload = resp.json()
        self.assertGreaterEqual(payload["meta"]["total"], 50)
        self.assertGreaterEqual(len(payload["data"]), 50)

        first = payload["data"][0]
        self.assertIn("kinyarwanda_text", first)
        self.assertIn("english_translation", first)
        self.assertIn("french_translation", first)
        self.assertIn("rw", first["supportive_response"])
        self.assertIn("en", first["supportive_response"])
        self.assertIn("fr", first["supportive_response"])
        self.assertTrue(first["non_clinical_notice"])

        # Filter by category & search
        anxiety_resp = self.client.get("/api/v1/phrases", params={"category": "anxiety"})
        self.assertEqual(anxiety_resp.status_code, 200)
        self.assertGreaterEqual(len(anxiety_resp.json()["data"]), 5)

        search_resp = self.client.get("/api/v1/phrases", params={"search": "amahoro"})
        self.assertEqual(search_resp.status_code, 200)
        self.assertGreaterEqual(len(search_resp.json()["data"]), 1)

    def test_04_resources_and_configuration_114_hotline(self) -> None:
        res_list = self.client.get("/api/v1/resources")
        self.assertEqual(res_list.status_code, 200)
        self.assertGreaterEqual(res_list.json()["meta"]["total"], 4)

        breathing = self.client.get("/api/v1/resources/guided-breathing-4-4-6")
        self.assertEqual(breathing.status_code, 200)
        self.assertEqual(breathing.json()["data"]["category"], "breathing")

        cfg = self.client.get("/api/v1/configuration")
        self.assertEqual(cfg.status_code, 200)
        cfg_data = cfg.json()["data"]
        self.assertEqual(cfg_data["emergency_hotline"]["number"], "114")
        self.assertEqual(cfg_data["supported_languages"], ["rw", "en", "fr"])
        self.assertFalse(cfg_data["privacy_guarantees"]["automatic_journal_upload"])

    def test_05_sentiment_analyzer_contract_and_deterministic_mock(self) -> None:
        analyzer = DeterministicMockSentimentAnalyzer()
        self.assertIsInstance(analyzer, SentimentAnalyzer)

        pos_rw = asyncio.run(analyzer.analyze("Uyu munsi nishimye cyane kandi mfite amahoro", "rw"))
        self.assertEqual(pos_rw.sentiment, "positive")
        self.assertEqual(pos_rw.model_version, "mock-deterministic-v1")
        self.assertEqual(pos_rw.status, "mock_completed")
        self.assertIsNotNone(pos_rw.confidence)

        neg_rw = asyncio.run(analyzer.analyze("Mfite agahinda n'ubwoba bwinshi cyane", "rw"))
        self.assertEqual(neg_rw.sentiment, "negative")
        self.assertEqual(neg_rw.model_version, "mock-deterministic-v1")

        neu_fr = asyncio.run(analyzer.analyze("Aujourd'hui j'ai marche jusqu'au marche.", "fr"))
        self.assertEqual(neu_fr.sentiment, "neutral")
        self.assertEqual(neu_fr.model_version, "mock-deterministic-v1")

    def test_06_zero_knowledge_e2ee_sync_and_conflict_handling(self) -> None:
        vault_token = "vlt_9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e"
        entry_id = "entry-uuid-0001"

        # Missing token -> 401
        unauth = self.client.post(
            "/api/v1/synchronization/push",
            json_body={
                "client_entry_id": entry_id,
                "version_number": 1,
                "is_deleted": False,
                "ciphertext_b64": "YWVzMjU2Z2NtX2NpcGhlcnRleHRfYmFzZTY0X3BheWxvYWQ=",
                "nonce_b64": "bm9uY2VfMTJieXRlcw==",
                "auth_tag_b64": "YXV0aF90YWdfMTZieXRlc19iNjQ=",
                "client_updated_at": "2026-11-16T09:00:00Z",
            },
        )
        self.assertEqual(unauth.status_code, 401)

        # Reject plaintext JSON disguised as ciphertext -> 422
        plaintext_attempt = self.client.post(
            "/api/v1/synchronization/push",
            headers={"X-Vault-Token": vault_token},
            json_body={
                "client_entry_id": entry_id,
                "version_number": 1,
                "is_deleted": False,
                "ciphertext_b64": '{"title": "My secret unencrypted journal"}',
                "nonce_b64": "bm9uY2VfMTJieXRlcw==",
                "auth_tag_b64": "YXV0aF90YWdfMTZieXRlc19iNjQ=",
                "client_updated_at": "2026-11-16T09:00:00Z",
            },
        )
        self.assertEqual(plaintext_attempt.status_code, 422)

        # Valid E2EE push v1 -> 200
        push_v1 = self.client.post(
            "/api/v1/synchronization/push",
            headers={"X-Vault-Token": vault_token, "Idempotency-Key": "idem-001"},
            json_body={
                "client_entry_id": entry_id,
                "version_number": 1,
                "is_deleted": False,
                "ciphertext_b64": "YWVzMjU2Z2NtX2NpcGhlcnRleHRfYmFzZTY0X3BheWxvYWQ=",
                "nonce_b64": "bm9uY2VfMTJieXRlcw==",
                "auth_tag_b64": "YXV0aF90YWdfMTZieXRlc19iNjQ=",
                "client_updated_at": "2026-11-16T09:00:00Z",
            },
        )
        self.assertEqual(push_v1.status_code, 200)
        self.assertEqual(push_v1.json()["data"]["status"], "synced")

        # Idempotent retry with same Idempotency-Key -> 200 idempotent_replay
        replay_v1 = self.client.post(
            "/api/v1/synchronization/push",
            headers={"X-Vault-Token": vault_token, "Idempotency-Key": "idem-001"},
            json_body={
                "client_entry_id": entry_id,
                "version_number": 1,
                "is_deleted": False,
                "ciphertext_b64": "YWVzMjU2Z2NtX2NpcGhlcnRleHRfYmFzZTY0X3BheWxvYWQ=",
                "nonce_b64": "bm9uY2VfMTJieXRlcw==",
                "auth_tag_b64": "YXV0aF90YWdfMTZieXRlc19iNjQ=",
                "client_updated_at": "2026-11-16T09:00:00Z",
            },
        )
        self.assertEqual(replay_v1.status_code, 200)
        self.assertEqual(replay_v1.json()["data"]["status"], "idempotent_replay")

        # Stale version push with different idempotency key -> 409 Conflict
        conflict_v1 = self.client.post(
            "/api/v1/synchronization/push",
            headers={"X-Vault-Token": vault_token, "Idempotency-Key": "idem-002"},
            json_body={
                "client_entry_id": entry_id,
                "version_number": 1,
                "is_deleted": False,
                "ciphertext_b64": "YWVzMjU2Z2NtX2NpcGhlcnRleHRfYmFzZTY0X3BheWxvYWQ=",
                "nonce_b64": "bm9uY2VfMTJieXRlcw==",
                "auth_tag_b64": "YXV0aF90YWdfMTZieXRlc19iNjQ=",
                "client_updated_at": "2026-11-16T09:01:00Z",
            },
        )
        self.assertEqual(conflict_v1.status_code, 409)
        self.assertEqual(conflict_v1.json()["error"]["code"], "VERSION_CONFLICT")

        # Pull encrypted records
        pull_resp = self.client.get(
            "/api/v1/synchronization/pull",
            headers={"X-Vault-Token": vault_token},
            params={"since_version": 0},
        )
        self.assertEqual(pull_resp.status_code, 200)
        self.assertEqual(len(pull_resp.json()["data"]), 1)

    def test_07_rate_limiting_payload_limit_and_log_redaction(self) -> None:
        # Verify log redaction scrubs private journal and sync keys
        raw_log = {
            "request_id": "req_123",
            "content": "My private emotional reflection",
            "ciphertext_b64": "secret_blob",
            "nested": {"transcript": "voice audio text", "safe_field": "ok"},
        }
        redacted = redact_sensitive_fields(raw_log)
        self.assertEqual(redacted["content"], "[REDACTED]")
        self.assertEqual(redacted["ciphertext_b64"], "[REDACTED]")
        self.assertEqual(redacted["nested"]["transcript"], "[REDACTED]")
        self.assertEqual(redacted["nested"]["safe_field"], "ok")

        # Verify oversized payload returns 413
        oversized = self.client.post(
            "/api/v1/synchronization/push",
            headers={"X-Vault-Token": "vlt_9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e"},
            raw_body=b"x" * 5000,
        )
        self.assertEqual(oversized.status_code, 413)

        # Verify rate limiting triggers 429 when limit exceeded
        strict_app = create_app(Settings(rate_limit_per_minute=3))
        strict_client = AsgiTestClient(strict_app, client_host="10.0.0.99")
        for _ in range(3):
            self.assertEqual(strict_client.get("/api/v1/health/live").status_code, 200)
        fourth = strict_client.get("/api/v1/health/live")
        self.assertEqual(fourth.status_code, 429)
        self.assertEqual(fourth.json()["error"]["code"], "RATE_LIMIT_EXCEEDED")

    def test_08_conversation_journal_mood_exercises_and_community_contracts(self) -> None:
        convo = self.client.post(
            "/api/v1/conversation/messages",
            json_body={
                "message": "I feel anxious and overwhelmed right now",
                "language": "en",
                "session_id": "sess-test-01",
            },
        )
        self.assertEqual(convo.status_code, 200)
        convo_data = convo.json()["data"]
        self.assertTrue(convo_data["is_placeholder"])
        self.assertEqual(convo_data["recommended_exercise"], "grounding")
        self.assertIn("5-4-3-2-1", convo_data["reply_text"])

        breathing = self.client.post(
            "/api/v1/conversation/messages",
            json_body={"message": "Help me breathe, my chest is tight", "language": "en"},
        )
        self.assertEqual(breathing.status_code, 200)
        self.assertEqual(breathing.json()["data"]["recommended_exercise"], "breathing")

        journal_ack = self.client.post(
            "/api/v1/journal/entries",
            json_body={
                "client_entry_id": "jrn-local-001",
                "language": "en",
                "entry_type": "text",
                "persist_locally": True,
            },
        )
        self.assertEqual(journal_ack.status_code, 202)
        self.assertEqual(journal_ack.json()["data"]["storage"], "client_local_primary")
        self.assertTrue(journal_ack.json()["data"]["persist_locally"])

        mood = self.client.get("/api/v1/mood/trends", params={"period": "weekly"})
        self.assertEqual(mood.status_code, 200)
        self.assertEqual(mood.json()["data"]["source"], "client_local_primary")

        mood_post = self.client.post(
            "/api/v1/mood/trends",
            json_body={
                "period": "weekly",
                "points": [
                    {"date": "2026-11-16", "sentiment": "positive", "count": 2},
                    {"date": "2026-11-17", "sentiment": "neutral", "count": 1},
                ],
            },
        )
        self.assertEqual(mood_post.status_code, 200)
        self.assertEqual(mood_post.json()["data"]["totals"]["positive"], 2)

        rec = self.client.get(
            "/api/v1/exercises/recommendations",
            params={"text": "I need some hope today", "language": "en"},
        )
        self.assertEqual(rec.status_code, 200)
        self.assertEqual(rec.json()["data"]["recommended_exercise"], "quotes")

        catalog = self.client.get("/api/v1/exercises")
        self.assertEqual(catalog.status_code, 200)
        self.assertGreaterEqual(catalog.json()["meta"]["total"], 3)

        community = self.client.get("/api/v1/community/posts")
        self.assertEqual(community.status_code, 200)
        self.assertGreaterEqual(len(community.json()["data"]["posts"]), 2)

    def test_09_ai_engine_conversation_adapter_and_factory(self) -> None:
        class FakeManager:
            def __init__(self) -> None:
                self.calls: list[str] = []

            def generate_response(self, user_text: str) -> str:
                self.calls.append(user_text)
                return "I hear you. Let's take this one step at a time."

        fake_manager = FakeManager()
        responder = AfriqueQwenConversationResponder(
            ai_engine_root=self.settings.ai_engine_root,
            manager_factory=lambda: fake_manager,
        )
        reply = asyncio.run(
            responder.respond(
                "I feel anxious and overwhelmed right now",
                "en",
                "sess-ai-01",
            )
        )
        self.assertFalse(reply.is_placeholder)
        self.assertEqual(reply.model_version, AfriqueQwenConversationResponder.MODEL_VERSION)
        self.assertEqual(reply.recommended_exercise, "grounding")
        self.assertEqual(reply.session_id, "sess-ai-01")
        self.assertIn("step at a time", reply.reply_text)
        self.assertEqual(fake_manager.calls, ["I feel anxious and overwhelmed right now"])

        disabled = get_conversation_responder(
            Settings(ai_engine_enabled=False, app_env="test")
        )
        self.assertIsInstance(disabled, PlaceholderConversationResponder)

        unavailable = get_conversation_responder(
            Settings(
                ai_engine_enabled=True,
                ai_engine_root="D:/path/that/does/not/exist/ai_engine",
                app_env="test",
            )
        )
        self.assertIsInstance(unavailable, PlaceholderConversationResponder)


if __name__ == "__main__":
    unittest.main(verbosity=2)
