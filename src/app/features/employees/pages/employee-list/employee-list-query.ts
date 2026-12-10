import { ParamMap, Params } from '@angular/router';

export const EMPLOYEE_PAGE_SIZES = [5, 10, 20, 50, 100] as const;

export interface EmployeeListQuery {
  query: string;
  page: number;
  size: number;
}

function single(params: ParamMap, name: string): string | null {
  return params.getAll(name).length === 1 ? params.get(name) : null;
}

function integer(value: string | null, fallback: number): number {
  if (value === null || !/^\d+$/.test(value)) return fallback;
  const parsed = Number(value);
  // The backend accepts Java int page indexes, not arbitrary JS safe integers.
  return Number.isSafeInteger(parsed) && parsed <= 2147483647 ? parsed : fallback;
}

export function parseEmployeeListQuery(params: ParamMap): EmployeeListQuery {
  const size = integer(single(params, 'size'), 20);
  return {
    query: (single(params, 'q') ?? '').trim(),
    page: integer(single(params, 'page'), 0),
    size: EMPLOYEE_PAGE_SIZES.some(allowed => allowed === size) ? size : 20
  };
}

export function employeeListQueryParams(query: EmployeeListQuery): Params {
  return { q: query.query || null, page: query.page || null, size: query.size === 20 ? null : query.size };
}

export function sameEmployeeListQuery(a: EmployeeListQuery | null, b: EmployeeListQuery): boolean {
  return a !== null && a.query === b.query && a.page === b.page && a.size === b.size;
}

export function hasCanonicalEmployeeListQuery(params: ParamMap, query: EmployeeListQuery): boolean {
  return Object.entries(employeeListQueryParams(query)).every(([key, value]) => {
    const values = params.getAll(key);
    return value === null ? values.length === 0 : values.length === 1 && values[0] === String(value);
  });
}
