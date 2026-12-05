import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { placeOrder } from '../api';
import { useCart } from '../cart';
import { formatVnd, shippingFee } from '../format';

interface Errors {
  customer_name?: string;
  phone?: string;
  email?: string;
  address?: string;
}

const PHONE_RE = /^0\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function CheckoutPage() {
  const cart = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ customer_name: '', phone: '', email: '', address: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const placed = useRef(false);

  const shipping = shippingFee(cart.subtotal);
  const total = cart.subtotal + shipping;

  // An empty cart only sends the visitor back before anything was placed.
  useEffect(() => {
    if (cart.items.length === 0 && !placed.current) navigate('/gio-hang', { replace: true });
  }, [cart.items.length, navigate]);

  function set(field: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validate(): boolean {
    const e: Errors = {};
    if (!form.customer_name.trim()) e.customer_name = 'Vui lòng nhập tên.';
    if (!form.phone.trim()) e.phone = 'Vui lòng nhập số điện thoại.';
    else if (!PHONE_RE.test(form.phone.trim()))
      e.phone = 'Số điện thoại gồm 10 chữ số, bắt đầu bằng 0 (vd 0901234567).';
    if (!form.email.trim()) e.email = 'Vui lòng nhập email.';
    else if (!EMAIL_RE.test(form.email.trim())) e.email = 'Email dạng name@domain.com.';
    if (!form.address.trim()) e.address = 'Vui lòng nhập địa chỉ.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    setApiError(null);
    if (!validate()) return;
    setBusy(true);
    try {
      const order = await placeOrder({
        customer_name: form.customer_name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        lines: cart.items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
      });
      placed.current = true;
      cart.clear();
      navigate(`/xac-nhan/${order.id}`, { state: { order } });
    } catch (err) {
      setApiError(err instanceof Error ? err.message : String(err));
      setBusy(false);
    }
  }

  const field = (name: keyof typeof form, label: string, type = 'text') => (
    <div className="field">
      <label htmlFor={`co-${name}`}>{label}</label>
      <input
        id={`co-${name}`}
        type={type}
        value={form[name]}
        onChange={(e) => set(name, e.target.value)}
        aria-invalid={Boolean(errors[name])}
      />
      {errors[name] && (
        <span id={`co-${name}-err`} className="field-error">
          {errors[name]}
        </span>
      )}
    </div>
  );

  return (
    <main className="page">
      <h1>Thanh toán</h1>
      <form className="checkout panel" onSubmit={submit} noValidate>
        {field('customer_name', 'Họ và tên')}
        {field('phone', 'Số điện thoại')}
        {field('email', 'Email', 'email')}
        <div className="field">
          <label htmlFor="co-address">Địa chỉ</label>
          <input
            id="co-address"
            value={form.address}
            onChange={(e) => set('address', e.target.value)}
            aria-invalid={Boolean(errors.address)}
          />
          {errors.address && <span className="field-error">{errors.address}</span>}
        </div>

        <div className="totals">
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
            <span>{formatVnd(total)}</span>
          </div>
        </div>

        {apiError && <p className="error">Đặt hàng không thành công: {apiError}</p>}

        <button className="btn-primary" type="submit" disabled={busy}>
          {busy ? 'Đang đặt…' : 'Đặt hàng'}
        </button>
        <p className="totals-hint">Không thanh toán online. Shop sẽ liên hệ bạn.</p>
      </form>
    </main>
  );
}
