import { describe, expect, it } from 'vitest';

import { parseEmployeeRouteId } from './employee-route-id';

describe('Employee route ID', () => {
  it.each([
    ['1', 1],
    ['42', 42],
    ['0042', 42],
    ['9007199254740991', Number.MAX_SAFE_INTEGER]
  ] as const)('ID01 should convert %s to %s', (value, expected) => {
    expect(parseEmployeeRouteId(value)).toBe(expected);
  });

  it.each([
    null, '', ' ', ' 42', '42 ', '0', '000', '-1', '+42',
    '1.5', '42.0', '1e2', '0x2a', '42abc', 'NaN', 'Infinity',
    '9007199254740992', '9007199254740993', '9'.repeat(400)
  ])('ID02 should reject invalid route parameter %s', value => {
    expect(parseEmployeeRouteId(value)).toBeNull();
  });
});
