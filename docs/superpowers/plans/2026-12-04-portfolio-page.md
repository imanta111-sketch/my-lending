# Страница портфолио `/portfolio/` — план реализации

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** русская страница `/portfolio/` рядом с существующим лендингом: витрина из четырёх работ, боли читателя, четыре кейса и кнопки связи — её отправляют ссылкой тому, кто попросил портфолио.

**Architecture:** страница Astro в существующем проекте. Все тексты и данные — в одном модуле `src/data/portfolio.ts` (не в словарях `src/i18n/*`, иначе тест структуры потребует английскую копию). Разделы — отдельные компоненты по образцу существующих (`Showcase.astro`, `Hero.astro`), композиция — в `src/pages/portfolio.astro`. Общий `Base.astro` получает два необязательных свойства; остальные страницы не меняются.

**Tech Stack:** Astro 7, TypeScript, `astro:assets`, существующие токены из `src/styles/`, Playwright (e2e + генерация картинок), Vitest (данные), axe через `@axe-core/playwright`.

**Spec:** [`docs/superpowers/specs/2026-12-04-portfolio-page-design.md`](../specs/2026-12-04-portfolio-page-design.md)

## Global Constraints

- Страница только на русском. Маршрута `/en/portfolio/` нет, ссылки на английскую версию со страницы нет.
- Тексты страницы **не идут** в `src/i18n/ru.ts` / `en.ts`: `src/i18n/types.ts` выводит `Dict` из `ru.ts`, и `tests/unit/i18n.test.ts` упадёт, требуя английский перевод.
- Литерал `XXX` недопустим в любых новых текстах: `npm run check:launch` сканирует `dist/**/*.html` и падает на нём.
- CSP из `vercel.json`: `default-src 'self'`, `font-src 'self'`. Никаких внешних ресурсов, шрифтов и скриптов.
- Instagram на странице не появляется.
- Своей палитры страница не вводит: только переменные из `src/styles/tokens.css`.
- Заголовок первого экрана — ровно: `Меньше рутины — больше времени на жизнь`
- Подзаголовок — ровно: `ИИ в работе, бизнесе и быту`
- Названия плиток — ровно эти четыре:
  1. `Приучаем ребёнка к самостоятельности` → `/works/privychki/`
  2. `Меньше переписки — больше времени для себя` → `/works/zapis/`
  3. `Помощь по предметам. Повторяем, закрепляем` → `/works/matematika/`
  4. `Страница, которая объясняет ваши услуги за вас` → `/`
- Боли — ровно эти четыре формулировки:
  1. `Я всё время занят, но не тем, чем хочу`
  2. `Переписка в директе вместо работы`
  3. `Ребёнок не делает сам — каждый день напоминаю одно и то же`
  4. `Ошибки копятся, уверенности меньше, а объяснять некому и некогда`
- Контакты, в этом порядке: MAX `https://max.ru/u/f9LHodD0cOJ_7jDCjrm5x-UM6eBCUudiMO6-qlNrOdbwkltQW8kdg6MSWnM`, email `imanta111@gmail.com`, Telegram `https://t.me/RitaRoma0912`, VK `https://vk.com/id44140619`.
- Имя в шапке — кириллицей: `Рита Романовская`.
- В кейсе записи к мастеру **нет** упоминания напоминаний, и есть пометка, что на сайте лежит демо, с которого записи мастеру не уходят.
- Ни одного утверждения о числе или частоте пользователей ни в одном кейсе.
- Слов «разработчик», «специалист», «вайбкодер» в текстах страницы нет.

## Review Focus

- **Заблокированное хранилище.** `themeBootScript` и `ThemeToggle` пишут в `localStorage`; в режиме «сайт не хранит данные» запись бросает исключение, и страница не должна оставаться без темы или с мёртвой кнопкой. Тест — в задаче 2.
- **Мёртвая ссылка MAX.** Это непрозрачный токен-приглашение, срок которого неизвестен; если он перестанет работать, читателю нужен адрес обычным текстом, который можно скопировать. Тест — в задаче 5.
- **Уход с портфолио без возврата.** Все четыре плитки ведут наружу; если они откроются в той же вкладке, читатель теряет портфолио, а четвёртая уводит ещё и на другое позиционирование. Тест — в задаче 3.
- **Длинные названия на узком экране.** Названия плиток — целые фразы до 44 символов; на 320 px они не должны вылезать за карточку и рвать сетку. Тест — в задаче 3.
- **Превью ссылки в мессенджере.** `Base.astro` жёстко подставляет `/og.png` с текстом лендинга и словом «Латвия»; `noindex` превью не выключает, и без своей картинки страница в превью обещает не то, что внутри. Тест — в задаче 6.

