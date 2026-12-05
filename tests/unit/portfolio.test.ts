import { describe, it, expect } from 'vitest';
import { portfolio } from '../../src/data/portfolio';

/** Собирает все строки из вложенного объекта — чтобы проверять их пачкой. */
const strings = (v: unknown): string[] =>
  typeof v === 'string'
    ? [v]
    : Array.isArray(v)
      ? v.flatMap(strings)
      : v && typeof v === 'object'
        ? Object.values(v).flatMap(strings)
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
    expect(portfolio.pains.items[1].pain).toBe('Переписка в директе');
    expect(portfolio.pains.items[2].pain).toBe('Ребёнку постоянно приходится напоминать');
    expect(portfolio.pains.items[3].pain).toBe('Ошибки копятся');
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
    // Адрес не прибит гвоздями: владелица меняет его под конкретного получателя,
    // и тест не должен краснеть из-за этого. Проверяем только, что он похож на адрес.
    expect(portfolio.contact.email).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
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
