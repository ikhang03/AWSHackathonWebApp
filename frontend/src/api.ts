export interface Product {
  id: string;
  name: string;
  category: string;
  categoryName: string;
  grade: string;
  battery: number | null;
  price: number;
  stock: number;
  description: string;
  image: string | null;
}

export async function fetchProducts(): Promise<Product[]> {
  const res = await fetch('/api/products');
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export async function fetchProduct(id: string): Promise<Product> {
  const res = await fetch(`/api/products/${id}`);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export interface OrderLine {
  product_id: string;
  name: string;
  quantity: number;
  unit_price: number;
  image: string | null;
}

export interface Order {
  id: number;
  code: string;
  customer_name: string;
  phone: string;
  email: string;
  address: string;
  status: string;
  shipping: number;
  total: number;
  created_at: string;
  lines: OrderLine[];
}

export async function placeOrder(payload: {
  customer_name: string;
  phone: string;
  email: string;
  address: string;
  lines: { product_id: string; quantity: number }[];
}): Promise<Order> {
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: `API error ${res.status}` }));
    throw new Error(err.detail ?? `API error ${res.status}`);
  }
  return res.json();
}

export async function fetchOrders(phone?: string): Promise<Order[]> {
  const url = phone ? `/api/orders?phone=${encodeURIComponent(phone)}` : '/api/orders';
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export type ProductInput = Omit<Product, 'id' | 'categoryName' | 'image'> & { image: string | null };

export async function addProduct(input: Partial<ProductInput>): Promise<Product> {
  const res = await fetch('/api/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export async function updateProduct(id: string, input: Partial<ProductInput>): Promise<Product> {
  const res = await fetch(`/api/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export async function fetchImages(): Promise<string[]> {
  const res = await fetch('/api/images');
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

