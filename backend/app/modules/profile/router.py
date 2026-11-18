"""
Device profile & session API.

Anonymous vault-token auth (pairs with on-device biometrics). Stores language,
theme, display name, and optional avatar data URL for sync across sessions.
"""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, Depends, Header, status
from pydantic import BaseModel, Field

from app.core.database import DatabaseManager
from app.core.security import verify_vault_token
from app.modules.health.router import get_db

router = APIRouter(prefix="/profile", tags=["Profile & Session"])

SupportedLang = Literal["rw", "en", "fr"]
ThemeMode = Literal["light", "dark"]


class SessionRegisterRequest(BaseModel):
    language: SupportedLang = "en"
    theme_mode: ThemeMode = "dark"
    biometric_enabled: bool = True
    display_name: str | None = Field(default=None, max_length=80)


class ProfileUpdateRequest(BaseModel):
    language: SupportedLang | None = None
    theme_mode: ThemeMode | None = None
    display_name: str | None = Field(default=None, max_length=80)
    avatar_data_uri: str | None = Field(default=None, max_length=350_000)
    biometric_enabled: bool | None = None


@router.post("/session", status_code=status.HTTP_200_OK)
async def register_or_refresh_session(
    payload: SessionRegisterRequest,
    x_vault_token: str | None = Header(default=None, alias="X-Vault-Token"),
    db: DatabaseManager = Depends(get_db),
) -> dict[str, object]:
    """
    Authenticate an anonymous device vault after local biometric unlock.
    Creates a profile row on first use; refreshes last_seen thereafter.
    """
    vault_id = verify_vault_token(x_vault_token)
    profile = db.upsert_device_profile(
        device_vault_id=vault_id,
        language=payload.language,
        theme_mode=payload.theme_mode,
        biometric_enabled=payload.biometric_enabled,
        display_name=payload.display_name,
    )
    return {
        "data": {
            "authenticated": True,
            "auth_method": "vault_token_plus_local_biometric",
            "profile": profile,
            "ai_ready": False,
            "notice": "Biometric verification stays on-device. This session binds preferences to the vault token.",
        }
    }


@router.get("", status_code=status.HTTP_200_OK)
async def get_profile(
    x_vault_token: str | None = Header(default=None, alias="X-Vault-Token"),
    db: DatabaseManager = Depends(get_db),
) -> dict[str, object]:
    vault_id = verify_vault_token(x_vault_token)
    profile = db.get_device_profile(vault_id)
    return {
        "data": {
            "profile": profile,
            "exists": profile is not None,
        }
    }


@router.post("", status_code=status.HTTP_200_OK)
async def update_profile(
    payload: ProfileUpdateRequest,
    x_vault_token: str | None = Header(default=None, alias="X-Vault-Token"),
    db: DatabaseManager = Depends(get_db),
) -> dict[str, object]:
    vault_id = verify_vault_token(x_vault_token)
    profile = db.update_device_profile(
        device_vault_id=vault_id,
        language=payload.language,
        theme_mode=payload.theme_mode,
        display_name=payload.display_name,
        avatar_data_uri=payload.avatar_data_uri,
        biometric_enabled=payload.biometric_enabled,
    )
    return {"data": {"profile": profile, "saved": True}}
