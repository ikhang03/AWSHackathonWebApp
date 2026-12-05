"""Database setup: engine, tables, and first-run seeding. SQLAlchemy Core only."""

import json
import os
from pathlib import Path

from sqlalchemy import Column, ForeignKey, Integer, MetaData, String, Table, Text, create_engine, insert, select
from sqlalchemy.engine import Engine

BACKEND_DIR = Path(__file__).resolve().parents[1]
REPO_ROOT = BACKEND_DIR.parent
SEED_FILE = REPO_ROOT / "seed" / "seed-products.json"
DB_PATH = Path(os.environ.get("SHOP_DB", "")) if os.environ.get("SHOP_DB") else BACKEND_DIR / "data" / "shop.db"
DB_URL = f"sqlite:///{DB_PATH}"

CATEGORIES = {
    "laptop": "Laptop",
    "dien-thoai": "Phone",
    "may-tinh-bang": "Tablet",
    "phu-kien": "Accessory",
}
GRADES = ["A", "B", "C", "Parts"]
STATUSES = ["New", "Shipping", "Completed", "Cancelled"]

metadata = MetaData()

products = Table(
    "products",
    metadata,
    Column("id", String, primary_key=True),
    Column("name", String, nullable=False),
    Column("category", String, nullable=False),  # slug: laptop, dien-thoai, may-tinh-bang, phu-kien
    Column("grade", String, nullable=False),  # A, B, C, Parts
    Column("battery", Integer, nullable=True),  # None for accessories
    Column("price", Integer, nullable=False),  # VND integer
    Column("stock", Integer, nullable=False),
    Column("description", Text, nullable=False, default=""),
    Column("image", String, nullable=True),  # path relative to seed/
)

orders = Table(
    "orders",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("code", String, nullable=False, unique=True),
    Column("customer_name", String, nullable=False),
    Column("phone", String, nullable=False),
    Column("email", String, nullable=False),
    Column("address", String, nullable=False),
    Column("shipping", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", String, nullable=False, default="New"),
    Column("created_at", String, nullable=False),
)

order_lines = Table(
    "order_lines",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, ForeignKey("orders.id"), nullable=False),
    Column("product_id", String, ForeignKey("products.id"), nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
)


def get_engine(db_path: Path | None = None) -> Engine:
    if db_path is None:
        DB_PATH.parent.mkdir(parents=True, exist_ok=True)
        return create_engine(DB_URL)
    db_path.parent.mkdir(parents=True, exist_ok=True)
    return create_engine(f"sqlite:///{db_path}")


def init_db(engine: Engine) -> None:
    """Create tables and seed from the sample file when the products table is empty."""
    metadata.create_all(engine)
    with engine.connect() as conn:
        row = conn.execute(select(products).limit(1)).first()
    if row is None:
        seed_products(engine)


def seed_products(engine: Engine, source: Path = SEED_FILE) -> None:
    """Insert every product from the seed JSON. The table must be empty."""
    data = json.loads(source.read_text(encoding="utf-8"))
    with engine.begin() as conn:
        for p in data["products"]:
            conn.execute(
                insert(products).values(
                    id=p["id"],
                    name=p["name"],
                    category=p["category"],
                    grade=p["grade"],
                    battery=p["battery"],
                    price=p["price"],
                    stock=p["stock"],
                    description=p["description"],
                    image=p["image"],
                )
            )


def reset_db(engine: Engine) -> None:
    """Drop everything, recreate, and load the sample data. Orders are gone."""
    metadata.drop_all(engine)
    metadata.create_all(engine)
    seed_products(engine)
