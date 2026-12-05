import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  addProduct,
  deleteProduct,
  fetchImages,
  fetchProducts,
  updateProduct,
  type Product,
} from '../api';
import { CATEGORY_OPTIONS } from './Home';
import { GRADE_INFO, GradeBadge } from '../components/GradeBadge';
import { formatVnd } from '../format';

type FormState = {
  name: string;
  category: string;
  grade: string;
  battery: string;
  price: string;
  stock: string;
  description: string;
  image: string;
};

const EMPTY: FormState = {
  name: '',
  category: 'laptop',
  grade: 'A',
  battery: '',
  price: '',
  stock: '',
  description: '',
  image: '',
};

const DEVICE_CATEGORIES = ['laptop', 'dien-thoai', 'may-tinh-bang'];

export function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [deleted, setDeleted] = useState<string | null>(null);

  const reload = useCallback(() => {
    fetchProducts()
      .then(setProducts)
      .catch((e) => setError(String(e)));
  }, []);

  useEffect(() => {
    reload();
    fetchImages().then(setImages).catch(() => setImages([]));
  }, [reload]);

  async function onDelete(p: Product) {
    setError(null);
    if (!window.confirm(`Xóa "${p.name}"? Hành động này không hoàn tác.`)) return;
    try {
      await deleteProduct(p.id);
      setDeleted(p.name);
      if (editingId === p.id) {
        setEditingId(null);
        setForm(EMPTY);
      }
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  const needsBattery = DEVICE_CATEGORIES.includes(form.category);

  function startEdit(p: Product) {
    setEditingId(p.id);
    setSaved(false);
    setError(null);
    setForm({
      name: p.name,
      category: p.category,
      grade: p.grade,
      battery: p.battery === null ? '' : String(p.battery),
      price: String(p.price),
      stock: String(p.stock),
      description: p.description,
      image: p.image ? p.image.split('/').pop() ?? '' : '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function startAdd() {
    setEditingId(null);
    setForm(EMPTY);
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    setError(null);
    setSaved(false);
    const battery: number | null = needsBattery ? Number(form.battery) : null;
    const payload = {
      name: form.name,
      category: form.category,
      grade: form.grade,
      battery,
      price: Number(form.price),
      stock: Number(form.stock),
      description: form.description,
      image: form.image ? `images/${form.image}` : null,
    };
    if (needsBattery && (battery === null || !Number.isInteger(battery) || battery < 0 || battery > 100)) {
      setError('Battery phải là số nguyên 0-100 với laptop, điện thoại, máy tính bảng.');
      return;
    }
    if (!Number.isInteger(payload.price) || payload.price < 0 || !Number.isInteger(payload.stock) || payload.stock < 0) {
      setError('Giá và số lượng phải là số nguyên không âm.');
      return;
    }
    try {
      if (editingId) await updateProduct(editingId, payload);
      else await addProduct(payload);
      setSaved(true);
      setEditingId(null);
      setForm(EMPTY);
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <main className="page">
      <h1>Quản lý sản phẩm</h1>
      <nav className="admin-nav">
        <Link to="/admin">Tổng quan</Link>
        <Link to="/admin/don-hang">Đơn hàng</Link>
      </nav>

      <form className="panel product-form" onSubmit={submit}>
        <h2>{editingId ? `Sửa sản phẩm (${editingId})` : 'Thêm sản phẩm'}</h2>
        {saved && <p className="stock-in">Đã lưu.</p>}
        {deleted && <p className="stock-in">Đã xóa: {deleted}</p>}
        {error && <p className="error">{error}</p>}
        <div className="form-grid">
          <label className="field">
            Tên
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <label className="field">
            Danh mục
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Grade
            <select value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })}>
              {Object.entries(GRADE_INFO).map(([code, info]) => (
                <option key={code} value={code}>
                  {info.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Battery {needsBattery ? '(0–100)' : '(không có)'}
            <input
              type="number"
              min={0}
              max={100}
              value={form.battery}
              disabled={!needsBattery}
              onChange={(e) => setForm({ ...form, battery: e.target.value })}
            />
          </label>
          <label className="field">
            Giá (VND)
            <input
              type="number"
              min={0}
              step={1000}
              value={form.price}
              required
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </label>
          <label className="field">
            Số lượng
            <input
              type="number"
              min={0}
              value={form.stock}
              required
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
            />
          </label>
          <label className="field span-2">
            Mô tả
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </label>
          <label className="field span-2">
            Ảnh
            <select value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })}>
              <option value="">Không có ảnh</option>
              {images.map((img) => (
                <option key={img} value={img}>
                  {img}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="buy-row">
          <button className="btn-primary" type="submit">
            {editingId ? 'Lưu thay đổi' : 'Thêm sản phẩm'}
          </button>
          {editingId && (
            <button className="btn-secondary" type="button" onClick={startAdd}>
              Hủy sửa, thêm mới
            </button>
          )}
        </div>
      </form>

      <table className="cart-table panel">
        <thead>
          <tr>
            <th>ID</th>
            <th>Tên</th>
            <th>Danh mục</th>
            <th>Grade</th>
            <th>Battery</th>
            <th>Giá</th>
            <th>Tồn</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td className="mono">{p.id}</td>
              <td>
                <Link to={`/san-pham/${p.id}`}>{p.name}</Link>
              </td>
              <td>{p.categoryName}</td>
              <td>
                <GradeBadge grade={p.grade} />
              </td>
              <td className="mono">{p.battery === null ? '—' : `${p.battery}%`}</td>
              <td className="mono">{formatVnd(p.price)}</td>
              <td className={p.stock === 0 ? 'stock-out' : ''}>{p.stock}</td>
              <td>
                <button className="btn-link" onClick={() => startEdit(p)}>
                  Sửa
                </button>
                <button className="btn-danger" onClick={() => onDelete(p)}>
                  Xóa
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
