import { Link } from 'react-router-dom';
import { useCart } from '../cart';

export function Header() {
  const { count } = useCart();
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand">
          Take <span>Ownership</span>
        </Link>
        <nav className="header-nav">
          <Link to="/tra-cuu-don">Tra cứu đơn</Link>
          <Link to="/admin/san-pham">Quản lý</Link>
          <Link to="/gio-hang" className="cart-link">
            Giỏ hàng
            <span className="cart-count">{count}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
