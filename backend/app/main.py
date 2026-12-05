"""FastAPI app: JSON API for the shop, photos served from seed/images/."""

import uuid
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import Engine, select, update

from .db import CATEGORIES, GRADES, get_engine, init_db, order_lines, orders, products
from .orders import (
    OrderError,
    admin_stats,
    create_order,
    delete_product as delete_product_logic,
    get_order,
    list_orders,
    set_order_status,
)
from .rules.shipping import FREE_THRESHOLD, FLAT_FEE, shipping_fee, total_price
from .rules.stock import can_buy, validate_battery

REPO_ROOT = Path(__file__).resolve().parents[2]
IMAGES_DIR = REPO_ROOT / "seed" / "images"


def make_app(engine: Engine) -> FastAPI:
    init_db(engine)

    app = FastAPI(title="Take Ownership")
    app.state.engine = engine

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.mount("/images", StaticFiles(directory=IMAGES_DIR), name="images")

    def db() -> Engine:
        return app.state.engine

    def row_to_product(r) -> dict:
        return {
            "id": r.id,
            "name": r.name,
            "category": r.category,
            "categoryName": CATEGORIES.get(r.category, r.category),
            "grade": r.grade,
            "battery": r.battery,
            "price": r.price,
            "stock": r.stock,
            "description": r.description,
            "image": f"/images/{r.image.rsplit('/', 1)[-1]}" if r.image else None,
        }

    @app.get("/api/meta")
    def meta() -> dict:
        return {
            "categories": CATEGORIES,
            "grades": GRADES,
            "shipping": {"freeThreshold": FREE_THRESHOLD, "flatFee": FLAT_FEE},
        }

    @app.get("/api/products")
    def list_products() -> list[dict]:
        with db().connect() as conn:
            rows = conn.execute(select(products).order_by(products.c.id)).all()
        return [row_to_product(r) for r in rows]

    @app.get("/api/products/{product_id}")
    def get_product(product_id: str) -> dict:
        with db().connect() as conn:
            row = conn.execute(select(products).where(products.c.id == product_id)).first()
        if row is None:
            raise HTTPException(status_code=404, detail="product not found")
        return row_to_product(row)

    def _product_values(body: dict, existing: Any = None) -> dict:
        category = body.get("category", existing.category if existing else None)
        if category not in CATEGORIES:
            raise HTTPException(422, "category must be laptop, dien-thoai, may-tinh-bang or phu-kien")
        grade = body.get("grade", existing.grade if existing else None)
        if grade not in GRADES:
            raise HTTPException(422, "grade must be A, B, C or Parts")
        raw_battery = body.get("battery", existing.battery if existing else None)
        try:
            battery = validate_battery(category, raw_battery)
        except ValueError as e:
            raise HTTPException(422, str(e))
        price = body.get("price", existing.price if existing else None)
        if not isinstance(price, int) or price < 0:
            raise HTTPException(422, "price must be a non-negative integer (VND)")
        stock = body.get("stock", existing.stock if existing else None)
        if not isinstance(stock, int) or stock < 0:
            raise HTTPException(422, "stock must be a non-negative integer")
        image = body.get("image", existing.image if existing else None)
        if image:
            # Only file names from seed/images/ are accepted.
            image = image.rsplit("/", 1)[-1]
            if not (IMAGES_DIR / image).is_file():
                raise HTTPException(422, f"image must be a file in seed/images/, or empty")
        return {
            "name": (body.get("name", existing.name if existing else "") or "").strip(),
            "category": category,
            "grade": grade,
            "battery": battery,
            "price": price,
            "stock": stock,
            "description": body.get("description", existing.description if existing else "") or "",
            "image": image,
        }

    @app.post("/api/products")
    def add_product(body: dict) -> dict:
        values = _product_values(body)
        if not values["name"]:
            raise HTTPException(422, "name is required")
        product_id = "p" + uuid.uuid4().hex[:6]
        with db().begin() as conn:
            conn.execute(products.insert().values(id=product_id, **values))
        return get_product(product_id)

    @app.put("/api/products/{product_id}")
    def edit_product(product_id: str, body: dict) -> dict:
        with db().connect() as conn:
            existing = conn.execute(select(products).where(products.c.id == product_id)).first()
        if existing is None:
            raise HTTPException(404, "product not found")
        values = _product_values(body, existing)
        with db().begin() as conn:
            conn.execute(update(products).where(products.c.id == product_id).values(**values))
        return get_product(product_id)

    @app.get("/api/images")
    def list_images() -> list[str]:
        return sorted(p.name for p in IMAGES_DIR.glob("*.jpg"))

    @app.post("/api/orders")
    def place_order(body: dict) -> dict:
        try:
            return create_order(db(), body)
        except OrderError as e:
            raise HTTPException(422, str(e))

    @app.get("/api/orders")
    def all_orders(phone: str | None = None) -> list[dict]:
        return list_orders(db(), phone)

    @app.get("/api/orders/{order_id}")
    def one_order(order_id: int) -> dict:
        try:
            return get_order(db(), order_id)
        except LookupError:
            raise HTTPException(404, "order not found")

    @app.put("/api/orders/{order_id}/status")
    def order_status(order_id: int, body: dict) -> dict:
        try:
            return set_order_status(db(), order_id, body.get("status", ""))
        except OrderError as e:
            raise HTTPException(422, str(e))
        except LookupError:
            raise HTTPException(404, "order not found")

    @app.delete("/api/products/{product_id}")
    def remove_product(product_id: str) -> dict:
        try:
            delete_product_logic(db(), product_id)
        except OrderError as e:
            raise HTTPException(422, str(e))
        except LookupError:
            raise HTTPException(404, "product not found")
        return {"deleted": product_id}

    @app.get("/api/admin/stats")
    def stats() -> dict:
        return admin_stats(db())

    @app.get("/api/shipping-preview")
    def shipping_preview(subtotal: int) -> dict:
        fee = shipping_fee(subtotal)
        return {"subtotal": subtotal, "shipping": fee, "total": total_price(subtotal)}

    return app


engine = get_engine()
app = make_app(engine)
