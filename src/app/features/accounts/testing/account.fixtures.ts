import { AccountResponse } from '../models/account.models';
import { PageResponse } from '../../../shared/models/page-response';
export const TEST_ACCOUNT: AccountResponse = {
  id: 101, loginPhone: '+221771234580', role: 'EMPLOYEE', accountStatus: 'ACTIVE',
  employeeId: 81, employeeFirstName: 'Awa', employeeLastName: 'Fall', employmentStatus: 'ACTIVE',
  employeeArchived: false, loginEnabled: true
};
export function createAccountPage(content: AccountResponse[], totalElements = content.length, page = 0, size = 20): PageResponse<AccountResponse> {
  return { content, number: page, size, totalElements, totalPages: Math.ceil(totalElements / size),
    numberOfElements: content.length, first: page === 0, last: page + 1 >= Math.ceil(totalElements / size), empty: content.length === 0 };
}
