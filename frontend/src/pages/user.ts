export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: 'admin' | 'manager' | 'commercial' | 'operateur';
  isActive: boolean;
  productId?: number;
  product?: {
    id: number;
    name: string;
    color: string;
  };
  managerId?: number;
  createdAt: string;
}
