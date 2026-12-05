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
