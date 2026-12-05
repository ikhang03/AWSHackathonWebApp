import { useEffect, useState } from 'react';
import { fetchProducts, type Product } from './api';

export function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProducts()
      .then(setProducts)
      .catch((e) => setError(String(e)));
  }, []);

  if (error) return <p className="page">Không tải được sản phẩm: {error}</p>;

  return (
    <main className="page">
      <h1>Thiết bị của shop</h1>
      <ul className="product-list">
        {products.map((p) => (
          <li key={p.id} className="product-row">
            <span>{p.name}</span>
            <span>{p.grade}</span>
            <span>{p.battery !== null ? `${p.battery}%` : '—'}</span>
            <span>{p.price.toLocaleString('vi-VN')} ₫</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
