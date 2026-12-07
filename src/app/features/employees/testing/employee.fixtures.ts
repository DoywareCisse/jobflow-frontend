
import {
  EmployeeCreateRequest,
  EmployeeDetailResponse,
  EmployeeResponse,
  EmployeeUpdateRequest
} from '../models/employee.models';

import {
  PageResponse
} from '../../../shared/models/page-response';


export const TEST_EMPLOYEE: EmployeeResponse = {

  id: 42,

  firstName: 'Moussa',

  lastName: 'Diop',

  phone: '+221771234500'
};


export const TEST_EMPLOYEE_DETAILS:
  EmployeeDetailResponse = {

  ...TEST_EMPLOYEE,

  email: null,

  jobTitle: 'Reception',

  employmentStatus: 'ACTIVE'
};


export const TEST_CREATE_REQUEST:
  EmployeeCreateRequest = {

  firstName: 'Moussa',

  lastName: 'Diop',

  phone: '771234500',

  email: null,

  jobTitle: 'Reception'
};


export const TEST_UPDATE_REQUEST:
  EmployeeUpdateRequest = {

  ...TEST_CREATE_REQUEST,

  jobTitle: 'Supervisor'
};


export function createTestPage<T>(
  content: T[],
  page = 0,
  size = 20,
  totalElements = content.length
): PageResponse<T> {

  const totalPages =
    Math.ceil(totalElements / size);

  return {

    content,

    number: page,

    size,

    totalElements,

    totalPages,

    numberOfElements: content.length,

    first: page === 0,

    last: page + 1 >= totalPages,

    empty: content.length === 0
  };
}
