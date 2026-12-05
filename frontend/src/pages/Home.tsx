import { useEffect, useMemo, useState } from 'react';
import { fetchProducts, type Product } from '../api';
import { ProductCard } from '../components/ProductCard';
import { GRADE_INFO } from '../components/GradeBadge';

export const CATEGORY_OPTIONS = [
  { slug: 'laptop', name: 'Laptop' },
  { slug: 'dien-thoai', name: 'Điện thoại' },
  { slug: 'may-tinh-bang', name: 'Máy tính bảng' },
  { slug: 'phu-kien', name: 'Phụ kiện' },
];

/** Case-insensitive search: also ignores Vietnamese diacritics. */
function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [grade, setGrade] = useState('');
  const [sort, setSort] = useState('default');

  useEffect(() => {
    fetchProducts()
      .then(setProducts)
      .catch((e) => setError(String(e)));
  }, []);

  const filtered = useMemo(() => {
    const q = normalize(search.trim());
    const list = products.filter((p) => {
      if (q && !normalize(p.name).includes(q)) return false;
      if (category && p.category !== category) return false;
      if (grade && p.grade !== grade) return false;
      return true;
    });
    switch (sort) {
      case 'price-asc':
        return [...list].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...list].sort((a, b) => b.price - a.price);
      case 'battery-desc':
        return [...list].sort((a, b) => (b.battery ?? -1) - (a.battery ?? -1));
      default:
        return list;
    }
  }, [products, search, category, grade, sort]);

  return (
    <main className="page">
      <section className="hero">
        <p className="hero-tagline">Mỗi thiết bị cũ, một vòng đời mới</p>
        <h1>Thiết bị đã kiểm định</h1>
        <p className="hero-sub">
          Mỗi máy đều có grade tình trạng và pin đo thật. Bạn biết chính xác mình mua gì.
        </p>
      </section>

      <div className="filters">
        <input
          type="search"
          placeholder="Tìm theo tên…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Tìm theo tên"
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Lọc danh mục">
          <option value="">Mọi danh mục</option>
          {CATEGORY_OPTIONS.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select value={grade} onChange={(e) => setGrade(e.target.value)} aria-label="Lọc grade">
          <option value="">Mọi grade</option>
          {Object.entries(GRADE_INFO).map(([code, info]) => (
            <option key={code} value={code}>
              {info.label}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sắp xếp">
          <option value="default">Sắp xếp: mặc định</option>
          <option value="price-asc">Giá: thấp → cao</option>
          <option value="price-desc">Giá: cao → thấp</option>
          <option value="battery-desc">Pin: cao → thấp</option>
        </select>
      </div>

      {error && <p className="error">Không tải được sản phẩm: {error}</p>}

      <div className="grid">
        {filtered.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
      {!error && filtered.length === 0 && <p className="empty">Không có thiết bị nào khớp.</p>}
    </main>
  );
}
