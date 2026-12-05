import { Link } from 'react-router-dom';
import type { Product } from '../api';
import { formatVnd } from '../format';
import { BatteryBar } from './BatteryBar';
import { GradeBadge } from './GradeBadge';

export function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock === 0;
  return (
    <Link to={`/san-pham/${product.id}`} className={`card ${soldOut ? 'sold-out' : ''}`}>
      <div className="card-photo">
        {product.image ? (
          <img src={product.image} alt={product.name} loading="lazy" />
        ) : (
          <div className="photo-placeholder" />
        )}
        {soldOut && <span className="sold-out-tag">Hết hàng</span>}
      </div>
      <div className="card-body">
        <div className="card-top">
          <h3>{product.name}</h3>
          <GradeBadge grade={product.grade} />
        </div>
        <p className="card-category">{product.categoryName}</p>
        <BatteryBar value={product.battery} />
        <p className="card-stock">
          {product.stock === 0 ? (
            <span className="stock-out">Hết hàng</span>
          ) : product.stock <= 3 ? (
            <span className="stock-low">Còn {product.stock} máy</span>
          ) : (
            <span>Còn {product.stock} máy</span>
          )}
        </p>
        <p className="card-price">{formatVnd(product.price)}</p>
      </div>
    </Link>
  );
}
