import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../cart';
import { formatVnd, shippingFee } from '../format';

export function CartPage() {
  const cart = useCart();
  const navigate = useNavigate();
  const shipping = shippingFee(cart.subtotal);

  if (cart.items.length === 0) {
    return (
      <main className="page">
        <h1>Giỏ hàng</h1>
        <p className="empty">Giỏ hàng đang trống.</p>
        <Link to="/" className="btn-secondary">
          Xem thiết bị
        </Link>
      </main>
    );
  }

  return (
    <main className="page">
      <h1>Giỏ hàng</h1>
      <table className="cart-table panel">
        <thead>
          <tr>
            <th>Thiết bị</th>
            <th>Đơn giá</th>
            <th>Số lượng</th>
            <th>Thành tiền</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {cart.items.map((i) => (
            <tr key={i.product_id}>
              <td className="cart-name">
                <Link to={`/san-pham/${i.product_id}`}>{i.name}</Link>
              </td>
              <td>{formatVnd(i.price)}</td>
              <td>
                <input
                  type="number"
                  min={1}
                  max={i.stock}
                  value={i.quantity}
                  aria-label={`Số lượng ${i.name}`}
                  onChange={(e) => cart.setQuantity(i.product_id, Number(e.target.value) || 0)}
                />
              </td>
              <td>{formatVnd(i.price * i.quantity)}</td>
              <td>
                <button className="btn-danger" onClick={() => cart.remove(i.product_id)}>
                  Xóa
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="totals panel">
        <div className="totals-row">
          <span>Tạm tính</span>
          <span>{formatVnd(cart.subtotal)}</span>
        </div>
        <div className="totals-row">
          <span>Phí giao hàng</span>
          <span>{shipping === 0 ? 'Miễn phí' : formatVnd(shipping)}</span>
        </div>
        <div className="totals-row total">
          <span>Tổng cộng</span>
          <span>{formatVnd(cart.subtotal + shipping)}</span>
        </div>
        <p className="totals-hint">
          Miễn phí giao hàng từ {formatVnd(500_000)} tạm tính.
        </p>
        <button className="btn-primary" onClick={() => navigate('/thanh-toan')}>
          Đặt hàng
        </button>
      </div>
    </main>
  );
}
