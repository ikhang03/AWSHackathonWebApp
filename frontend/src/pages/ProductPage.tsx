import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchProduct } from '../api';
import { useCart } from '../cart';
import { BatteryBar } from '../components/BatteryBar';
import { GRADE_INFO, GradeBadge } from '../components/GradeBadge';
import { formatVnd } from '../format';

export function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const cart = useCart();
  const [product, setProduct] = useState<Awaited<ReturnType<typeof fetchProduct>> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setProduct(null);
    setError(null);
    if (id)
      fetchProduct(id)
        .then((p) => {
          setProduct(p);
          setQuantity(1);
        })
        .catch(() => setError('Không tìm thấy sản phẩm.'));
  }, [id]);

  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!product) return <main className="page"><p>Đang tải…</p></main>;

  const soldOut = product.stock === 0;
  const info = GRADE_INFO[product.grade] ?? { label: product.grade, meaning: '' };

  return (
    <main className="page">
      <div className="product-detail panel">
        <div className="product-photo">
          {product.image ? (
            <img src={product.image} alt={product.name} />
          ) : (
            <div className="photo-placeholder" />
          )}
        </div>
        <div className="product-info">
          <div className="card-top">
            <h1>{product.name}</h1>
            <GradeBadge grade={product.grade} />
          </div>
          <p className="card-category">{product.categoryName}</p>
          <p className="grade-meaning">
            Tình trạng: <strong>{info.label}</strong> ({info.meaning})
          </p>
          <BatteryBar value={product.battery} />
          <p className={soldOut ? 'stock-out' : 'stock-in'}>
            {soldOut ? 'Hết hàng' : `Còn ${product.stock} máy`}
          </p>
          <p className="product-price">{formatVnd(product.price)}</p>
          <p className="product-desc">{product.description}</p>

          <div className="buy-row">
            <label>
              Số lượng
              <input
                type="number"
                min={1}
                max={product.stock}
                value={quantity}
                disabled={soldOut}
                onChange={(e) =>
                  setQuantity(Math.max(1, Math.min(product.stock, Number(e.target.value) || 1)))
                }
              />
            </label>
            <button
              className="btn-primary"
              disabled={soldOut}
              onClick={() => {
                cart.add(
                  {
                    product_id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.image,
                    stock: product.stock,
                  },
                  quantity,
                );
                setAdded(true);
              }}
            >
              Thêm vào giỏ
            </button>
            {soldOut && <span className="sold-out-tag">Hết hàng</span>}
          </div>
          {added && !soldOut && (
            <p className="added-note">
              Đã thêm vào giỏ.{' '}
              <button className="btn-link" onClick={() => navigate('/gio-hang')}>
                Xem giỏ hàng
              </button>
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
