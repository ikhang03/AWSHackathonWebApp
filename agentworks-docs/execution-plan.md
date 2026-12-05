# Execution Plan (Lean)

One unit of work, built and verified step by step (user's order from the anchor memory). After each step: `npm run dev` + `npm test` sanity check, commit.

1. **Skeleton** — root `package.json` (workspaces, 4 commands, postinstall `uv sync`), `pyproject.toml` + `uv.lock`, FastAPI app with DB bootstrap, Vite React TS frontend with proxy, `npm run dev` runs both.
2. **Models + API + seed** — SQLAlchemy Core tables (products, orders, order_lines), auto-seed from `seed/seed-products.json` on empty DB, images route from `seed/images/`, products API.
3. **Rules + pytest** — shipping/stock modules in `backend/app/rules/`, pytest tests next to them, shipping + stock covered.
4. **Store pages** — home (grid/search/filter), product, cart, checkout, confirmation.
5. **Admin pages** — products (table/add/edit), orders (table).
6. **E2E** — Playwright test in `e2e/`, own DB, self-starting, chrome channel.
7. **Bonus** — only after 8 success criteria; then SUBMISSION.md, update anchor memory status, commit, push.

Verification gates per step: dev server boots, `npm test` green (from step 3), no console errors.
