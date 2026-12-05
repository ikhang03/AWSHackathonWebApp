import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchStats, type AdminStats } from '../api';
import { formatVnd } from '../format';

/** Admin overview: revenue, orders, low-stock devices. */
export function AdminOverview() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStats()
      .then(setStats)
      .catch((e) => setError(String(e)));
  }, []);

  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!stats) return <main className="page"><p>Đang tải…</p></main>;

  return (
    <main className="page">
      <h1>Tổng quan</h1>
      <nav className="admin-nav">
        <Link to="/admin/san-pham">Sản phẩm</Link>
        <Link to="/admin/don-hang">Đơn hàng</Link>
      </nav>

      <div className="stat-grid">
        <div className="stat-card">
          <p className="stat-label">Doanh thu (chưa hủy)</p>
          <p className="stat-value">{formatVnd(stats.revenue)}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Số đơn hàng</p>
          <p className="stat-value">{stats.order_count}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Thiết bị ít hàng (≤3)</p>
          <p className="stat-value">{stats.low_stock.length}</p>
        </div>
      </div>

      <h2>Thiết bị cần nhập thêm</h2>
      {stats.low_stock.length === 0 ? (
        <p className="empty">Không có thiết bị nào dưới 4 máy.</p>
      ) : (
        <ul className="low-stock-list">
          {stats.low_stock.map((p) => (
            <li key={p.id}>
              <span>
                {p.name} <span className="mono small">({p.grade})</span>
              </span>
              <span className={p.stock === 0 ? 'stock-out' : 'stock-in'}>
                {p.stock === 0 ? 'Hết hàng' : `Còn ${p.stock}`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
