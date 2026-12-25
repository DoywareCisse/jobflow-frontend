import { Component } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { I18nService } from '../../core/i18n/i18n.service';
import { LocalizedMonthInput } from './localized-month-input';

@Component({
  imports: [ReactiveFormsModule, LocalizedMonthInput],
  template: `<app-localized-month-input
    [formControl]="control"
    label="Period"
    monthLabel="Month"
    yearLabel="Year"
    clearLabel="Clear month"
    [optional]="optional"
  />`,
})
class MonthHost {
  readonly control = new FormControl('2026-12', { nonNullable: true });
  optional = false;
}
describe('LocalizedMonthInput', () => {
  let fixture: ComponentFixture<MonthHost>, i18n: I18nService;
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [MonthHost] });
    fixture = TestBed.createComponent(MonthHost);
    i18n = TestBed.inject(I18nService);
    fixture.detectChanges();
  });
  afterEach(() => TestBed.resetTestingModule());
  const root = () => fixture.nativeElement as HTMLElement;
  const select = () => root().querySelector('select')!;
  const year = () => root().querySelector('input')!;
  const selected = () => select().selectedOptions[0].textContent?.trim();
  it('changes the visible month name in all app languages without changing the ISO value', () => {
    for (const [language, expected] of [
      ['de', 'Dezember'],
      ['fr', 'décembre'],
      ['en', 'December'],
      ['wo', 'décembre'],
    ]) {
      i18n.setLanguage(language);
      fixture.detectChanges();
      expect(selected()).toBe(expected);
      expect(fixture.componentInstance.control.value).toBe('2026-12');
      expect(year().value).toBe('2026');
      expect(fixture.componentInstance.control.pristine).toBe(true);
    }
  });
  it('emits canonical year-month values only for deliberate edits', () => {
    select().value = '02';
    select().dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(fixture.componentInstance.control.value).toBe('2026-02');
    year().value = '2027';
    year().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.control.value).toBe('2027-02');
    expect(fixture.componentInstance.control.dirty).toBe(true);
  });
  it('preserves partial input across language changes and marks it invalid', () => {
    year().value = '20';
    year().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.control.invalid).toBe(true);
    expect(fixture.componentInstance.control.value).toBe('');
    i18n.setLanguage('fr');
    fixture.detectChanges();
    expect(year().value).toBe('20');
    expect(select().value).toBe('12');
    expect(selected()).toBe('décembre');
  });
  it('allows an empty optional month but rejects incomplete or out-of-range years', () => {
    fixture.componentInstance.optional = true;
    fixture.componentInstance.control.setValue('');
    fixture.detectChanges();
    expect(fixture.componentInstance.control.valid).toBe(true);
    select().value = '12';
    select().dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(fixture.componentInstance.control.invalid).toBe(true);
    year().value = '1899';
    year().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.control.invalid).toBe(true);
    year().value = '2026';
    year().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.control.valid).toBe(true);
    root().querySelector('button')!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.control.value).toBe('');
    expect(fixture.componentInstance.control.valid).toBe(true);
  });
  it('disables both parts together and propagates touch', () => {
    select().dispatchEvent(new Event('blur'));
    expect(fixture.componentInstance.control.touched).toBe(true);
    fixture.componentInstance.control.disable();
    fixture.detectChanges();
    expect(select().disabled).toBe(true);
    expect(year().disabled).toBe(true);
  });
});