---

### Task 1: Данные и тексты страницы

**Files:**
- Create: `src/data/portfolio.ts`
- Test: `tests/unit/portfolio.test.ts`

**Interfaces:**
- Consumes: ничего.
- Produces:
  - `export type PortfolioTile = { id: 'privychki' | 'zapis' | 'matematika' | 'site'; name: string; href: string; note?: string; image: ImageMetadata }`
  - `export type PortfolioCase = { id: PortfolioTile['id']; title: string; pain: string; solution: string; result: string; note?: string }`
  - `export type PortfolioPain = { pain: string; example: string }`
  - `export const portfolio: { meta: { title: string; description: string; name: string }; hero: { title: string; subtitle: string }; tiles: { title: string; open: string; items: PortfolioTile[] }; pains: { title: string; items: PortfolioPain[] }; cases: { title: string; items: PortfolioCase[] }; contact: { title: string; lead: string; maxLabel: string; maxHref: string; maxPlain: string; emailLabel: string; email: string; telegramLabel: string; telegramHref: string; vkLabel: string; vkHref: string } }`
- Скриншоты импортируются из `src/assets/works/{privychki,zapis,matematika}.png`. Четвёртый, `src/assets/works/site.png`, появляется в задаче 3 — до неё поле `image` четвёртой плитки указывает на `privychki.png` как заглушку, и задача 3 его переключает.

- [ ] **Step 1: Написать падающий тест**

```ts
// tests/unit/portfolio.test.ts
import { describe, it, expect } from 'vitest';
import { portfolio } from '../../src/data/portfolio';

const strings = (v: unknown): string[] =>
  typeof v === 'string' ? [v]
  : Array.isArray(v) ? v.flatMap(strings)
  : v && typeof v === 'object' ? Object.values(v).flatMap(strings)
  : [];

describe('данные страницы портфолио', () => {
  it('четыре плитки в заданном порядке с нужными ссылками', () => {
    expect(portfolio.tiles.items.map((t) => [t.id, t.href])).toEqual([
      ['privychki', '/works/privychki/'],
      ['zapis', '/works/zapis/'],
      ['matematika', '/works/matematika/'],
      ['site', '/'],
    ]);
  });

  it('названия плиток — согласованные формулировки', () => {
    expect(portfolio.tiles.items.map((t) => t.name)).toEqual([
      'Приучаем ребёнка к самостоятельности',
      'Меньше переписки — больше времени для себя',
      'Помощь по предметам. Повторяем, закрепляем',
      'Страница, которая объясняет ваши услуги за вас',
    ]);
  });

  it('первый экран — согласованные две строки', () => {
    expect(portfolio.hero.title).toBe('Меньше рутины — больше времени на жизнь');
    expect(portfolio.hero.subtitle).toBe('ИИ в работе, бизнесе и быту');
  });

  it('четыре боли, у каждой пример', () => {
    expect(portfolio.pains.items).toHaveLength(4);
    expect(portfolio.pains.items[0].pain).toBe('Я всё время занят, но не тем, чем хочу');
    expect(portfolio.pains.items[3].pain).toBe('Ошибки копятся, уверенности меньше, а объяснять некому и некогда');
    for (const p of portfolio.pains.items) expect(p.example.length).toBeGreaterThan(0);
  });

  it('кейсы идут в том же порядке, что плитки', () => {
    expect(portfolio.cases.items.map((c) => c.id)).toEqual(portfolio.tiles.items.map((t) => t.id));
  });

  it('четыре кейса, у каждого боль, решение и результат', () => {
    expect(portfolio.cases.items.map((c) => c.id)).toEqual(['privychki', 'zapis', 'matematika', 'site']);
    for (const c of portfolio.cases.items) {
      expect(c.pain.length).toBeGreaterThan(0);
      expect(c.solution.length).toBeGreaterThan(0);
      expect(c.result.length).toBeGreaterThan(0);
    }
  });

  it('кейс записи не обещает напоминаний и помечает демо', () => {
    const zapis = portfolio.cases.items.find((c) => c.id === 'zapis')!;
    expect(`${zapis.solution} ${zapis.result}`).not.toMatch(/напомина/i);
    expect(zapis.note).toMatch(/демо/i);
    expect(portfolio.tiles.items.find((t) => t.id === 'zapis')!.note).toMatch(/демо/i);
  });

  it('ни один кейс не утверждает, сколько людей пользуется', () => {
    for (const c of portfolio.cases.items) {
      expect(c.result).not.toMatch(/\d+\s*(челов|польз|семь|семей)/i);
      expect(c.result).not.toMatch(/каждый день польз/i);
    }
  });

  it('контакты — согласованные адреса', () => {
    expect(portfolio.contact.maxHref).toBe('https://max.ru/u/f9LHodD0cOJ_7jDCjrm5x-UM6eBCUudiMO6-qlNrOdbwkltQW8kdg6MSWnM');
    expect(portfolio.contact.email).toBe('imanta111@gmail.com');
    expect(portfolio.contact.telegramHref).toBe('https://t.me/RitaRoma0912');
    expect(portfolio.contact.vkHref).toBe('https://vk.com/id44140619');
    expect(portfolio.contact.maxPlain.length).toBeGreaterThan(0);
  });

  it('имя кириллицей', () => {
    expect(portfolio.meta.name).toBe('Рита Романовская');
  });

  it('нет пустых строк и нет плейсхолдеров', () => {
    const all = strings(portfolio);
    expect(all.filter((s) => s.trim() === '')).toEqual([]);
    expect(all.filter((s) => s.includes('XXX'))).toEqual([]);
  });

  it('нет запрещённых слов о себе', () => {
    const all = strings(portfolio).join(' ');
    expect(all).not.toMatch(/разработчик|вайбкодер/i);
    expect(all).not.toMatch(/специалист/i);
  });

  it('Instagram на странице не упоминается', () => {
    expect(strings(portfolio).join(' ')).not.toMatch(/instagram|инстаграм/i);
  });
});
```

