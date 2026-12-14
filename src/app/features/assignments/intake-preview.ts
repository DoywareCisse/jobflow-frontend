import { JobResponse } from '../jobs/models/job.models';

export type IntakePriority = 'NORMAL' | 'EXPRESS';
export interface PreviewPosition { job: JobResponse; quantity: string; }
export interface PreviewLine extends PreviewPosition { unitCents: bigint; totalCents: bigint; }
export type PricePreview = { ok: true; lines: PreviewLine[]; subtotal: bigint; surcharge: bigint; total: bigint; paid: bigint; balance: bigint }
  | { ok: false; message: string };
export const MAX_AMOUNT_CENTS = 999999999999n;

export function quantityMillis(value: unknown, unit: string): bigint | null {
  if (unit !== 'piece' && unit !== 'kg') return null;
  const text = String(value ?? '').trim();
  if (!/^\d{1,9}(?:\.\d{1,3})?$/.test(text)) return null;
  const [whole, fraction = ''] = text.split('.');
  const amount = BigInt(whole) * 1000n + BigInt(fraction.padEnd(3, '0'));
  return amount > 0n && (unit === 'kg' || amount % 1000n === 0n) ? amount : null;
}
export function amountCents(value: unknown): bigint | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  const text = String(value);
  if (!/^\d{1,10}(?:\.\d{1,2})?$/.test(text)) return null;
  const [whole, fraction = ''] = text.split('.');
  const cents = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
  return cents <= MAX_AMOUNT_CENTS ? cents : null;
}
export function calculatePreview(positions: readonly PreviewPosition[], priority: IntakePriority, paid: boolean): PricePreview {
  if (!positions.length) return {ok: false, message: 'Mindestens eine Leistung auswählen.'};
  if ((priority !== 'NORMAL' && priority !== 'EXPRESS') || typeof paid !== 'boolean')
    return {ok: false, message: 'Priorität und Zahlungswahl prüfen.'};
  const lines: PreviewLine[] = []; let subtotal = 0n; const seen = new Set<number>();
  for (const position of positions) {
    const {job, quantity} = position;
    if (!job || !Number.isSafeInteger(job.id) || job.id <= 0 || seen.has(job.id) || job.currency !== 'FCFA')
      return {ok: false, message: 'Katalogdaten prüfen und Leistungen gegebenenfalls neu laden.'};
    seen.add(job.id);
    const unitCents = amountCents(job.unitPrice); const mills = quantityMillis(quantity, job.unit);
    if (unitCents === null) return {ok: false, message: 'Der Katalog enthält einen ungültigen Preis. Leistungen neu laden.'};
    if (mills === null) return {ok: false, message: 'Alle Mengen prüfen: Stück ganzzahlig, kg mit höchstens drei Nachkommastellen.'};
    // Same positive HALF_UP rounding as InvoiceService: round each line before summing.
    const totalCents = (unitCents * mills + 500n) / 1000n;
    subtotal += totalCents;
    if (totalCents > MAX_AMOUNT_CENTS || subtotal > MAX_AMOUNT_CENTS)
      return {ok: false, message: 'Der Betrag überschreitet die zulässige Grenze von 9.999.999.999,99 FCFA.'};
    lines.push({...position, quantity: String(quantity), job: {...job}, unitCents, totalCents});
  }
  const surcharge = priority === 'EXPRESS' ? (subtotal + 1n) / 2n : 0n;
  const total = subtotal + surcharge;
  if (total > MAX_AMOUNT_CENTS) return {ok: false, message: 'Der Gesamtbetrag einschließlich EXPRESS überschreitet 9.999.999.999,99 FCFA.'};
  return {ok: true, lines, subtotal, surcharge, total, paid: paid ? total : 0n, balance: paid ? 0n : total};
}
const integerFormat = new Intl.NumberFormat('de-DE', {maximumFractionDigits: 0});
export function formatCents(cents: bigint): string {
  return integerFormat.format(cents / 100n) + ',' + (cents % 100n).toString().padStart(2, '0');
}
/** Provisional client-calendar date, never an authoritative stored due date. */
export function provisionalDueDate(priority: IntakePriority, now: Date): string {
  const date = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  if (priority !== 'EXPRESS') {
    let remaining = 3;
    while (remaining > 0) {date.setUTCDate(date.getUTCDate() + 1);if (date.getUTCDay() !== 0) remaining--;}
  }
  return new Intl.DateTimeFormat('de-DE', {day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC'}).format(date);
}
