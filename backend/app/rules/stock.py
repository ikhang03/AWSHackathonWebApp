"""Stock rules. Single source of truth for what can be bought."""

BATTERY_CATEGORIES = {"laptop", "dien-thoai", "may-tinh-bang"}


def can_buy(stock: int, quantity: int) -> bool:
    """A quantity can be bought when it is at least 1 and at most the stock."""
    return quantity >= 1 and stock >= quantity


def validate_battery(category: str, battery: int | None) -> int | None:
    """Battery is an integer 0-100, required for devices, absent for accessories."""
    if category not in BATTERY_CATEGORIES:
        return None
    if battery is None or not isinstance(battery, int) or not 0 <= battery <= 100:
        raise ValueError("battery must be an integer from 0 to 100 for laptops, phones and tablets")
    return battery