- [ ] **Step 2: Запустить тест и убедиться, что он падает**

Run: `npx vitest run tests/unit/portfolio.test.ts`
Expected: FAIL — модуль `src/data/portfolio.ts` не найден.

- [ ] **Step 3: Написать `src/data/portfolio.ts` с типами и константой из блока Interfaces**

Тексты кейсов — по рамке смыслов из раздела «Кейсы» спеки, но **в порядке плиток**: тренажёр привычек, запись к мастеру, тренажёр по предметам, сайт-визитка. В спеке они перечислены в порядке задания, где сайт был первым проектом; на странице кейсы идут под плитками, и читатель сопоставляет их по порядку — иначе первая плитка и первый кейс говорят о разных работах. В каждом боль → решение → результат своими словами, тоном человека, который знает нишу. Примеры к болям — по одной короткой бытовой фразе, не абстракции.

`email` не дублируется: берётся из `contacts.email` в `src/data/contacts.ts`, где он уже лежит. MAX, Telegram и VK остаются здесь — в общий `contacts.ts` они не идут, чтобы новый ключ не проявился в футере лендинга. Комментарии в файле — по-русски, как в остальном `src/data/`.

- [ ] **Step 4: Запустить тест и убедиться, что он проходит**

Run: `npx vitest run tests/unit/portfolio.test.ts`
Expected: PASS

- [ ] **Step 5: Коммит**

```bash
git add src/data/portfolio.ts tests/unit/portfolio.test.ts
git commit -m "content: add the copy and data for the portfolio page"
```

---

### Task 2: Страница по адресу `/portfolio/` и правки общего шаблона

**Files:**
- Create: `src/pages/portfolio.astro`
- Create: `src/components/PortfolioHeader.astro`
- Modify: `src/layouts/Base.astro` (интерфейс `Props`, строки 12–18; блок `<link rel="alternate">`, строки 48–50; `ogImage`, строка 23)
- Modify: `astro.config.mjs` (фильтр `sitemap`, строка 12)
- Test: `tests/e2e/portfolio.spec.ts`

