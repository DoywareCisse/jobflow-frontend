import { CustomerResponse } from '../models/customer.models';
import { PageResponse } from '../../../shared/models/page-response';

export const TEST_CUSTOMER: CustomerResponse = {
  id: 81, firstName: 'Awa', lastname: 'Fall', phone: '+221771234580',
  email: 'customer.fixture@example.com', address: 'Synthetic address'
};

export function createCustomerPage(content: CustomerResponse[], totalElements = content.length): PageResponse<CustomerResponse> {
  return { content, number: 0, size: 20, totalElements, totalPages: Math.ceil(totalElements / 20),
    numberOfElements: content.length, first: true, last: totalElements <= 20, empty: content.length === 0 };
}
