import { describe, it, expect } from 'vitest';
import {
  validTemplate,
  validPreview,
  validMonth,
  validDate,
  validPeriodReceipt,
} from './recurring-api';
import { templateFixture, previewFixture } from './testing/recurring.fixtures';
describe('Recurring API contract validation', () => {
  it('accepts backend template and period models', () => {
    expect(validTemplate(templateFixture())).toBe(true);
    expect(validPreview(previewFixture())).toBe(true);
  });
  it('rejects duplicate revisions and incorrect nullable amount semantics', () => {
    const t = templateFixture();
    t.revisions.push({ ...t.revisions[0] });
    expect(validTemplate(t)).toBe(false);
    const other = templateFixture();
    other.revisions[0].terms.amount = null;
    expect(validTemplate(other)).toBe(false);
    other.revisions[0].terms.amountMode = 'VARIABLE';
    expect(validTemplate(other)).toBe(true);
  });
  it('rejects adopted periods without an expense and actionable future dates', () => {
    expect(validPreview({ ...previewFixture(1, 1, 'ADOPTED'), expenseId: null })).toBe(false);
    const p = previewFixture();
    p.suggestion.status = 'UPCOMING';
    expect(validPreview(p)).toBe(false);
  });
  it('validates leap dates and supported year-month bounds', () => {
    expect(validDate('2024-02-29')).toBe(true);
    expect(validDate('2025-02-29')).toBe(false);
    expect(validMonth('2027-13')).toBe(false);
    expect(validMonth('1899-01')).toBe(false);
    expect(validMonth('2027-01')).toBe(true);
  });
  it('rejects receipt combinations that could point to an unrelated expense', () => {
    expect(
      validPeriodReceipt({
        templateId: 1,
        templateVersion: 1,
        periodStart: '2020-01',
        occurrenceVersion: 1,
        state: 'SKIPPED',
        expenseId: 4,
      }),
    ).toBe(false);
  });
});
