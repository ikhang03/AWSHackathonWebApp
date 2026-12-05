import { expect, test, type ConsoleMessage } from '@playwright/test';

/**
 * End-to-end: a customer places an order.
 * The app is started by Playwright itself against a throwaway database.
 */
test.describe('place an order', () => {
  test('home shows the ten sample devices', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m: ConsoleMessage) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await page.goto('/');
    await expect(page.locator('.card')).toHaveCount(10);
    const first = page.locator('.card').first();
    await expect(first.locator('.badge')).toBeVisible();
    await expect(first.locator('.battery-number')).toBeVisible();
    await expect(page.locator('.sold-out-tag')).toHaveCount(2); // d03 + d08
    expect(errors).toEqual([]);
  });

  test('search and grade filter give the right results', async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder('Tìm theo tên…').fill('macbook');
    await expect(page.locator('.card')).toHaveCount(1);
    await expect(page.locator('.card').first()).toContainText('MacBook Air M1');

    await page.getByPlaceholder('Tìm theo tên…').fill('');
    await page.getByLabel('Lọc grade').selectOption('Parts');
    await expect(page.locator('.card')).toHaveCount(1);
    await expect(page.locator('.card').first()).toContainText('Fairphone 4');
  });

  test('full flow: add to cart, change quantity, place order, see the code', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m: ConsoleMessage) => {
      if (m.type() === 'error') errors.push(m.text());
    });

    await page.goto('/');
    await page.locator('.card', { hasText: 'MacBook Air M1' }).click();
    await expect(page).toHaveURL(/\/san-pham\/d01/);

    // Product page: battery, stock, quantity picker.
    await expect(page.locator('.battery-number')).toHaveText('92%');
    await expect(page.getByText('Còn 4 máy')).toBeVisible();

    await page.getByLabel('Số lượng').fill('2');
    await page.getByRole('button', { name: 'Thêm vào giỏ' }).click();
    await expect(page.locator('.cart-count')).toHaveText('2');

    // Cart: subtotal, free shipping above threshold.
    await page.locator('.cart-link').click();
    await expect(page.locator('.totals-row', { hasText: 'Tạm tính' })).toContainText('29.800.000 ₫');
    await expect(page.locator('.totals-row', { hasText: 'Phí giao hàng' })).toContainText('Miễn phí');
    await expect(page.locator('.totals-row.total')).toContainText('29.800.000 ₫');

    // Change the quantity down to 1: total follows.
    await page.getByLabel('Số lượng MacBook Air M1').fill('1');
    await expect(page.locator('.totals-row.total')).toContainText('14.900.000 ₫');

    // Add a cheap accessory, drop the laptop, and the shipping branch kicks in.
    await page.goto('/');
    await page.locator('.card', { hasText: 'Sạc USB-C 20 W' }).click();
    await expect(page).toHaveURL(/\/san-pham\/d09/);
    await page.getByLabel('Số lượng').fill('1');
    await page.getByRole('button', { name: 'Thêm vào giỏ' }).click();
    await expect(page.locator('.cart-count')).toHaveText('2');

    await page.locator('.cart-link').click();
    // Remove the MacBook line: subtotal 190.000 -> shipping 30.000.
    await page.locator('tr', { hasText: 'MacBook Air M1' }).getByRole('button', { name: 'Xóa' }).click();
    await page.getByLabel('Số lượng Sạc USB-C 20 W').fill('2');
    await expect(page.locator('.totals-row', { hasText: 'Phí giao hàng' })).toContainText('30.000 ₫');
    await expect(page.locator('.totals-row.total')).toContainText('410.000 ₫');

    // Go to checkout; empty fields are rejected with an error and no order.
    await page.getByRole('button', { name: 'Đặt hàng' }).click();
    await expect(page.getByRole('heading', { name: 'Thanh toán' })).toBeVisible();
    await page.getByRole('button', { name: 'Đặt hàng', exact: true }).click();
    await expect(page.locator('.field-error').first()).toBeVisible();

    // Invalid phone is rejected too.
    await page.getByLabel('Họ và tên').fill('Trần Thị B');
    await page.getByLabel('Số điện thoại').fill('123');
    await page.getByLabel('Email').fill('b@example.com');
    await page.getByLabel('Địa chỉ', { exact: true }).fill('45 Nguyễn Trãi, Q5, TP.HCM');
    await page.getByRole('button', { name: 'Đặt hàng', exact: true }).last().click();
    await expect(page.locator('.field-error').filter({ hasText: '10 chữ số' })).toBeVisible();

    // Valid data: the order goes through.
    await page.getByLabel('Số điện thoại').fill('0901234567');
    await page.getByRole('button', { name: 'Đặt hàng', exact: true }).last().click();
    await expect(page.locator('.order-code strong')).toContainText(/^TO-/);
    await expect(page.locator('.totals-row.total')).toContainText('410.000 ₫');

    // The order is in admin and the charger stock went down (30 -> 28).
    await page.goto('/admin/don-hang');
    await expect(page.locator('tbody tr').first()).toContainText('TO-');
    await expect(page.locator('tbody tr').first()).toContainText('Trần Thị B');

    await page.goto('/san-pham/d09');
    await expect(page.getByText('Còn 28 máy')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('sold-out devices cannot be bought', async ({ page }) => {
    await page.goto('/san-pham/d03');
    await expect(page.locator('.stock-out')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Thêm vào giỏ' })).toBeDisabled();
  });
});
