import pytest

from app.rules.shipping import FLAT_FEE, FREE_THRESHOLD, shipping_fee, total_price
from app.rules.stock import can_buy, validate_battery


class TestShipping:
    def test_flat_fee_below_threshold(self):
        assert shipping_fee(100_000) == 30_000

    def test_free_at_threshold(self):
        assert shipping_fee(FREE_THRESHOLD) == 0

    def test_free_above_threshold(self):
        assert shipping_fee(20_000_000) == 0

    def test_fee_just_below_threshold(self):
        assert shipping_fee(499_999) == FLAT_FEE

    def test_total_adds_fee(self):
        assert total_price(100_000) == 130_000

    def test_total_free_shipping(self):
        assert total_price(500_000) == 500_000

    def test_negative_subtotal_rejected(self):
        with pytest.raises(ValueError):
            shipping_fee(-1)


class TestStock:
    def test_can_buy_normal(self):
        assert can_buy(4, 1) and can_buy(4, 4)

    def test_cannot_buy_more_than_stock(self):
        assert not can_buy(4, 5)

    def test_cannot_buy_sold_out(self):
        assert not can_buy(0, 1)

    def test_cannot_buy_zero(self):
        assert not can_buy(10, 0)

    def test_cannot_buy_negative(self):
        assert not can_buy(10, -2)


class TestBattery:
    def test_battery_required_for_devices(self):
        assert validate_battery("laptop", 92) == 92
        assert validate_battery("dien-thoai", 61) == 61
        assert validate_battery("may-tinh-bang", 100) == 100

    def test_battery_absent_for_accessory(self):
        assert validate_battery("phu-kien", 92) is None

    def test_battery_missing_for_device_rejected(self):
        with pytest.raises(ValueError):
            validate_battery("laptop", None)

    @pytest.mark.parametrize("bad", [-1, 101, "92"])
    def test_battery_out_of_range_rejected(self, bad):
        with pytest.raises(ValueError):
            validate_battery("laptop", bad)
