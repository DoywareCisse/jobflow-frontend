import {
  describe,
  expect,
  it
} from 'vitest';

import {
  ACCESS_POLICY,
  hasAllowedRole
} from './access-policy';

import { UserRole } from './auth.models';

describe('Access Policy', () => {

  it.each<UserRole>([
    'ADMIN',
    'MANAGER',
    'EMPLOYEE'
  ])(
    'should allow %s to view employees',
    role => {

      expect(
        hasAllowedRole(
          role,
          ACCESS_POLICY.employees
        )
      ).toBe(true);
    }
  );

  it.each<UserRole>([
    'ACCOUNTING',
    'CUSTOMER'
  ])(
    'should deny employee access for %s',
    role => {

      expect(
        hasAllowedRole(
          role,
          ACCESS_POLICY.employees
        )
      ).toBe(false);
    }
  );

  it('should allow ADMIN to access accounts', () => {

    expect(
      hasAllowedRole(
        'ADMIN',
        ACCESS_POLICY.accounts
      )
    ).toBe(true);
  });

  it.each<UserRole>([
    'MANAGER',
    'EMPLOYEE',
    'ACCOUNTING',
    'CUSTOMER'
  ])(
    'should deny account access for %s',
    role => {

      expect(
        hasAllowedRole(
          role,
          ACCESS_POLICY.accounts
        )
      ).toBe(false);
    }
  );

  it('should deny access without a role', () => {

    expect(
      hasAllowedRole(
        null,
        ACCESS_POLICY.accounts
      )
    ).toBe(false);
  });

  it('should deny access with an empty role list', () => {

    expect(
      hasAllowedRole('ADMIN', [])
    ).toBe(false);
  });

  it('should allow ADMIN to manage employees', () => {

    expect(
      hasAllowedRole(
        'ADMIN',
        ACCESS_POLICY.employeeManagement
      )
    ).toBe(true);
  });

  it.each<UserRole>([
    'MANAGER',
    'EMPLOYEE',
    'ACCOUNTING',
    'CUSTOMER'
  ])(
    'should deny employee management for %s',
    role => {

      expect(
        hasAllowedRole(
          role,
          ACCESS_POLICY.employeeManagement
        )
      ).toBe(false);
    }
  );

  it.each<UserRole>(['ADMIN', 'MANAGER', 'EMPLOYEE'])('should allow %s to view customers', role => {
    expect(hasAllowedRole(role, ACCESS_POLICY.customers)).toBe(true);
  });
  it.each<UserRole | null>(['ACCOUNTING', 'CUSTOMER', null])('should deny customer management list access for %s', role => {
    expect(hasAllowedRole(role, ACCESS_POLICY.customers)).toBe(false);
  });
  it.each<UserRole>(['ADMIN', 'MANAGER', 'EMPLOYEE', 'ACCOUNTING'])('should allow catalogue reads for %s', role => {
    expect(hasAllowedRole(role, ACCESS_POLICY.jobs)).toBe(true);
  });
  it.each<UserRole | null>(['CUSTOMER', null])('should deny catalogue access for %s', role => {
    expect(hasAllowedRole(role, ACCESS_POLICY.jobs)).toBe(false);
  });
  it.each<UserRole>(['ADMIN', 'MANAGER'])('should allow intake for %s', role => {expect(hasAllowedRole(role, ACCESS_POLICY.assignmentIntake)).toBe(true);});
  it.each<UserRole | null>(['EMPLOYEE', 'ACCOUNTING', 'CUSTOMER', null])('should deny intake for %s', role => {expect(hasAllowedRole(role, ACCESS_POLICY.assignmentIntake)).toBe(false);});
  it('should allow ADMIN to manage catalogue illustrations', () => {expect(hasAllowedRole('ADMIN',ACCESS_POLICY.jobManagement)).toBe(true);});
  it.each<UserRole | null>(['MANAGER','EMPLOYEE','ACCOUNTING','CUSTOMER',null])('should deny catalogue illustration writes for %s', role => {expect(hasAllowedRole(role,ACCESS_POLICY.jobManagement)).toBe(false);});
});