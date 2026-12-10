import { ParamMap, Params } from '@angular/router';

export const ACCOUNT_PAGE_SIZES = [5, 10, 20, 50, 100] as const;

export interface AccountListQuery {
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

export function parseAccountListQuery(params: ParamMap): AccountListQuery {
  const size = integer(single(params, 'size'), 20);
  return {
    query: (single(params, 'q') ?? '').trim(),
    page: integer(single(params, 'page'), 0),
    size: ACCOUNT_PAGE_SIZES.some(allowed => allowed === size) ? size : 20
  };
}

export function accountListQueryParams(query: AccountListQuery): Params {
  return { q: query.query || null, page: query.page || null, size: query.size === 20 ? null : query.size };
}

export function sameAccountListQuery(a: AccountListQuery | null, b: AccountListQuery): boolean {
  return a !== null && a.query === b.query && a.page === b.page && a.size === b.size;
}

export function hasCanonicalAccountListQuery(params: ParamMap, query: AccountListQuery): boolean {
  return Object.entries(accountListQueryParams(query)).every(([key, value]) => {
    const values = params.getAll(key);
    return value === null ? values.length === 0 : values.length === 1 && values[0] === String(value);
  });
}
