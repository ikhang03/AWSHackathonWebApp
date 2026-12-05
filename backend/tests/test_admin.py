"""Admin bonus rules: delete, status change with restock, overview stats."""

import pytest
from fastapi.testclient import TestClient

from app.db import get_engine
from app.main import make_app


@pytest.fixture
def client(tmp_path):
    engine = get_engine(tmp_path / "test-admin.db")
    app = make_app(engine)
    with TestClient(app) as c:
        yield c


def _place(client, product_id="d09", quantity=1):
    body = {
        "customer_name": "Lê Văn C",
        "phone": "0909876543",
        "email": "c@example.com",
        "address": "7 Phạm Ngọc Thạch, Q1, TP.HCM",
        "lines": [{"product_id": product_id, "quantity": quantity}],
    }
    r = client.post("/api/orders", json=body)
    assert r.status_code == 200, r.text
    return r.json()


def _stock(client, product_id):
    return next(
        p["stock"] for p in client.get("/api/products").json() if p["id"] == product_id
    )


class TestStatusChange:
    def test_new_to_shipping(self, client):
        order = _place(client)
        r = client.put(f"/api/orders/{order['id']}/status", json={"status": "Shipping"})
        assert r.status_code == 200
        assert r.json()["status"] == "Shipping"

    def test_cancel_returns_stock(self, client):
        before = _stock(client, "d09")
        order = _place(client, "d09", 3)
        assert _stock(client, "d09") == before - 3
        r = client.put(f"/api/orders/{order['id']}/status", json={"status": "Cancelled"})
        assert r.status_code == 200
        assert _stock(client, "d09") == before

    def test_cancelled_cannot_change_again(self, client):
        order = _place(client)
        client.put(f"/api/orders/{order['id']}/status", json={"status": "Cancelled"})
        r = client.put(f"/api/orders/{order['id']}/status", json={"status": "Shipping"})
        assert r.status_code == 422

    def test_unknown_status_rejected(self, client):
        order = _place(client)
        r = client.put(f"/api/orders/{order['id']}/status", json={"status": "Zzz"})
        assert r.status_code == 422


class TestDeleteProduct:
    def test_delete_unused_product(self, client):
        r = client.delete("/api/products/d06")
        assert r.status_code == 200
        assert client.get("/api/products/d06").status_code == 404

    def test_delete_ordered_product_refused(self, client):
        _place(client, "d09")
        r = client.delete("/api/products/d09")
        assert r.status_code == 422
        assert client.get("/api/products/d09").status_code == 200

    def test_delete_missing_product(self, client):
        assert client.delete("/api/products/nope").status_code == 404


class TestStats:
    def test_stats_after_orders(self, client):
        _place(client, "d09", 1)  # 190.000 + 30.000 = 220.000
        _place(client, "d05", 1)  # 4.900.000, free shipping
        stats = client.get("/api/admin/stats").json()
        assert stats["order_count"] == 2
        assert stats["revenue"] == 220_000 + 4_900_000

        # Low stock: stock <= 3 including sold-out.
        low = {p["id"]: p["stock"] for p in stats["low_stock"]}
        assert "d03" in low and low["d03"] == 0  # sold out
        assert "d08" in low and low["d08"] == 0
        assert "d06" in low and low["d06"] == 2
        assert "d04" in low and low["d04"] == 3
        assert "d01" not in low  # stock 4

    def test_cancelled_excluded_from_revenue(self, client):
        order = _place(client, "d05", 1)
        client.put(f"/api/orders/{order['id']}/status", json={"status": "Cancelled"})
        stats = client.get("/api/admin/stats").json()
        assert stats["revenue"] == 0
        assert stats["order_count"] == 1
