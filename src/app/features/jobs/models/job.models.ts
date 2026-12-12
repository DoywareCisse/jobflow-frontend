export interface JobResponse {
  id: number;
  name: string;
  description: string;
  unitPrice: number;
  unit: 'piece' | 'kg';
  currency: 'FCFA';
  illustrationKey?: string | null;
}
