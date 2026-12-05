import { CurrentUser } from '../auth.models';


export const TEST_CURRENT_USER: CurrentUser = {
  accountId: 1,
  employeeId: 42,
  customerId: null,
  accountType: 'EMPLOYEE',
  firstName: 'Moussa',
  lastName: 'Diop',
  role: 'ADMIN',
  permissions: []
};