**Interfaces:**
- Consumes: `portfolio` из задачи 1.
- Produces:
  - `Base.astro` — `Props.altPath?: string`, `Props.ogImage?: string` (путь от корня сайта, например `/og-portfolio.png`); когда `altPath` не передан, теги `<link rel="alternate" hreflang=…>` не выводятся. Остальные страницы передают `altPath` как раньше и ничего не теряют.
  - `PortfolioHeader.astro` — `Props: { name: string }`; выводит skip-ссылку на `#main` и шапку с именем и `ThemeToggle`, без навигации и без переключателя языка.

- [ ] **Step 1: Написать падающие тесты**

```ts
// tests/e2e/portfolio.spec.ts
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
      const boom = () => { throw new Error('storage disabled'); };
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
```

- [ ] **Step 2: Запустить и убедиться, что падает**

Run: `npm run build && npx playwright test tests/e2e/portfolio.spec.ts --project=desktop`
Expected: FAIL — `/portfolio/` отдаёт 404.

- [ ] **Step 3: Сделать `altPath` и `ogImage` необязательными в `src/layouts/Base.astro`**

`altPath?: string`, `ogImage?: string`. `ruUrl` / `enUrl` и три тега `<link rel="alternate">` выводятся только когда `altPath` передан. `ogImage` по умолчанию `/og.png` — так остальные страницы не меняются.

- [ ] **Step 4: Добавить `/portfolio` в фильтр sitemap в `astro.config.mjs`**

Фильтр становится `(page) => !page.includes('/thanks') && !page.includes('/portfolio')`: страница несёт `noindex`, в карте сайта ей делать нечего.

- [ ] **Step 5: Написать `PortfolioHeader.astro` и `src/pages/portfolio.astro`**

Страница передаёт в `Base`: `locale="ru"`, `title={portfolio.meta.title}`, `description={portfolio.meta.description}`, `noindex`, без `altPath`. Внутри — `PortfolioHeader`, затем `<main id="main" tabindex="-1">` с первым экраном (`h1` из `portfolio.hero.title`, подзаголовок из `subtitle`). Остальные разделы добавляют задачи 3–5. Стили — через существующие классы `.container`, `.section`, `.lead`; skip-ссылка повторяет разметку и стиль из `Header.astro`.

- [ ] **Step 6: Запустить и убедиться, что проходит**

Run: `npm run build && npx playwright test tests/e2e/portfolio.spec.ts`
Expected: PASS в обоих проектах (`mobile`, `desktop`).

- [ ] **Step 7: Проверить, что остальные страницы целы**

Run: `npx playwright test tests/e2e/layout.spec.ts tests/e2e/content.spec.ts`
Expected: PASS

- [ ] **Step 8: Коммит**

```bash
git add src/pages/portfolio.astro src/components/PortfolioHeader.astro src/layouts/Base.astro astro.config.mjs tests/e2e/portfolio.spec.ts
git commit -m "feat: add a Russian-only portfolio page at /portfolio/"
```

---

### Task 3: Витрина из четырёх плиток и скриншот главной

**Files:**
- Create: `src/components/PortfolioTiles.astro`
- Create: `scripts/make-shot-site.mjs`
- Create: `src/assets/works/site.png` (результат скрипта)
- Modify: `package.json` (блок `scripts`)
- Modify: `src/data/portfolio.ts` (поле `image` четвёртой плитки — с заглушки на `site.png`)
- Modify: `src/pages/portfolio.astro`
- Test: `tests/e2e/portfolio.spec.ts`

**Interfaces:**
- Consumes: `portfolio.tiles` из задачи 1; страница из задачи 2.
- Produces: `PortfolioTiles.astro` — `Props: { tiles: typeof portfolio.tiles }`; выводит `<ul>` с `data-tile="<id>"` на каждом элементе и ссылкой внутри.

- [ ] **Step 1: Написать падающие тесты**

```ts
// добавить в tests/e2e/portfolio.spec.ts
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
```

- [ ] **Step 2: Запустить и убедиться, что падает**

Run: `npm run build && npx playwright test tests/e2e/portfolio.spec.ts -g "плитк" --project=mobile`
Expected: FAIL — элементов `[data-tile]` нет.

