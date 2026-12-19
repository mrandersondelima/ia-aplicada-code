// e2e/checkout.spec.ts   (npm i -D @playwright/test && npx playwright install)
import { test, expect } from '@playwright/test';

test('compra um café com Pix', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('button', { name: 'Adicionar Café ao carrinho' }).click();
  await page.getByRole('link', { name: 'Carrinho' }).click();
  await page.getByLabel('CEP').fill('60000000');
  await page.getByRole('radio', { name: 'Pix' }).check();
  await page.getByRole('button', { name: 'Pagar' }).click();
  await expect(page.getByRole('heading', { name: 'Pedido confirmado' })).toBeVisible();
});
