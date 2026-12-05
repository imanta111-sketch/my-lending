import { test, expect } from '@playwright/test';

/**
 * Запасная подсказка под кнопкой MAX. Литерал, а не импорт из src/data/portfolio.ts:
 * тот модуль импортирует PNG, которые загрузчик Playwright разобрать не может.
 * Строка должна совпадать с `portfolio.contact.maxPlain` — если её поменяют, тест упадёт,
 * и это правильное направление связи: страница обещает читателю ровно это.
 */
const MAX_PLAIN = 'Ссылка не открылась? Напишите во ВКонтакте, в телеграм или на почту — отвечу там же.';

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

  test('четыре плитки, каждая ведёт наружу и в новую вкладку', async ({ page }) => {
    await page.goto('/portfolio/');
    const tiles = page.locator('[data-tile]');
    await expect(tiles).toHaveCount(4);
    const hrefs = ['/works/privychki/', '/works/zapis/', '/works/matematika/', '/'];
    for (const [i, href] of hrefs.entries()) {
      const link = tiles.nth(i).getByRole('link');
      await expect(link).toHaveAttribute('href', href);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
    }
  });

  test('у каждой плитки есть картинка', async ({ page }) => {
    await page.goto('/portfolio/');
    await expect(page.locator('[data-tile] img')).toHaveCount(4);
  });

  test('плитка записи помечена как демо', async ({ page }) => {
    await page.goto('/portfolio/');
    await expect(page.locator('[data-tile="zapis"]')).toContainText(/демо/i);
  });

  test('на узком экране названия не вылезают за плитку', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/portfolio/');
    const docWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(docWidth).toBeLessThanOrEqual(320);
    for (const tile of await page.locator('[data-tile]').all()) {
      const box = (await tile.boundingBox())!;
      expect(box.width).toBeLessThanOrEqual(320);
    }
  });

  test('четыре боли, каждая с примером', async ({ page }) => {
    await page.goto('/portfolio/');
    await expect(page.locator('[data-pain]')).toHaveCount(4);
    await expect(page.locator('[data-pain]').first()).toContainText('не тем, чем хочу');
  });

  test('четыре кейса, в каждом боль, решение и результат', async ({ page }) => {
    await page.goto('/portfolio/');
    const cases = page.locator('[data-case]');
    await expect(cases).toHaveCount(4);
    for (const c of await cases.all()) {
      await expect(c.locator('[data-case-pain]')).toHaveCount(1);
      await expect(c.locator('[data-case-solution]')).toHaveCount(1);
      await expect(c.locator('[data-case-result]')).toHaveCount(1);
    }
  });

  test('кейс записи не обещает напоминаний', async ({ page }) => {
    await page.goto('/portfolio/');
    await expect(page.locator('[data-case="zapis"]')).not.toContainText(/напомина/i);
    await expect(page.locator('[data-case="zapis"]')).toContainText(/демо/i);
  });

  test('кейс по математике не обещает разбора решения — приложение даёт подсказки', async ({ page }) => {
    // В самом приложении написано: «Готовых ответов я не даю — только подсказки».
    // Кейс не должен обещать больше: читатель проверяет это в один клик по плитке.
    await page.goto('/portfolio/');
    await expect(page.locator('[data-case="matematika"]')).toBeVisible();
    await expect(page.locator('[data-case="matematika"]')).not.toContainText(/шаг за шагом|разбирает решение|объясняет решение/i);
  });

  test('в кейсах нет картинок — они уже отработали в плитках', async ({ page }) => {
    await page.goto('/portfolio/');
    await expect(page.locator('[data-case] img')).toHaveCount(0);
  });

  test('на странице нет цен и слов о себе из запретного списка', async ({ page }) => {
    await page.goto('/portfolio/');
    const text = await page.locator('main').innerText();
    expect(text).not.toMatch(/разработчик|вайбкодер/i);
    expect(text).not.toMatch(/€|\bруб\b|₽/);
  });

  test('четыре канала связи в нужном порядке', async ({ page }) => {
    await page.goto('/portfolio/');
    await expect(page.locator('[data-contact]')).toHaveCount(4);
    await expect(page.locator('[data-contact]').nth(0)).toHaveAttribute('data-contact', 'max');
    await expect(page.locator('[data-contact="max"]')).toHaveAttribute(
      'href',
      'https://max.ru/u/f9LHodD0cOJ_7jDCjrm5x-UM6eBCUudiMO6-qlNrOdbwkltQW8kdg6MSWnM',
    );
    await expect(page.locator('[data-contact="email"]')).toHaveAttribute('href', 'mailto:ritaroma@yandex.ru');
    await expect(page.locator('[data-contact="telegram"]')).toHaveAttribute('href', 'https://t.me/RitaRoma0912');
    await expect(page.locator('[data-contact="vk"]')).toHaveAttribute('href', 'https://vk.com/id44140619');
  });

  test('под кнопками есть запасная подсказка, но адреса в тексте нет', async ({ page }) => {
    await page.goto('/portfolio/');
    await expect(page.locator('#contact')).toContainText(MAX_PLAIN);
    // Владелица убрала адрес из видимого текста: она подставляет его под конкретного
    // получателя. Прятать его от роботов смысла нет — он и так в ссылке кнопки,
    // поэтому требование здесь не про спам, а про то, что в тексте адреса больше не видно.
    const text = await page.locator('#contact').innerText();
    expect(text).not.toMatch(/@/);
    await expect(page.locator('[data-contact="email"]')).toHaveAttribute('href', /^mailto:.+@.+/);
  });

  test('вацапа и инстаграма на странице нет', async ({ page }) => {
    await page.goto('/portfolio/');
    const html = await page.content();
    expect(html).not.toMatch(/wa\.me|whatsapp|instagram|ig\.me/i);
  });

  test('формы заявки нет', async ({ page }) => {
    await page.goto('/portfolio/');
    await expect(page.locator('form')).toHaveCount(0);
  });

  test('своя картинка превью, а не лендинговая', async ({ page, request }) => {
    await page.goto('/portfolio/');
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(og).toMatch(/og-portfolio\.png$/);
    // Запрашиваем путь на тестируемом сервере: в og:image стоит абсолютный адрес,
    // а локально он собран из заглушки site из astro.config.mjs и никуда не ведёт.
    expect((await request.get(new URL(og!).pathname)).status()).toBe(200);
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
