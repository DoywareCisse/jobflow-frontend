import { JobResponse } from '../models/job.models';

export const TEST_JOB: JobResponse = {
  id: 12, name: 'Hemd bügeln', description: 'Bügeln eines gewaschenen Hemdes',
  unitPrice: 500, unit: 'piece', currency: 'FCFA'
};
export const TEST_KG_JOB: JobResponse = {
  id: 13, name: 'Wäsche waschen', description: 'Waschen je Kilogramm',
  unitPrice: 1250.5, unit: 'kg', currency: 'FCFA'
};
