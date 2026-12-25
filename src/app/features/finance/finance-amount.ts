export function expenseAmount(text: string): number | null {
  if (!/^\d{1,10}(?:[.,]\d{1,2})?$/.test(text)) return null;
  const value = Number(text.replace(',', '.'));
  return value <= 9999999999.99 ? value : null;
}
