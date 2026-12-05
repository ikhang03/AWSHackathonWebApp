import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export interface CartItem {
  product_id: string;
  name: string;
  price: number;
  image: string | null;
  stock: number;
  quantity: number;
}

interface CartApi {
  items: CartItem[];
  count: number; // total units, not lines
  subtotal: number;
  add: (item: Omit<CartItem, 'quantity'>, quantity: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

const STORAGE_KEY = 'take-ownership-cart';

const CartContext = createContext<CartApi | null>(null);

function load(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as CartItem[]) : [];
    return Array.isArray(parsed) ? parsed.filter((i) => i && i.product_id && i.quantity >= 1) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const api = useMemo<CartApi>(() => {
    const add: CartApi['add'] = (item, quantity) => {
      setItems((prev) => {
        const existing = prev.find((i) => i.product_id === item.product_id);
        if (existing) {
          const nextQty = Math.min(existing.quantity + quantity, item.stock);
          return prev.map((i) => (i.product_id === item.product_id ? { ...i, ...item, quantity: nextQty } : i));
        }
        return [...prev, { ...item, quantity: Math.min(quantity, item.stock) }];
      });
    };

    return {
      items,
      count: items.reduce((n, i) => n + i.quantity, 0),
      subtotal: items.reduce((n, i) => n + i.price * i.quantity, 0),
      add,
      setQuantity: (productId, quantity) =>
        setItems((prev) =>
          quantity <= 0
            ? prev.filter((i) => i.product_id !== productId)
            : prev.map((i) =>
                i.product_id === productId ? { ...i, quantity: Math.min(quantity, i.stock) } : i,
              ),
        ),
      remove: (productId) => setItems((prev) => prev.filter((i) => i.product_id !== productId)),
      clear: () => setItems([]),
    };
  }, [items]);

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}

export function useCart(): CartApi {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
