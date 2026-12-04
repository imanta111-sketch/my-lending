// Рисует public/og-portfolio.png (1200×630) — превью ссылки на /portfolio/ в мессенджерах.
// Запуск после правки первого экрана страницы: npm run og:portfolio
//
// Своя картинка нужна потому, что общая public/og.png сделана из текстов лендинга:
// «быстрые современные сайты с помощью ИИ» и полоска «AI-дизайнер · Латвия · RU / EN».
// Страницу портфолио вставляют в мессенджер, и с лендинговым превью она обещала бы не то,
// что внутри. noindex превью не отключает.
//
// Шрифты берём из зависимостей проекта (Unbounded для заголовка, Golos Text для остального).
// Шрифт из scripts/make-og.mjs здесь не используется: тот ссылается на @fontsource-variable/onest,
// которого в package.json нет, и подключается вхолостую.
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const src = readFileSync('src/data/portfolio.ts', 'utf8');
// Берём ключи внутри нужного блока: `title` есть и в meta, и в hero, и простой поиск
// по всему файлу подставил бы заголовок вкладки вместо заголовка страницы.
const block = (key) => src.match(new RegExp(`${key}:\\s*{([\\s\\S]*?)\\n  },`))?.[1] ?? '';
const pick = (text, key) => text.match(new RegExp(`${key}: '([^']+)'`))?.[1] ?? '';
const hero = block('hero');
const meta = block('meta');
const title = pick(hero, 'title');
const subtitle = pick(hero, 'subtitle');
const name = pick(meta, 'name');

if (!title || !subtitle || !name) {
  throw new Error(`Не нашёл тексты в src/data/portfolio.ts: title="${title}" subtitle="${subtitle}" name="${name}"`);
}

// Шрифты вшиваются в разметку как data-URL. Ссылкой на файл их не подключить:
// страница создаётся через setContent, её источник — about:blank, и запрос к file:// браузер блокирует.
// Именно поэтому @font-face в scripts/make-og.mjs срабатывает вхолостую.
const font = (file) => {
  const bytes = readFileSync(new URL(`../node_modules/@fontsource-variable/${file}`, import.meta.url));
  return `data:font/woff2;base64,${bytes.toString('base64')}`;
};

// Цвета — тёмная схема из src/styles/tokens.css, чтобы превью не расходилось со страницей.
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Unbounded; src: url(${font('unbounded/files/unbounded-cyrillic-wght-normal.woff2')}); font-weight: 100 900; }
@font-face { font-family: Golos; src: url(${font('golos-text/files/golos-text-cyrillic-wght-normal.woff2')}); font-weight: 100 900; }
body {
  margin: 0; width: 1200px; height: 630px; box-sizing: border-box; padding: 76px;
  background: #161219; color: #F2EFF2; font-family: Golos, sans-serif;
  display: flex; flex-direction: column; justify-content: space-between;
}
h1 { font-family: Unbounded, sans-serif; font-size: 58px; line-height: 1.08; letter-spacing: -0.02em; margin: 0; max-width: 1010px; }
.sub { font-size: 32px; color: #A098A6; margin-top: 28px; }
.row { display: flex; justify-content: space-between; align-items: center; font-size: 30px; font-weight: 600; }
.dot { width: 64px; height: 64px; border-radius: 18px; background: #F08BB4; }
</style></head><body>
<div><h1>${title}</h1><div class="sub">${subtitle}</div></div>
<div class="row"><span>${name}</span><div class="dot"></div></div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: 'networkidle' });
await page.screenshot({ path: 'public/og-portfolio.png' });
await browser.close();
console.log('public/og-portfolio.png готов');
