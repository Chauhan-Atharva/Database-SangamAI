import base64
import hashlib
import hmac
import json
import os
from typing import Any

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from app.config import settings


def _derive_key(material: str) -> bytes:
    return hashlib.sha256(material.encode("utf-8")).digest()


def encrypt_json(payload: dict[str, Any]) -> bytes:
    data = json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8")
    nonce = os.urandom(12)
    cipher = AESGCM(_derive_key(settings.SAF_ENCRYPTION_KEY))
    return base64.b64encode(nonce + cipher.encrypt(nonce, data, None))


def decrypt_json(blob: bytes | None) -> dict[str, Any]:
    if not blob:
        return {}
    raw = base64.b64decode(blob)
    nonce, ciphertext = raw[:12], raw[12:]
    cipher = AESGCM(_derive_key(settings.SAF_ENCRYPTION_KEY))
    return json.loads(cipher.decrypt(nonce, ciphertext, None).decode("utf-8"))


def checksum(payload: dict[str, Any]) -> bytes:
    data = json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8")
    return hmac.new(_derive_key(settings.SAF_HMAC_KEY), data, hashlib.sha256).digest()


def verify_checksum(payload: dict[str, Any], expected: bytes | None) -> bool:
    if expected is None:
        return False
    return hmac.compare_digest(checksum(payload), expected)
