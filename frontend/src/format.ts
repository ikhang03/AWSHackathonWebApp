/** Format an integer amount of VND like `190.000 ₫`. */
export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')} ₫`;
}

/** Shipping: free from a 500.000 ₫ subtotal, otherwise 30.000 ₫ (backend is the source of truth). */
export const FREE_SHIPPING_THRESHOLD = 500_000;
export const FLAT_SHIPPING_FEE = 30_000;

export function shippingFee(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
}
