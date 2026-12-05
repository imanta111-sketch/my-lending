// Рисует public/og-portfolio.png (1200×630) — превью ссылки на /portfolio/ в мессенджерах.
// Запуск после правки первого экрана страницы: npm run og:portfolio
//
// Своя картинка нужна потому, что общая public/og.png сделана из текстов лендинга:
// «быстрые современные сайты с помощью ИИ» и полоска «AI-дизайнер · Латвия · RU / EN».
// Страницу портфолио вставляют в мессенджер, и с лендинговым превью она обещала бы не то,
// что внутри. noindex превью не отключает.
//
// Шрифты и цвета — те же, что на самой странице: Podkova в заголовке, Onest в тексте,
// сливовый фон и медовый акцент из src/styles/portfolio.css. Превью должно выглядеть
// как кусок страницы, а не как чужая карточка.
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

// Цвета и знак — из src/styles/portfolio.css: тот же месяц из клеток, что в шапке страницы.
const cells = Array.from({ length: 30 }, (_, i) => (i + 1) % 7 !== 0)
  .map((done, i) => `<span class="${done ? 'c' : 'c off'}${(i + 1) % 7 === 0 ? ' week' : ''}"></span>`)
  .join('');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Podkova; src: url(${font('podkova/files/podkova-cyrillic-wght-normal.woff2')}); font-weight: 100 900; }
@font-face { font-family: Onest; src: url(${font('onest/files/onest-cyrillic-wght-normal.woff2')}); font-weight: 100 900; }
body {
  margin: 0; width: 1200px; height: 630px; box-sizing: border-box; padding: 76px;
  background: #241A2C; color: #F4EDE3; font-family: Onest, sans-serif;
  display: flex; flex-direction: column; justify-content: space-between;
}
.month { display: flex; gap: 7px; }
.c { width: 22px; height: 22px; border-radius: 2px; background: #F0A830; }
.c.off { background: transparent; box-shadow: inset 0 0 0 2px rgba(244, 237, 227, .22); }
.c.week { margin-right: 18px; }
h1 { font-family: Podkova, serif; font-size: 62px; font-weight: 600; line-height: 1.06; letter-spacing: -0.01em; margin: 34px 0 0; max-width: 980px; }
.sub { font-size: 32px; color: #B9A7BD; margin-top: 26px; }
.row { display: flex; justify-content: space-between; align-items: center; font-size: 30px; }
.name { font-family: Podkova, serif; font-weight: 600; }
</style></head><body>
<div><div class="month">${cells}</div><h1>${title}</h1><div class="sub">${subtitle}</div></div>
<div class="row"><span class="name">${name}</span></div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: 'networkidle' });
await page.screenshot({ path: 'public/og-portfolio.png' });
await browser.close();
console.log('public/og-portfolio.png готов');