- [ ] **Step 3: Написать `scripts/make-shot-site.mjs` и добавить скрипт `shot:site` в `package.json`**

Снимает главную в `src/assets/works/site.png` через `chromium` из `@playwright/test`: `viewport { width: 1280, height: 840 }` (то же соотношение 1.524, что у `.shot` в `Showcase.astro` — 640×420, значит плитка не поедет), `page.goto('http://localhost:4321/')`, `colorScheme: 'dark'` — страница портфолио тёмная по задумке, светлый снимок в ней выглядел бы заплаткой; `page.screenshot({ path, fullPage: false })`. Перед запуском нужен `npm run build && npm run preview` — написать это комментарием в начале файла, как в `make-og.mjs`.

- [ ] **Step 4: Снять скриншот и переключить на него четвёртую плитку**

Run: `npm run build && (npm run preview &) && npm run shot:site`
Expected: появился `src/assets/works/site.png` размером 1280×840. Затем в `src/data/portfolio.ts` заменить заглушку `privychki` на импорт `site.png`.

- [ ] **Step 5: Написать `PortfolioTiles.astro` и вставить его в страницу**

Сетка `<ul>` из четырёх `<li data-tile>`; внутри `<Image>` из `astro:assets` (`width={640} height={420}`, `loading="lazy"`), название как текст ссылки, под ним — `note`, если есть. Все четыре ссылки: `target="_blank" rel="noopener"` — иначе читатель уходит с портфолио. Доступное имя ссылки — название плитки; `alt` у картинки пустой, как в `Showcase.astro`, картинка декоративная при говорящем названии.

- [ ] **Step 6: Запустить и убедиться, что проходит**

Run: `npm run build && npx playwright test tests/e2e/portfolio.spec.ts`
Expected: PASS в обоих проектах.

- [ ] **Step 7: Коммит**

```bash
git add src/components/PortfolioTiles.astro scripts/make-shot-site.mjs src/assets/works/site.png package.json src/data/portfolio.ts src/pages/portfolio.astro tests/e2e/portfolio.spec.ts
git commit -m "feat: show the four works as a tile grid on the portfolio page"
```

---

### Task 4: «Что я решаю» и четыре кейса

**Files:**
- Create: `src/components/PortfolioPains.astro`
- Create: `src/components/PortfolioCases.astro`
- Modify: `src/pages/portfolio.astro`
- Test: `tests/e2e/portfolio.spec.ts`

**Interfaces:**
- Consumes: `portfolio.pains`, `portfolio.cases` из задачи 1.
- Produces: `PortfolioPains.astro` — `Props: { pains: typeof portfolio.pains }`, элементы с `data-pain`. `PortfolioCases.astro` — `Props: { cases: typeof portfolio.cases }`, элементы с `data-case="<id>"`.

- [ ] **Step 1: Написать падающие тесты**

```ts
// добавить в tests/e2e/portfolio.spec.ts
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
```

- [ ] **Step 2: Запустить и убедиться, что падает**

Run: `npm run build && npx playwright test tests/e2e/portfolio.spec.ts -g "бол|кейс" --project=desktop`
Expected: FAIL — элементов `[data-pain]` нет.

- [ ] **Step 3: Написать оба компонента и вставить их в страницу в порядке: плитки → боли → кейсы**

Боли — компактной сеткой, не длинным списком в одну колонку: спека прямо называет анти-целью вид «второго лендинга». Кейсы — текстовые блоки, по образцу `.row` из `Showcase.astro`, но без снимка; боль, решение и результат помечены `data-case-pain` / `-solution` / `-result` и визуально различимы (подпись-метка или типографика), чтобы схема читалась с экрана, а не только из разметки.

- [ ] **Step 4: Запустить и убедиться, что проходит**

Run: `npm run build && npx playwright test tests/e2e/portfolio.spec.ts`
Expected: PASS в обоих проектах.

- [ ] **Step 5: Коммит**

```bash
git add src/components/PortfolioPains.astro src/components/PortfolioCases.astro src/pages/portfolio.astro tests/e2e/portfolio.spec.ts
git commit -m "feat: add the pains and the four cases to the portfolio page"
```

---

### Task 5: Блок связи

**Files:**
- Create: `src/components/PortfolioContact.astro`
- Modify: `src/pages/portfolio.astro`
- Test: `tests/e2e/portfolio.spec.ts`

