import { TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from '../../core/auth/auth.service';
import { CurrentUser, UserRole } from '../../core/auth/auth.models';
import { TEST_CURRENT_USER } from '../../core/auth/testing/auth.fixtures';
import { InvoicePdfService, INVOICE_PDF_RENDERER } from './invoice-pdf.service';
import { invoiceFixture } from './invoice.fixtures';

const generate=vi.fn();

describe('Invoice PDF authorization', () => {
  const user = signal<CurrentUser | null>(null);
  let version = 1;
  let fetchFont: ReturnType<typeof vi.fn>;
  let service: InvoicePdfService;
  const auth = {
    currentUser: user.asReadonly(), role: computed(() => user()?.role ?? null),
    isAuthenticated: computed(() => !!user()), getSessionVersion: () => version,
  };
  const bill = () => ({ ...invoiceFixture(), customerId: 81 });
  const font = () => ({ ok: true, arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer });
  beforeEach(() => {
    version = 1;
    user.set({ ...TEST_CURRENT_USER });
    generate.mockReset().mockResolvedValue(new Uint8Array([37, 80, 68, 70]));
    fetchFont = vi.fn().mockResolvedValue(font());
    vi.stubGlobal('fetch', fetchFont);
    TestBed.configureTestingModule({ providers: [{ provide: AuthService, useValue: auth }, { provide: INVOICE_PDF_RENDERER, useValue: generate }] });
    service = TestBed.inject(InvoicePdfService);
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); TestBed.resetTestingModule(); });

  it('rejects an employee with legacy permissions before loading fonts or rendering', async () => {
    user.set({ ...TEST_CURRENT_USER, role: 'EMPLOYEE', permissions: ['CUSTOMER_PHONE_CHANGE'] });
    await expect(service.create(bill(), 'bon80', new AbortController().signal)).rejects.toThrow('permission');
    expect(fetchFont).not.toHaveBeenCalled();
    expect(generate).not.toHaveBeenCalled();
  });
  it('rejects an unauthenticated caller before loading document resources', async () => {
    user.set(null);
    await expect(service.create(bill(), 'bon80', new AbortController().signal)).rejects.toThrow('permission');
    expect(fetchFont).not.toHaveBeenCalled();
  });
  it.each<UserRole>(['ADMIN', 'MANAGER', 'ACCOUNTING', 'CUSTOMER'])('preserves authorized PDF generation for %s', async role => {
    user.set({ ...TEST_CURRENT_USER, role, customerId: role === 'CUSTOMER' ? 81 : null });
    const file = await service.create(bill(), 'a6', new AbortController().signal);
    expect(file.type).toBe('application/pdf');
    expect(file.name).toContain('_A6.pdf');
    expect(fetchFont).toHaveBeenCalledTimes(2);
    expect(generate).toHaveBeenCalledTimes(1);
  });
  it.each([82, null, undefined, 0])('rejects customer document ownership %s', async customerId => {
    user.set({ ...TEST_CURRENT_USER, role: 'CUSTOMER', customerId: 81 });
    await expect(service.create({ ...bill(), customerId }, 'a6', new AbortController().signal)).rejects.toThrow('permission');
    expect(fetchFont).not.toHaveBeenCalled();
  });
  it('rechecks the session after font loading before rendering', async () => {
    let finish: (value: ReturnType<typeof font>) => void = () => {};
    // Both font requests share one controlled completion.
    const waiting = new Promise<ReturnType<typeof font>>(resolve => { finish = resolve; });
    fetchFont.mockReturnValue(waiting);
    const result = service.create(bill(), 'bon80', new AbortController().signal);
    const rejected = expect(result).rejects.toThrow('permission');
    version++;
    finish(font());
    await rejected;
    expect(generate).not.toHaveBeenCalled();
  });
  it('does not return a document when its caller logs out during rendering', async () => {
    let finish: (value: Uint8Array) => void = () => {};
    generate.mockImplementation(() => new Promise(resolve => { finish = resolve; }));
    const result = service.create(bill(), 'bon80', new AbortController().signal);
    const rejected = expect(result).rejects.toThrow('permission');
    await vi.waitFor(() => expect(generate).toHaveBeenCalledTimes(1));
    user.set(null);
    finish(new Uint8Array([37, 80, 68, 70]));
    await rejected;
  });
});
