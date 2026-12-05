# Requirements (Lean)

Source of truth: `docs/requirements.md`, `docs/TECH_STACK.md`, `docs/BRAND.md`, anchor memory `docs/NEO-BOOT-MEMORY.md`.

## Intent
Build the Take Ownership web shop (store + admin) per the challenge. Required part first; bonus only after all 8 success criteria.

## Functional
- Store: home grid (photo, name, price, grade badge, battery number, search case-insensitive, category + grade filter, "Sold out"), product page (details, battery bar, stock, qty picker, add to cart), cart (header count of units, qty edit, subtotal/shipping/total), checkout (name/phone/email/address all required, validation), confirmation page (order code + total).
- Admin: products table (add/edit, grade + battery, optional photo), orders table (newest first, code, customer, total, status).
- Records: Product (id, name, category, grade, battery, price, stock, description, image), Order (code, customer, lines, shipping, total, status, created).

## Business rules
- Grades: A (Like new), B (Light wear), C (Visible wear), Parts (For parts), distinct badge colors.
- Battery: integer 0-100, required for Laptop/Phone/Tablet, absent for Accessory.
- Money: integer VND, format `190.000 ₫` in frontend. Shipping free at subtotal >= 500.000 ₫, else 30.000 ₫. Total = subtotal + shipping.
- Stock: can't buy sold-out or above stock; ordering lowers stock.

## Technical (hard constraints)
- Frontend: Node 22.12+, TS, React, Vite in `frontend/`.
- Backend: Python 3.12, uv, FastAPI in `backend/`; `pyproject.toml` + `uv.lock` at root; npm workspaces; root commands `install` (postinstall uv sync), `dev` (both), `seed` (reset + delete orders), `test` (all, fail if any fails).
- One SQLite file, SQLAlchemy Core, no raw SQL, auto-seed on empty DB, images served from `seed/images/`.
- Tests: pytest (shipping + stock), Vitest, one Playwright e2e in `e2e/` (channel chrome, self-starting, own test DB).
- Offline except Google Fonts. No browser console errors.

## Out of scope
Login, online payment, discount codes, per-device serials, image upload, email, dark mode, phone layout, deployment.
