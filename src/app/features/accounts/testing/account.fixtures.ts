import { AccountResponse } from '../models/account.models';
import { PageResponse } from '../../../shared/models/page-response';
export const TEST_ACCOUNT: AccountResponse = {
  id: 101, loginPhone: '+221771234580', role: 'EMPLOYEE', accountStatus: 'ACTIVE',
  employeeId: 81, employeeFirstName: 'Awa', employeeLastName: 'Fall', employmentStatus: 'ACTIVE',
  employeeArchived: false, loginEnabled: true
};
export function createAccountPage(content: AccountResponse[], totalElements = content.length): PageResponse<AccountResponse> {
  return { content, number: 0, size: 20, totalElements, totalPages: Math.ceil(totalElements / 20),
    numberOfElements: content.length, first: true, last: totalElements <= 20, empty: content.length === 0 };
}
