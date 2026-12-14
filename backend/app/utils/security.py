"""Authentication, password hashing, and role-based access decorators."""

from functools import wraps
from flask import current_app, g, jsonify, request
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from werkzeug.security import check_password_hash, generate_password_hash

TOKEN_SALT = "ecoshr-auth-token-v1"
DEFAULT_TOKEN_MAX_AGE = 7 * 24 * 3600  # 7 kun
SUPERADMIN_TOKEN_MAX_AGE = 24 * 3600   # 24 soat


def hash_password(raw_password: str) -> str:
    """Hash a plain-text password using Werkzeug PBKDF2/scrypt."""
    return generate_password_hash(str(raw_password))


def is_hashed_password(value: str | None) -> bool:
    """Check if stored value already looks like a Werkzeug password hash."""
    if not value or not isinstance(value, str):
        return False
    return value.startswith(("pbkdf2:", "scrypt:", "argon2:"))


def verify_password(raw_password: str, stored_value: str | None) -> bool:
    """Verify password against hashed or legacy plain-text value."""
    if not raw_password or not stored_value:
        return False
    if is_hashed_password(stored_value):
        return check_password_hash(stored_value, str(raw_password))
    return str(raw_password) == str(stored_value)


def _get_serializer() -> URLSafeTimedSerializer:
    secret = current_app.config.get("SECRET_KEY") or "dev-secret-key"
    return URLSafeTimedSerializer(secret, salt=TOKEN_SALT)


def create_auth_token(payload: dict) -> str:
    """Create a signed time-stamped token containing user identity and role."""
    return _get_serializer().dumps(payload)


def decode_auth_token(token: str, max_age: int = DEFAULT_TOKEN_MAX_AGE) -> dict | None:
    """Decode and validate signed token; returns payload dict or None."""
    if not token or not isinstance(token, str):
        return None
    try:
        data = _get_serializer().loads(token.strip(), max_age=max_age)
        return data if isinstance(data, dict) else None
    except (BadSignature, SignatureExpired, Exception):
        return None


def extract_bearer_token() -> str | None:
    """Read Bearer token from Authorization header or query param."""
    auth_header = request.headers.get("Authorization", "")
    if auth_header.lower().startswith("bearer "):
        return auth_header[7:].strip()
    token_arg = request.args.get("token")
    if token_arg:
        return token_arg.strip()
    return None


def get_authenticated_payload(max_age: int = DEFAULT_TOKEN_MAX_AGE) -> dict | None:
    """Return decoded token payload for current request, caching on flask.g."""
    if hasattr(g, "_auth_payload"):
        return g._auth_payload
    token = extract_bearer_token()
    payload = decode_auth_token(token, max_age=max_age) if token else None
    g._auth_payload = payload
    return payload


def require_auth(fn):
    """Require a valid signed tenant or superadmin token."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        payload = get_authenticated_payload()
        if not payload:
            return jsonify({
                "success": False,
                "error": "Avtorizatsiya talab qilinadi. Iltimos, tizimga qayta kiring.",
                "code": "AUTH_REQUIRED"
            }), 401
        return fn(*args, **kwargs)
    return wrapper


def require_admin(fn):
    """Require an authenticated admin, CEO, accountant, or superadmin role."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        payload = get_authenticated_payload()
        if not payload:
            return jsonify({
                "success": False,
                "error": "Avtorizatsiya talab qilinadi.",
                "code": "AUTH_REQUIRED"
            }), 401
        role_key = str(payload.get("roleKey", "")).lower()
        if role_key not in ("admin", "super_admin", "ceo", "hr", "accountant"):
            return jsonify({
                "success": False,
                "error": "Bu amal uchun administrator huquqi kerak.",
                "code": "FORBIDDEN"
            }), 403
        return fn(*args, **kwargs)
    return wrapper


def require_superadmin(fn):
    """Require a valid Superadmin token."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        payload = get_authenticated_payload(max_age=SUPERADMIN_TOKEN_MAX_AGE)
        if not payload or str(payload.get("roleKey", "")).upper() != "SUPER_ADMIN":
            return jsonify({
                "success": False,
                "error": "Superadmin avtorizatsiyasi talab qilinadi.",
                "code": "SUPERADMIN_AUTH_REQUIRED"
            }), 401
        return fn(*args, **kwargs)
    return wrapper
