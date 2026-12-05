"""Order business logic: create, list, fetch. All money is server-side."""

import uuid
from datetime import datetime, timezone

from sqlalchemy import select, update
from sqlalchemy.engine import Engine

from .db import order_lines, orders, products
from .rules.shipping import shipping_fee, total_price
from .rules.stock import can_buy


class OrderError(ValueError):
    """Rejected order: empty field, unknown product, or stock problem."""


def create_order(engine: Engine, payload: dict) -> dict:
    name = (payload.get("customer_name") or "").strip()
    phone = (payload.get("phone") or "").strip()
    email = (payload.get("email") or "").strip()
    address = (payload.get("address") or "").strip()
    if not name or not phone or not email or not address:
        raise OrderError("name, phone, email and address are all required")

    lines_in = payload.get("lines") or []
    if not lines_in:
        raise OrderError("order must have at least one line")

    with engine.begin() as conn:
        # Re-read products and compute prices from the DB, never the client.
        resolved = []
        subtotal = 0
        for line in lines_in:
            product_id = line.get("product_id")
            quantity = line.get("quantity")
            if not isinstance(product_id, str) or not isinstance(quantity, int):
                raise OrderError("each line needs product_id and integer quantity")
            row = conn.execute(select(products).where(products.c.id == product_id)).first()
            if row is None:
                raise OrderError(f"unknown product: {product_id}")
            if not can_buy(row.stock, quantity):
                raise OrderError(f"cannot buy {quantity} of {row.name}: only {row.stock} left")
            resolved.append((row, quantity))
            subtotal += row.price * quantity

        shipping = shipping_fee(subtotal)
        total = total_price(subtotal)
        code = "TO-" + uuid.uuid4().hex[:8].upper()
        created_at = datetime.now(timezone.utc).isoformat(timespec="seconds")

        cursor = conn.execute(
            orders.insert().values(
                code=code,
                customer_name=name,
                phone=phone,
                email=email,
                address=address,
                shipping=shipping,
                total=total,
                status="New",
                created_at=created_at,
            )
        )
        order_id = cursor.inserted_primary_key[0]
        for row, quantity in resolved:
            conn.execute(
                order_lines.insert().values(
                    order_id=order_id,
                    product_id=row.id,
                    quantity=quantity,
                    unit_price=row.price,
                )
            )
            conn.execute(
                update(products).where(products.c.id == row.id).values(stock=row.stock - quantity)
            )

    return get_order(engine, order_id)


def _order_dict(conn, order_row) -> dict:
    lines = conn.execute(
        select(order_lines, products.c.name, products.c.image).join(
            products, order_lines.c.product_id == products.c.id
        ).where(order_lines.c.order_id == order_row.id)
    ).all()
    return {
        "id": order_row.id,
        "code": order_row.code,
        "customer_name": order_row.customer_name,
        "phone": order_row.phone,
        "email": order_row.email,
        "address": order_row.address,
        "status": order_row.status,
        "shipping": order_row.shipping,
        "total": order_row.total,
        "created_at": order_row.created_at,
        "lines": [
            {
                "product_id": ln.product_id,
                "name": ln.name,
                "quantity": ln.quantity,
                "unit_price": ln.unit_price,
                "image": f"/images/{ln.image.rsplit('/', 1)[-1]}" if ln.image else None,
            }
            for ln in lines
        ],
    }


def list_orders(engine: Engine, phone: str | None = None) -> list[dict]:
    with engine.connect() as conn:
        stmt = select(orders).order_by(orders.c.id.desc())
        if phone:
            stmt = stmt.where(orders.c.phone == phone)
        rows = conn.execute(stmt).all()
        return [_order_dict(conn, r) for r in rows]


def set_order_status(engine: Engine, order_id: int, new_status: str) -> dict:
    """Change an order's status. Cancelling puts every item back in stock."""
    from .db import products as products_t

    if new_status not in ("New", "Shipping", "Completed", "Cancelled"):
        raise OrderError("unknown status")

    with engine.begin() as conn:
        order = conn.execute(select(orders).where(orders.c.id == order_id)).first()
        if order is None:
            raise LookupError("order not found")
        if order.status == new_status:
            return get_order(engine, order_id)
        if order.status == "Cancelled":
            raise OrderError("a cancelled order cannot change status")
        conn.execute(update(orders).where(orders.c.id == order_id).values(status=new_status))
        if new_status == "Cancelled":
            lines = conn.execute(
                select(order_lines).where(order_lines.c.order_id == order_id)
            ).all()
            for line in lines:
                row = conn.execute(
                    select(products_t).where(products_t.c.id == line.product_id)
                ).first()
                if row is not None:
                    conn.execute(
                        update(products_t)
                        .where(products_t.c.id == line.product_id)
                        .values(stock=row.stock + line.quantity)
                    )
    return get_order(engine, order_id)


def delete_product(engine: Engine, product_id: str) -> None:
    """Delete a product. Refused while it appears in any order (history is kept)."""
    with engine.begin() as conn:
        row = conn.execute(select(products).where(products.c.id == product_id)).first()
        if row is None:
            raise LookupError("product not found")
        used = conn.execute(
            select(order_lines.c.id).where(order_lines.c.product_id == product_id).limit(1)
        ).first()
        if used is not None:
            raise OrderError("this product appears in an order and cannot be deleted")
        conn.execute(products.delete().where(products.c.id == product_id))


def admin_stats(engine: Engine) -> dict:
    """Revenue (every order not cancelled, shipping included), orders, low stock."""
    with engine.connect() as conn:
        rows = conn.execute(select(orders.c.status, orders.c.total)).all()
        products_rows = conn.execute(
            select(products).where(products.c.stock <= 3).order_by(products.c.stock)
        ).all()
    active = [r for r in rows if r.status != "Cancelled"]
    return {
        "revenue": sum(r.total for r in active),
        "order_count": len(rows),
        "low_stock": [
            {"id": p.id, "name": p.name, "stock": p.stock, "grade": p.grade}
            for p in products_rows
        ],
    }



def get_order(engine: Engine, order_id: int) -> dict:
    with engine.connect() as conn:
        row = conn.execute(select(orders).where(orders.c.id == order_id)).first()
        if row is None:
            raise LookupError("order not found")
        return _order_dict(conn, row)