**Interfaces:**
- Consumes: `portfolio.contact` из задачи 1.
- Produces: `PortfolioContact.astro` — `Props: { contact: typeof portfolio.contact }`; корневой элемент несёт `id="contact"`, ссылки помечены `data-contact="max" | "email" | "telegram" | "vk"`.

- [ ] **Step 1: Написать падающие тесты**

```ts
// добавить в tests/e2e/portfolio.spec.ts
test('четыре канала связи в нужном порядке', async ({ page }) => {
  await page.goto('/portfolio/');
  await expect(page.locator('[data-contact]')).toHaveCount(4);
  await expect(page.locator('[data-contact]').nth(0)).toHaveAttribute('data-contact', 'max');
  await expect(page.locator('[data-contact="max"]')).toHaveAttribute(
    'href',
    'https://max.ru/u/f9LHodD0cOJ_7jDCjrm5x-UM6eBCUudiMO6-qlNrOdbwkltQW8kdg6MSWnM',
  );
  await expect(page.locator('[data-contact="email"]')).toHaveAttribute('href', 'mailto:imanta111@gmail.com');
  await expect(page.locator('[data-contact="telegram"]')).toHaveAttribute('href', 'https://t.me/RitaRoma0912');
  await expect(page.locator('[data-contact="vk"]')).toHaveAttribute('href', 'https://vk.com/id44140619');
});

test('рядом с кнопкой MAX есть адрес обычным текстом', async ({ page }) => {
  await page.goto('/portfolio/');
  await expect(page.locator('#contact')).toContainText(portfolioMaxPlainPattern);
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
```

`portfolioMaxPlainPattern` — регулярка по значению `portfolio.contact.maxPlain`; объявить её в начале файла, импортировав данные из `../../src/data/portfolio`.

- [ ] **Step 2: Запустить и убедиться, что падает**

Run: `npm run build && npx playwright test tests/e2e/portfolio.spec.ts -g "связи|MAX" --project=desktop`
Expected: FAIL — элементов `[data-contact]` нет.

- [ ] **Step 3: Написать `PortfolioContact.astro` и вставить последним разделом страницы**

MAX — основная кнопка (`.btn-primary`), остальные три — `.btn-secondary`. Внешние ссылки: `target="_blank" rel="noopener"`. Под кнопкой MAX — `maxPlain` обычным текстом: ссылка-приглашение непрозрачная и может умереть, и тогда читателю нужно, что скопировать. Email — `mailto:`.

- [ ] **Step 4: Запустить и убедиться, что проходит**

Run: `npm run build && npx playwright test tests/e2e/portfolio.spec.ts`
Expected: PASS в обоих проектах.

- [ ] **Step 5: Коммит**

```bash
git add src/components/PortfolioContact.astro src/pages/portfolio.astro tests/e2e/portfolio.spec.ts
git commit -m "feat: add the contact block to the portfolio page"
```

---

### Task 6: Своя картинка превью

**Files:**
- Create: `scripts/make-og-portfolio.mjs`
- Create: `public/og-portfolio.png` (результат скрипта)
- Modify: `package.json` (блок `scripts`)
- Modify: `src/pages/portfolio.astro`
- Test: `tests/e2e/portfolio.spec.ts`

**Interfaces:**
- Consumes: `ogImage` из задачи 2; `portfolio.hero`, `portfolio.meta` из задачи 1.
- Produces: `public/og-portfolio.png`, 1200×630.

- [ ] **Step 1: Написать падающий тест**

```ts
// добавить в tests/e2e/portfolio.spec.ts
test('своя картинка превью, а не лендинговая', async ({ page, request }) => {
  await page.goto('/portfolio/');
  const og = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(og).toMatch(/og-portfolio\.png$/);
  expect((await request.get(og!)).status()).toBe(200);
});
```

- [ ] **Step 2: Запустить и убедиться, что падает**

Run: `npm run build && npx playwright test tests/e2e/portfolio.spec.ts -g "превью" --project=desktop`
Expected: FAIL — `og:image` указывает на `/og.png`.

- [ ] **Step 3: Написать `scripts/make-og-portfolio.mjs` и добавить скрипт `og:portfolio` в `package.json`**

