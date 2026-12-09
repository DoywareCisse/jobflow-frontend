/** Converts a decimal route parameter to a positive, safe employee ID. */
export function parseEmployeeRouteId(value: string | null): number | null {
  if (value === null || !/^[0-9]+$/.test(value)) {
    return null;
  }

  const id = Number(value);

  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
