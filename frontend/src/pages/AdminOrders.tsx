import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchOrders, setOrderStatus, type Order } from '../api';
import { formatVnd } from '../format';

export const STATUS_VN: Record<string, string> = {
  New: 'Mới',
  Shipping: 'Đang giao',
  Completed: 'Hoàn tất',
  Cancelled: 'Đã hủy',
};

export function AdminOrders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    fetchOrders()
      .then(setOrders)
      .catch((e) => setError(String(e)));
  }, []);

  async function changeStatus(o: Order, status: string) {
    setError(null);
    try {
      await setOrderStatus(o.id, status);
      setOrders(await fetchOrders());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setOrders(await fetchOrders());
    }
  }

  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (orders === null) return <main className="page"><p>Đang tải…</p></main>;

  return (
    <main className="page">
      <h1>Đơn hàng</h1>
      <nav className="admin-nav">
        <Link to="/admin">Tổng quan</Link>
        <Link to="/admin/san-pham">Sản phẩm</Link>
      </nav>

      {orders.length === 0 && <p className="empty">Chưa có đơn nào.</p>}

      <table className="cart-table panel">
        <thead>
          <tr>
            <th>Mã đơn</th>
            <th>Ngày</th>
            <th>Khách</th>
            <th>Tổng</th>
            <th>Trạng thái</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <Fragment key={o.id}>
              <tr>
                <td className="mono">{o.code}</td>
                <td>{o.created_at.slice(0, 10)}</td>
                <td>
                  {o.customer_name}
                  <div className="mono small">{o.phone}</div>
                </td>
                <td className="mono">{formatVnd(o.total)}</td>
                <td>
                  <span className={`status-pill status-${o.status}`}>
                    {STATUS_VN[o.status] ?? o.status}
                  </span>
                  {o.status !== 'Cancelled' && (
                    <select
                      className="status-select"
                      value={o.status}
                      aria-label={`Trạng thái đơn ${o.code}`}
                      onChange={(e) => changeStatus(o, e.target.value)}
                    >
                      <option value="New">Mới</option>
                      <option value="Shipping">Đang giao</option>
                      <option value="Completed">Hoàn tất</option>
                      <option value="Cancelled">Hủy (trả hàng vào kho)</option>
                    </select>
                  )}
                </td>
                <td>
                  <button className="btn-link" onClick={() => setOpen(open === o.id ? null : o.id)}>
                    {open === o.id ? 'Ẩn' : 'Chi tiết'}
                  </button>
                </td>
              </tr>
              {open === o.id && (
                <tr>
                  <td colSpan={6}>
                    <div className="order-detail">
                      <p>
                        {o.address} — {o.email}
                      </p>
                      <table className="inner-table">
                        <tbody>
                          {o.lines.map((l) => (
                            <tr key={l.product_id}>
                              <td>{l.name}</td>
                              <td>×{l.quantity}</td>
                              <td className="mono">{formatVnd(l.unit_price)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <p className="mono small">
                        Ship: {o.shipping === 0 ? 'miễn phí' : formatVnd(o.shipping)} · Tổng: {formatVnd(o.total)}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </main>
  );
}
