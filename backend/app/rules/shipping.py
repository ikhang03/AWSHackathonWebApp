"""Shipping rules. Single source of truth for shipping and totals."""

FREE_THRESHOLD = 500_000  # VND
FLAT_FEE = 30_000  # VND


def shipping_fee(subtotal: int) -> int:
    """Free from 500.000 VND subtotal, otherwise 30.000 VND."""
    if subtotal < 0:
        raise ValueError("subtotal must be >= 0")
    return 0 if subtotal >= FREE_THRESHOLD else FLAT_FEE


def total_price(subtotal: int) -> int:
    return subtotal + shipping_fee(subtotal)
