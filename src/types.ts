export type User = {
  id: string;
  name: string;
  email: string;
  country: string;
  registeredAt: string; // ISO
};

export type Filters = {
  name?: string;
  email?: string;
  country?: string[]; // multi-select
  registeredFrom?: string; // ISO YYYY-MM-DD
  registeredTo?: string;   // ISO YYYY-MM-DD
};
