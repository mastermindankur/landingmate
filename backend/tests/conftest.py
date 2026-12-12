import pytest

from app.core.rate_limit import limiter


@pytest.fixture(autouse=True)
def reset_rate_limiter() -> None:
    """Reset in-memory slowapi counters between tests."""
    limiter.reset()
