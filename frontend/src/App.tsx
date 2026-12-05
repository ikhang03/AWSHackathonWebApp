import { Route, Routes } from 'react-router-dom';
import { Header } from './components/Header';
import { CartProvider } from './cart';
import { AdminOrders } from './pages/AdminOrders';
import { AdminOverview } from './pages/AdminOverview';
import { AdminProducts } from './pages/AdminProducts';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ConfirmationPage } from './pages/ConfirmationPage';
import { Home } from './pages/Home';
import { OrderLookup } from './pages/OrderLookup';
import { ProductPage } from './pages/ProductPage';

export function App() {
  return (
    <CartProvider>
      <div className="shell">
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/san-pham/:id" element={<ProductPage />} />
          <Route path="/gio-hang" element={<CartPage />} />
          <Route path="/thanh-toan" element={<CheckoutPage />} />
          <Route path="/xac-nhan/:id" element={<ConfirmationPage />} />
          <Route path="/tra-cuu-don" element={<OrderLookup />} />
          <Route path="/admin" element={<AdminOverview />} />
          <Route path="/admin/san-pham" element={<AdminProducts />} />
          <Route path="/admin/don-hang" element={<AdminOrders />} />
          <Route path="*" element={<main className="page"><p className="empty">Không tìm thấy trang.</p></main>} />
        </Routes>
        <footer className="site-footer">Take Ownership — thiết bị cũ đã kiểm định.</footer>
      </div>
    </CartProvider>
  );
}
