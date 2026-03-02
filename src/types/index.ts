// TypeScript type definitions
export type Product = {
  id: string;
  name: string;
  price: number;
  description: string;
};

export type Order = {
  id: string;
  userId: string;
  items: Product[];
  total: number;
};

export type User = {
  id: string;
  email: string;
  name: string;
};
