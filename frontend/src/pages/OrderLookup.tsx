import { useState, type FormEvent } from 'react';
import { fetchOrders, type Order } from '../api';
import { formatVnd } from '../format';

const STATUS_VN: Record<string, string> = {
  New: 'Mới',
  Shipping: 'Đang giao',
  Completed: 'Hoàn tất',
  Cancelled: 'Đã hủy',
};

/** Bonus: a customer enters a phone number and sees their orders and status. */
export function OrderLookup() {
  const [phone, setPhone] = useState('');
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    setError(null);
    setOrders(null);
    try {
      setOrders(await fetchOrders(phone.trim()));
    } catch {
      setError('Không tra được đơn. Thử lại sau.');
    }
  }

  return (
    <main className="page">
      <h1>Tra cứu đơn hàng</h1>
      <form className="lookup panel" onSubmit={submit}>
        <label className="field">
          Số điện thoại đã dùng khi đặt
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0901234567"
          />
        </label>
        <button className="btn-primary" type="submit">
          Tra cứu
        </button>
      </form>

      {error && <p className="error">{error}</p>}
      {orders !== null && orders.length === 0 && (
        <p className="empty">Không có đơn nào với số này.</p>
      )}
      {orders !== null && orders.length > 0 && (
        <table className="cart-table panel">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Ngày</th>
              <th>Tổng</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="mono">{o.code}</td>
                <td>{o.created_at.slice(0, 10)}</td>
                <td>{formatVnd(o.total)}</td>
                <td>{STATUS_VN[o.status] ?? o.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
