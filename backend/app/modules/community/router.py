"""Public community feed. No personal journal content. Offline seed mirrored on the client."""

from __future__ import annotations

from fastapi import APIRouter, status

router = APIRouter(prefix="/community", tags=["Community"])

SEEDED_POSTS = [
    {
        "id": "community-gasabo-morning",
        "author": {
            "rw": "Umuturanyi i Gasabo",
            "en": "A neighbor in Gasabo",
            "fr": "Un voisin à Gasabo",
        },
        "body": {
            "rw": "Uyu munsi natangiye n’amasegonda make yo guhumeka.",
            "en": "I started today with a few slow breaths.",
            "fr": "J’ai commencé la journée par quelques souffles lents.",
        },
        "topic": "breathing",
        "createdAt": "2026-11-16T07:20:00Z",
        "isLocalOnly": False,
    },
    {
        "id": "community-huye-walk",
        "author": {
            "rw": "Umunyeshuri i Huye",
            "en": "A student in Huye",
            "fr": "Un étudiant à Huye",
        },
        "body": {
            "rw": "Nagiye kugenda gato nyuma y’isomo.",
            "en": "I took a short walk after class.",
            "fr": "J’ai fait une courte marche après le cours.",
        },
        "topic": "grounding",
        "createdAt": "2026-11-15T16:05:00Z",
        "isLocalOnly": False,
    },
    {
        "id": "community-musanze-hope",
        "author": {
            "rw": "Umubyeyi i Musanze",
            "en": "A parent in Musanze",
            "fr": "Un parent à Musanze",
        },
        "body": {
            "rw": "Umunsi wari muremure. Nasomye ijambo ry’icyizere.",
            "en": "The day felt long. I read one hopeful line.",
            "fr": "La journée était longue. Une courte parole d’espoir m’a aidé.",
        },
        "topic": "hope",
        "createdAt": "2026-11-14T20:40:00Z",
        "isLocalOnly": False,
    },
]


@router.get("/posts", status_code=status.HTTP_200_OK)
async def list_community_posts() -> dict[str, object]:
    return {
        "data": {"posts": SEEDED_POSTS},
        "meta": {
            "total": len(SEEDED_POSTS),
            "notice": "Public wellness reflections only. Not clinical advice.",
        },
    }
