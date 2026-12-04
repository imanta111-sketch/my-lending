import { test, expect } from '@playwright/test';

test.describe('страница портфолио', () => {
  test('открывается, озаглавлена и помечена noindex', async ({ page }) => {
    await page.goto('/portfolio/');
    await expect(page.locator('h1')).toHaveText('Меньше рутины — больше времени на жизнь');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    expect(await page.locator('html').getAttribute('lang')).toBe('ru');
  });

  test('не обещает английскую версию', async ({ page }) => {
    await page.goto('/portfolio/');
    await expect(page.locator('link[rel="alternate"]')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'EN' })).toHaveCount(0);
  });

  test('главная по-прежнему объявляет обе версии', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
  });

  test('в шапке имя кириллицей и переключатель темы, без меню лендинга', async ({ page }) => {
    await page.goto('/portfolio/');
    await expect(page.getByText('Рита Романовская').first()).toBeVisible();
    await expect(page.locator('[data-theme-toggle]')).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'Цены' })).toHaveCount(0);
  });

  test('тема переключается и при заблокированном хранилище', async ({ page }) => {
    await page.addInitScript(() => {
      const boom = () => {
        throw new Error('storage disabled');
      };
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        value: { getItem: boom, setItem: boom, removeItem: boom, clear: boom, key: boom, length: 0 },
      });
    });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/portfolio/');
    await expect(page.locator('h1')).toBeVisible();
    await page.locator('[data-theme-toggle]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', /light|dark/);
    expect(errors).toEqual([]);
  });
});

test.describe('светлая система', () => {
  test.use({ colorScheme: 'light' });

  test('портфолио всё равно тёмное — страницу согласовали тёмной', async ({ page }) => {
    await page.goto('/portfolio/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('но выбор читателя сильнее запасной темы', async ({ page }) => {
    await page.goto('/portfolio/');
    await page.locator('[data-theme-toggle]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('главная на светлой системе остаётся светлой', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });
});
