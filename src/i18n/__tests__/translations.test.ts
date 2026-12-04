import { en } from '../en';
import { tr } from '../tr';

const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

describe('translations', () => {
  it('Turkish has exactly the same keys as English', () => {
    expect(Object.keys(tr).sort()).toEqual(Object.keys(en).sort());
  });

  it('no translation is empty', () => {
    for (const [key, value] of Object.entries(tr)) {
      expect({ key, empty: value.trim() === '' }).toEqual({ key, empty: false });
    }
  });

  it('every Turkish string uses the same {placeholders} as English', () => {
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect({ key, placeholders: placeholders(tr[key]) }).toEqual({ key, placeholders: placeholders(en[key]) });
    }
  });
});
