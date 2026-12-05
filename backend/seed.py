"""CLI: reset the database to the sample data and delete every order.

Run from the repo root via `npm run seed` (which calls: uv run --directory backend python seed.py).
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from app.db import get_engine, reset_db  # noqa: E402


def main() -> None:
    engine = get_engine()
    reset_db(engine)
    print("Database reset: sample products loaded, all orders deleted.")


if __name__ == "__main__":
    main()
