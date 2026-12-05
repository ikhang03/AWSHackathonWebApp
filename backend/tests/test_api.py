"""API tests on a throwaway database. The real shop DB is never touched."""

import pytest
from fastapi.testclient import TestClient

from app.db import get_engine
from app.main import make_app


@pytest.fixture
def client(tmp_path):
    engine = get_engine(tmp_path / "test-shop.db")
    app = make_app(engine)
    with TestClient(app) as c:
        yield c


def _products(client):
    return client.get("/api/products").json()


class TestProductsApi:
    def test_seeded_with_ten_products(self, client):
        assert len(_products(client)) == 10

    def test_product_has_grade_and_battery(self, client):
        d01 = next(p for p in _products(client) if p["id"] == "d01")
        assert d01["grade"] == "A"
        assert d01["battery"] == 92
        assert d01["stock"] == 4

    def test_image_route_serves_photo(self, client):
        assert client.get("/images/macbook-air-m1.jpg").status_code == 200

    def test_add_and_edit_product(self, client):
        body = {
            "name": "Sạc USB-C 45 W",
            "category": "phu-kien",
            "grade": "A",
            "battery": None,
            "price": 350_000,
            "stock": 5,
            "description": "Sạc nhanh hai cổng.",
            "image": "images/usb-c-charger-20w.jpg",
        }
        created = client.post("/api/products", json=body).json()
        assert created["battery"] is None
        assert created["price"] == 350_000

        edited = client.put(
            f"/api/products/{created['id']}", json={"stock": 2, "price": 300_000}
        ).json()
        assert edited["stock"] == 2
        assert edited["price"] == 300_000
        assert edited["battery"] is None

    def test_device_requires_battery(self, client):
        body = {
            "name": "Laptop X",
            "category": "laptop",
            "grade": "B",
            "battery": None,
            "price": 1_000_000,
            "stock": 1,
            "description": "",
        }
        assert client.post("/api/products", json=body).status_code == 422

    def test_bad_category_rejected(self, client):
        body = {
            "name": "X",
            "category": "tv",
            "grade": "A",
            "battery": 50,
            "price": 1,
            "stock": 1,
            "description": "",
        }
        assert client.post("/api/products", json=body).status_code == 422


def _order_body(lines, **extra):
    body = {
        "customer_name": "Nguyễn Văn A",
        "phone": "0901234567",
        "email": "a@example.com",
        "address": "123 Lê Lợi, Q1, TP.HCM",
        "lines": lines,
    }
    body.update(extra)
    return body


class TestOrdersApi:
    def test_place_order_lowers_stock(self, client):
        order = client.post(
            "/api/orders", json=_order_body([{"product_id": "d01", "quantity": 2}])
        ).json()
        d01 = next(p for p in _products(client) if p["id"] == "d01")
        assert d01["stock"] == 2
        assert order["status"] == "New"
        assert order["total"] == 2 * 14_900_000  # free shipping above threshold
        assert order["code"].startswith("TO-")

    def test_shipping_applied_below_threshold(self, client):
        order = client.post(
            "/api/orders", json=_order_body([{"product_id": "d09", "quantity": 1}])
        ).json()
        assert order["shipping"] == 30_000
        assert order["total"] == 190_000 + 30_000

    def test_free_shipping_at_threshold(self, client):
        order = client.post(
            "/api/orders", json=_order_body([{"product_id": "d05", "quantity": 1}])
        ).json()
        assert order["shipping"] == 0
        assert order["total"] == 4_900_000

    def test_sold_out_cannot_be_bought(self, client):
        # d03 and d08 start sold out.
        response = client.post(
            "/api/orders", json=_order_body([{"product_id": "d03", "quantity": 1}])
        )
        assert response.status_code == 422
        assert "only 0 left" in response.json()["detail"]

    def test_above_stock_cannot_be_bought(self, client):
        response = client.post(
            "/api/orders", json=_order_body([{"product_id": "d01", "quantity": 5}])
        )
        assert response.status_code == 422

    def test_missing_customer_field_rejected(self, client):
        for missing in ("customer_name", "phone", "email", "address"):
            body = _order_body([{"product_id": "d09", "quantity": 1}])
            body[missing] = ""
            assert client.post("/api/orders", json=body).status_code == 422

    def test_empty_cart_rejected(self, client):
        assert client.post("/api/orders", json=_order_body([])).status_code == 422

    def test_order_lists_newest_first(self, client):
        client.post("/api/orders", json=_order_body([{"product_id": "d09", "quantity": 1}]))
        client.post("/api/orders", json=_order_body([{"product_id": "d05", "quantity": 2}]))
        listed = client.get("/api/orders").json()
        assert len(listed) == 2
        assert listed[0]["id"] > listed[1]["id"]

    def test_get_order_detail(self, client):
        order = client.post(
            "/api/orders", json=_order_body([{"product_id": "d01", "quantity": 1}])
        ).json()
        detail = client.get(f"/api/orders/{order['id']}").json()
        assert detail["code"] == order["code"]
        assert detail["lines"][0]["name"] == "MacBook Air M1"
        assert detail["lines"][0]["unit_price"] == 14_900_000
