// Снимает главную страницу в src/assets/works/site.png — это картинка четвёртой плитки
// на /portfolio/. Запуск: npm run build, затем npm run preview в отдельном окне, затем npm run shot:site
//
// Размер 1280×840 держит то же соотношение 1.524, что и остальные снимки витрины (640×420),
// поэтому плитка не поедет. Схема светлая — как у трёх других снимков витрины: это их общий
// вид, а один тёмный снимок среди трёх светлых заметнее, чем светлый на тёмной странице.
import { chromium } from '@playwright/test';

const url = process.env.SHOT_URL ?? 'http://localhost:4321/';
const out = 'src/assets/works/site.png';

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1280, height: 840 },
  colorScheme: 'light',
  reducedMotion: 'reduce',
});
const res = await page.goto(url, { waitUntil: 'networkidle' });
// Без этой проверки скрипт молча снимет что угодно, что ответило на этом порту:
// чужой проект, страницу 404 или dev-сервер с панелью Astro поверх вёрстки.
if (!res?.ok()) throw new Error(`${url} ответил ${res?.status() ?? 'ничем'} — запущен ли npm run preview?`);
await page.screenshot({ path: out, fullPage: false });
await browser.close();
console.log(`${out} готов`);
