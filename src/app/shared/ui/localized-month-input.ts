import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
} from '@angular/forms';
import { I18nService } from '../../core/i18n/i18n.service';
import { AppIcon } from './app-icon';

/** Localized presentation with one unchanged YYYY-MM form value. No native month locale dependency. */
@Component({
  selector: 'app-localized-month-input',
  imports: [AppIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => LocalizedMonthInput), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => LocalizedMonthInput), multi: true },
  ],
  template: ` <div class="month-picker" role="group" [attr.aria-label]="label()">
    <span class="calendar" aria-hidden="true"><app-icon name="calendar" /></span>
    <select
      [value]="month()"
      [disabled]="disabled()"
      [attr.aria-label]="label() + ' — ' + monthLabel()"
      [attr.aria-required]="!optional()"
      (change)="setMonth($any($event.target).value)"
      (blur)="touch()"
    >
      <option value="" [selected]="!month()">{{ monthLabel() }}</option>
      @for (item of months(); track item.value) {
        <option [value]="item.value" [selected]="month() === item.value">{{ item.label }}</option>
      }
    </select>
    <input
      type="text"
      inputmode="numeric"
      maxlength="4"
      autocomplete="off"
      [value]="year()"
      [disabled]="disabled()"
      [placeholder]="yearLabel()"
      [attr.aria-label]="label() + ' — ' + yearLabel()"
      [attr.aria-required]="!optional()"
      (input)="setYear($any($event.target).value)"
      (blur)="touch()"
    />
    @if (optional()) {
      <button
        type="button"
        [disabled]="disabled()"
        (click)="clear()"
        [attr.aria-label]="clearLabel()"
        [title]="clearLabel()"
      >
        <app-icon name="close" />
      </button>
    }
  </div>`,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }
    .month-picker {
      display: flex;
      align-items: stretch;
      border: 1px solid #b9c9dd;
      border-radius: 0.5rem;
      background: #fff;
      overflow: hidden;
      font-weight: 400;
      box-shadow: 0 1px 2px #062e5008;
    }
    .month-picker:hover {
      border-color: #8da7c6;
    }
    .month-picker:focus-within {
      border-color: #214a91;
      box-shadow: 0 0 0 3px #214a9120;
    }
    .calendar {
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 2.4rem;
      color: #42658d;
      background: #f1f5fc;
    }
    select,
    input,
    button {
      font: inherit;
      box-sizing: border-box;
      min-height: 40px;
      border: 0;
      border-radius: 0;
      padding: 0.65rem 0.8rem;
      background: #fff;
      color: #062e50;
    }
    select {
      flex: 1;
      min-width: 0;
      width: 0;
    }
    input {
      flex: 0 0 5rem;
      width: 5rem;
      min-width: 0;
      text-align: center;
      font-variant-numeric: tabular-nums;
      border-left: 1px solid #dbe3ee;
      background: #f8fafc;
    }
    button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0.5rem;
      cursor: pointer;
      flex-shrink: 0;
      width: 2.4rem;
      border-left: 1px solid #dbe3ee;
    }
    button:hover:not(:disabled) {
      background: #edf3fb;
    }
    :disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
    :is(select, input, button):focus-visible {
      outline: 2px solid #214a91;
      outline-offset: -3px;
    }
    @media (max-width: 420px) {
      .calendar {
        display: none;
      }
    }
  `,
})
export class LocalizedMonthInput implements ControlValueAccessor, Validator {
  private readonly i18n = inject(I18nService);
  readonly label = input.required<string>();
  readonly monthLabel = input.required<string>();
  readonly yearLabel = input.required<string>();
  readonly clearLabel = input('');
  readonly optional = input(false);
  readonly month = signal('');
  readonly year = signal('');
  readonly disabled = signal(false);
  readonly months = computed(() => {
    const formatter = new Intl.DateTimeFormat(this.i18n.locale(), {
      month: 'long',
      timeZone: 'UTC',
    });
    return Array.from({ length: 12 }, (_, month) => ({
      value: String(month + 1).padStart(2, '0'),
      label: formatter.format(new Date(Date.UTC(2020, month, 1))),
    }));
  });
  private change: (value: string) => void = () => {};
  private touched: () => void = () => {};
  private validatorChanged: () => void = () => {};
  constructor() {
    effect(() => {
      this.optional();
      untracked(() => this.validatorChanged());
    });
  }
  writeValue(value: unknown): void {
    const match = typeof value === 'string' ? /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value) : null;
    this.year.set(match?.[1] ?? '');
    this.month.set(match?.[2] ?? '');
  }
  registerOnChange(fn: (value: string) => void): void {
    this.change = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.touched = fn;
  }
  registerOnValidatorChange(fn: () => void): void {
    this.validatorChanged = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }
  validate(_control: AbstractControl): ValidationErrors | null {
    if (!this.month() && !this.year()) return this.optional() ? null : { required: true };
    return this.complete() ? null : { month: true };
  }
  setMonth(value: string): void {
    if (!this.disabled()) {
      this.month.set(value);
      this.emit();
    }
  }
  setYear(value: string): void {
    if (!this.disabled()) {
      this.year.set(value);
      this.emit();
    }
  }
  clear(): void {
    if (!this.disabled()) {
      this.month.set('');
      this.year.set('');
      this.emit();
      this.touch();
    }
  }
  touch(): void {
    this.touched();
  }
  private complete(): boolean {
    return (
      /^(0[1-9]|1[0-2])$/.test(this.month()) &&
      /^\d{4}$/.test(this.year()) &&
      Number(this.year()) >= 1900 &&
      Number(this.year()) <= 9997
    );
  }
  private emit(): void {
    this.change(this.complete() ? `${this.year()}-${this.month()}` : '');
  }
}
