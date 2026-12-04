import {
  ageOn,
  formatDateRange,
  formatDayMonth,
  formatLongDate,
  formatMonth,
  formatWeekdayTime,
  todayUtc,
} from '../date';

describe('date-only formatting (never shifts with the time zone)', () => {
  it('formats day and month', () => {
    expect(formatDayMonth('2026-03-08', 'en-GB')).toBe('8 Mar');
  });

  it('formats a long date', () => {
    // ICU versions differ on the comma after the weekday, so check the parts, not the punctuation.
    const text = formatLongDate('2026-11-29', 'en-GB');
    expect(text.startsWith('Sunday')).toBe(true);
    expect(text.endsWith('29 November 2026')).toBe(true);
  });

  it('formats the month name in English and Turkish', () => {
    expect(formatMonth('2026-03-08', 'en-GB')).toBe('March');
    expect(formatMonth('2026-03-08', 'tr-TR')).toBe('Mart');
  });
});

describe('formatDateRange', () => {
  it('collapses a range inside one month', () => {
    expect(formatDateRange('2026-03-13', '2026-03-15', 'en-GB')).toBe('13–15 Mar');
  });

  it('shows both months when the range crosses a month', () => {
    expect(formatDateRange('2026-10-30', '2026-11-01', 'en-GB')).toBe('30 Oct – 1 Nov');
  });

  it('shows a single day when start and end are equal', () => {
    expect(formatDateRange('2026-03-15', '2026-03-15', 'en-GB')).toBe('15 Mar');
  });
});

describe('formatWeekdayTime (time-zone aware)', () => {
  const iso = '2026-11-29T16:00:00Z';

  it('uses UTC when asked', () => {
    expect(formatWeekdayTime(iso, { locale: 'en-GB', timeZone: 'UTC' })).toBe('Sun 16:00');
  });

  it('converts to Istanbul time (UTC+3)', () => {
    expect(formatWeekdayTime(iso, { locale: 'tr-TR', timeZone: 'Europe/Istanbul' })).toBe('Paz 19:00');
  });
});

describe('ageOn', () => {
  it('counts whole years', () => {
    expect(ageOn('2006-08-25', new Date('2026-11-28T00:00:00Z'))).toBe(20);
  });

  it('does not count the year before the birthday', () => {
    expect(ageOn('2006-12-25', new Date('2026-12-24T00:00:00Z'))).toBe(19);
    expect(ageOn('2006-12-25', new Date('2026-12-25T00:00:00Z'))).toBe(20);
  });
});

describe('todayUtc', () => {
  it('returns the UTC calendar day', () => {
    expect(todayUtc(Date.parse('2026-12-04T23:30:00Z'))).toBe('2026-12-04');
  });
});
