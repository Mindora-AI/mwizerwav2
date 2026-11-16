"""
Synchronization module: Explicit Opt-In Zero-Knowledge End-to-End Encrypted (E2EE) Backup (/api/v1/synchronization).
- Never accepts plaintext journal content.
- Requires client-generated high-entropy X-Vault-Token.
- Enforces optimistic concurrency control (version_number) so newer local entries are never overwritten.
- Supports idempotent retries and deletion propagation tombstones.
"""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict, Field, field_validator
from fastapi import APIRouter, Depends, Header, Query, status

from app.core.database import DatabaseManager
from app.core.security import verify_vault_token
from app.modules.health.router import get_db

router = APIRouter(prefix="/synchronization", tags=["Synchronization (E2EE Opt-In)"])


class EncryptedRecordPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")

    client_entry_id: str = Field(..., min_length=8, max_length=64)
    version_number: int = Field(..., ge=1, le=1_000_000)
    is_deleted: bool = Field(default=False)
    ciphertext_b64: str = Field(..., min_length=16, max_length=131_072)
    nonce_b64: str = Field(..., min_length=12, max_length=128)
    auth_tag_b64: str = Field(..., min_length=16, max_length=128)
    client_updated_at: str = Field(..., min_length=10, max_length=40)

    @field_validator("ciphertext_b64")
    @classmethod
    def reject_obvious_plaintext_json(cls, value: str) -> str:
        stripped = value.strip()
        if stripped.startswith("{") or stripped.startswith("["):
            raise ValueError(
                "Plaintext JSON payloads are strictly prohibited. Journal records must be encrypted on-device before synchronization."
            )
        return stripped


@router.post("/push", status_code=status.HTTP_200_OK)
async def push_encrypted_record(
    payload: EncryptedRecordPayload,
    x_vault_token: str | None = Header(default=None, alias="X-Vault-Token"),
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key", max_length=128),
    db: DatabaseManager = Depends(get_db),
) -> dict[str, object]:
    vault_id = verify_vault_token(x_vault_token)
    result = db.upsert_encrypted_sync_record(
        device_vault_id=vault_id,
        client_entry_id=payload.client_entry_id,
        version_number=payload.version_number,
        is_deleted=payload.is_deleted,
        ciphertext_b64=payload.ciphertext_b64,
        nonce_b64=payload.nonce_b64,
        auth_tag_b64=payload.auth_tag_b64,
        client_updated_at=payload.client_updated_at,
        idempotency_key=idempotency_key,
    )
    return {"data": result}


@router.get("/pull", status_code=status.HTTP_200_OK)
async def pull_encrypted_records(
    since_version: int = Query(default=0, ge=0),
    x_vault_token: str | None = Header(default=None, alias="X-Vault-Token"),
    db: DatabaseManager = Depends(get_db),
) -> dict[str, object]:
    vault_id = verify_vault_token(x_vault_token)
    records = db.list_encrypted_sync_records(
        device_vault_id=vault_id,
        since_version=since_version,
    )
    return {
        "data": records,
        "meta": {
            "count": len(records),
            "since_version": since_version,
            "encryption": "AES-256-GCM client-controlled E2EE",
        },
    }
