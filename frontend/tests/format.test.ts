import { describe, expect, it } from 'vitest';
import { formatVnd, shippingFee } from '../src/format';

describe('formatVnd', () => {
  it('formats an integer VND amount', () => {
    expect(formatVnd(190_000)).toBe('190.000 ₫');
  });

  it('formats millions', () => {
    expect(formatVnd(14_900_000)).toBe('14.900.000 ₫');
  });
});

describe('shippingFee', () => {
  it('is 30.000 below the threshold', () => {
    expect(shippingFee(490_000)).toBe(30_000);
  });

  it('is free from 500.000', () => {
    expect(shippingFee(500_000)).toBe(0);
    expect(shippingFee(14_900_000)).toBe(0);
  });
});
