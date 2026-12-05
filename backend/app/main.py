"""FastAPI app: JSON API for the shop, photos served from seed/images/."""

from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select

from .db import CATEGORIES, GRADES, get_engine, init_db, metadata, products
from .rules.shipping import FREE_THRESHOLD, FLAT_FEE, shipping_fee, total_price

REPO_ROOT = Path(__file__).resolve().parents[2]
IMAGES_DIR = REPO_ROOT / "seed" / "images"

engine = get_engine()
init_db(engine)

app = FastAPI(title="Take Ownership")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/images", StaticFiles(directory=IMAGES_DIR), name="images")


@app.get("/api/meta")
def meta() -> dict:
    return {
        "categories": CATEGORIES,
        "grades": GRADES,
        "shipping": {"freeThreshold": FREE_THRESHOLD, "flatFee": FLAT_FEE},
    }


@app.get("/api/products")
def list_products() -> list[dict]:
    with engine.connect() as conn:
        rows = conn.execute(select(products).order_by(products.c.id)).all()
    return [row_to_product(r) for r in rows]


@app.get("/api/products/{product_id}")
def get_product(product_id: str) -> dict:
    with engine.connect() as conn:
        row = conn.execute(select(products).where(products.c.id == product_id)).first()
    if row is None:
        raise HTTPException(status_code=404, detail="product not found")
    return row_to_product(r=row)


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
        "image": f"/images/{Path(r.image).name}" if r.image else None,
    }


@app.get("/api/shipping-preview")
def shipping_preview(subtotal: int) -> dict:
    fee = shipping_fee(subtotal)
    return {"subtotal": subtotal, "shipping": fee, "total": total_price(subtotal)}
