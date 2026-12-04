// Снимает главную страницу в src/assets/works/site.png — это картинка четвёртой плитки
// на /portfolio/. Запуск: npm run build, затем npm run preview в отдельном окне, затем npm run shot:site
//
// Размер 1280×840 держит то же соотношение 1.524, что и остальные снимки витрины (640×420),
// поэтому плитка не поедет. Тёмная схема — потому что страница портфолио согласована тёмной,
// и светлый снимок выглядел бы на ней заплаткой.
import { chromium } from '@playwright/test';

const url = process.env.SHOT_URL ?? 'http://localhost:4321/';
const out = 'src/assets/works/site.png';

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1280, height: 840 },
  colorScheme: 'dark',
  reducedMotion: 'reduce',
});
await page.goto(url, { waitUntil: 'networkidle' });
await page.screenshot({ path: out, fullPage: false });
await browser.close();
console.log(`${out} готов`);
