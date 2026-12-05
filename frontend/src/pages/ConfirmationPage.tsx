import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import type { Order } from '../api';
import { fetchOrders } from '../api';
import { formatVnd } from '../format';

/** Confirmation: the order code and total, read from navigation state or the API. */
export function ConfirmationPage() {
  const { id } = useParams();
  const location = useLocation();
  const stateOrder = (location.state as { order?: Order } | null)?.order;
  const [order, setOrder] = useState<Order | null>(stateOrder ?? null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (order) return;
    fetchOrders()
      .then((orders) => {
        const found = orders.find((o) => String(o.id) === id);
        if (found) setOrder(found);
        else setError('Không tìm thấy đơn hàng.');
      })
      .catch(() => setError('Không tải được đơn hàng.'));
  }, [id, order]);

  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!order) return <main className="page"><p>Đang tải…</p></main>;

  return (
    <main className="page">
      <div className="confirmation panel">
        <h1>Đặt hàng thành công</h1>
        <p className="order-code">
          Mã đơn của bạn: <strong>{order.code}</strong>
        </p>
        <table className="cart-table">
          <tbody>
            {order.lines.map((l) => (
              <tr key={l.product_id}>
                <td className="cart-name">{l.name}</td>
                <td>×{l.quantity}</td>
                <td>{formatVnd(l.unit_price * l.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="totals">
          <div className="totals-row">
            <span>Phí giao hàng</span>
            <span>{order.shipping === 0 ? 'Miễn phí' : formatVnd(order.shipping)}</span>
          </div>
          <div className="totals-row total">
            <span>Tổng cộng</span>
            <span>{formatVnd(order.total)}</span>
          </div>
        </div>
        <p className="totals-hint">Shop sẽ gọi số {order.phone} để xác nhận.</p>
      </div>
    </main>
  );
}
