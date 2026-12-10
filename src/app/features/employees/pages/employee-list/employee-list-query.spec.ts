import { convertToParamMap } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { employeeListQueryParams, hasCanonicalEmployeeListQuery, parseEmployeeListQuery } from './employee-list-query';

describe('Employee list query parameters', () => {
  it('should use defaults for absent parameters', () => {
    expect(parseEmployeeListQuery(convertToParamMap({}))).toEqual({ query: '', page: 0, size: 20 });
  });

  it.each(['-1', '1.5', '+1', '1e2', '0x10', '', ' ', 'NaN', 'Infinity', '2147483648', '9007199254740992'])(
    'should reject invalid page %s', page => {
      expect(parseEmployeeListQuery(convertToParamMap({ page })).page).toBe(0);
    }
  );

  it.each(['-1', '0', '1', '6', '101', '5.5', '1e1', '0x14', '', ' 10', '9007199254740992'])(
    'should reject unsupported size %s', size => {
      expect(parseEmployeeListQuery(convertToParamMap({ size })).size).toBe(20);
    }
  );

  it.each([5, 10, 20, 50, 100])('should accept selectable size %s', size => {
    expect(parseEmployeeListQuery(convertToParamMap({ size: String(size) })).size).toBe(size);
  });

  it('should trim queries and normalize leading zeros within the Java int range', () => {
    expect(parseEmployeeListQuery(convertToParamMap({ q: ' A&B+%_ ', page: '0002', size: '005' })))
      .toEqual({ query: 'A&B+%_', page: 2, size: 5 });
    expect(parseEmployeeListQuery(convertToParamMap({ page: '2147483647' })).page).toBe(2147483647);
  });

  it('should reject duplicate managed parameters independently', () => {
    expect(parseEmployeeListQuery(convertToParamMap({ q: ['a', 'b'], page: ['1', '2'], size: ['5', '10'] })))
      .toEqual({ query: '', page: 0, size: 20 });
  });

  it('should omit defaults and recognize canonical values without removing unrelated parameters', () => {
    const query = { query: '', page: 0, size: 20 };
    expect(employeeListQueryParams(query)).toEqual({ q: null, page: null, size: null });
    expect(hasCanonicalEmployeeListQuery(convertToParamMap({ other: 'value' }), query)).toBe(true);
    expect(hasCanonicalEmployeeListQuery(convertToParamMap({ page: '0' }), query)).toBe(false);
    expect(hasCanonicalEmployeeListQuery(convertToParamMap({ q: ' a ', size: '005' }), { query: 'a', page: 0, size: 5 })).toBe(false);
  });
});
