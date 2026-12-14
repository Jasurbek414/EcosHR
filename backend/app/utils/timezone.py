"""Timezone helpers standardized on Asia/Tashkent (UTC+05:00)."""

from datetime import datetime, timedelta, timezone

TASHKENT_TZ = timezone(timedelta(hours=5))


def now_tashkent() -> datetime:
    """Return timezone-aware current datetime in Asia/Tashkent."""
    return datetime.now(TASHKENT_TZ)


def now_tashkent_naive() -> datetime:
    """Return naive current datetime in Asia/Tashkent for SQLite DateTime columns."""
    return datetime.now(TASHKENT_TZ).replace(tzinfo=None)


def to_tashkent(dt: datetime | None) -> datetime | None:
    """Convert a naive (assumed UTC if stored by utcnow or local naive) or aware datetime to Tashkent naive."""
    if dt is None:
        return None
    if dt.tzinfo is not None:
        return dt.astimezone(TASHKENT_TZ).replace(tzinfo=None)
    return dt