По образцу `scripts/make-og.mjs`: `chromium`, страница 1200×630, `page.setContent(html)`, скриншот в `public/og-portfolio.png`. Два отличия, и оба обязательны. Первое: шрифты — `@fontsource-variable/unbounded` для заголовка и `@fontsource-variable/golos-text` для имени, оба уже в зависимостях; `make-og.mjs` ссылается на `@fontsource-variable/onest`, которого в `package.json` нет, и этот путь тихо не загружается — повторять его нельзя. Второе: тексты берутся из `src/data/portfolio.ts`, а не из словаря лендинга; полоски «AI-дизайнер · Латвия · RU / EN» на этой картинке нет. Цвета — тёмная схема из `tokens.css` (`#161219`, `#F2EFF2`, `#F08BB4`), чтобы превью не расходилось со страницей.

- [ ] **Step 4: Сгенерировать картинку и передать её в `Base`**

Run: `npm run og:portfolio`
Expected: `public/og-portfolio.png` 1200×630. Затем в `src/pages/portfolio.astro` добавить `ogImage="/og-portfolio.png"`.

- [ ] **Step 5: Запустить и убедиться, что проходит**

Run: `npm run build && npx playwright test tests/e2e/portfolio.spec.ts`
Expected: PASS в обоих проектах.

- [ ] **Step 6: Коммит**

```bash
git add scripts/make-og-portfolio.mjs public/og-portfolio.png package.json src/pages/portfolio.astro tests/e2e/portfolio.spec.ts
git commit -m "feat: give the portfolio page its own link preview image"
```

---

### Task 7: Доступность, прогон всех проверок, README

**Files:**
- Modify: `tests/e2e/a11y.spec.ts` (строка 4 — список страниц)
- Modify: `lighthouserc.json` (список `url`)
- Modify: `README.md`
- Test: `tests/e2e/a11y.spec.ts`

**Interfaces:**
- Consumes: готовую страницу из задач 2–6.
- Produces: ничего для следующих задач.

- [ ] **Step 1: Добавить `/portfolio/` в список страниц `tests/e2e/a11y.spec.ts`**

`const pages = ['/', '/en/', '/privacy', '/en/privacy', '/thanks', '/portfolio/'];` — страница наша, а не вендорская, и держится на том же уровне, что лендинг.

- [ ] **Step 2: Запустить axe в обеих схемах**

Run: `npm run build && npx playwright test tests/e2e/a11y.spec.ts -g "portfolio"`
Expected: PASS — ноль нарушений WCAG 2.2 AA в light и dark, в обоих проектах. Если что-то найдено — починить разметку страницы, а не ослаблять тест.

- [ ] **Step 3: Добавить `/portfolio/` в `lighthouserc.json`**

`"url": ["/", "/en/", "/portfolio/"]`. Страница легче главной: картинок четыре, все `lazy` ниже первого экрана, своих скриптов нет.

- [ ] **Step 4: Прогнать Lighthouse**

Run: `npm run build && npm run test:lh`
Expected: PASS по всем порогам (производительность ≥0.9, остальное ≥0.95). Если производительность не дотягивает — уменьшить размеры, которые `astro:assets` отдаёт для плиток, и повторить; порог не трогать.

- [ ] **Step 5: Прогнать весь набор и проверку плейсхолдеров**

Run: `npm run build && npm test && npm run check:launch`
Expected: Vitest и Playwright — PASS целиком. `check:launch` локально находит только `example.netlify.app` (см. `CLAUDE.md`); убедиться, что `XXX` не найден ни в одном файле: `grep -rn "XXX" dist/ || echo "нет XXX"`.

- [ ] **Step 6: Дописать в `README.md`, где менять эту страницу**

Один короткий раздел в стиле README (он написан для владелицы сайта, а не для разработчика): страница живёт по адресу `/portfolio/`, в меню её нет и она закрыта от поиска, тексты и контакты меняются в `src/data/portfolio.ts`, картинка превью пересобирается командой `npm run og:portfolio`, снимок главной для четвёртой плитки — `npm run shot:site`.

- [ ] **Step 7: Коммит**

```bash
git add tests/e2e/a11y.spec.ts lighthouserc.json README.md
git commit -m "test: hold the portfolio page to the landing's a11y and Lighthouse bars"
```
