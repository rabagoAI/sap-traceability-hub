export enum MovementType {
  IN = 'IN',
  OUT = 'OUT'
}

export interface RawMovement {
  date: string;
  itemCode: string;
  description: string;
  quantity: number;
  type: MovementType;
  price: number;
  warehouse: string;
  partner?: string; // Supplier or Customer
  docNum: string;
  group?: string;
}

export interface ItemStock {
  itemCode: string;
  description: string;
  group: string;
  totalIn: number;
  totalOut: number;
  currentStock: number;
  avgCost: number;
  totalValue: number;
  minStock: number; // User defined
  coverageDays: number; // User defined target
  lastTransactionDate: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  company: string;
  role: 'admin' | 'viewer';
  avatar?: string;
}

export interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  message: string;
  itemCode?: string;
  date: string;
}