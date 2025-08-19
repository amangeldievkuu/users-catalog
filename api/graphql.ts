// api/graphql.ts
export const config = { runtime: 'edge' };
// ↑ Tells Vercel this is an Edge Function (standard Request -> Response)

import { createYoga, createSchema } from 'graphql-yoga';

// --- Types & mock data (same as your local mock server) ---
type User = {
  id: string;
  name: string;
  email: string;
  country: string;
  registeredAt: string;
};

const COUNTRIES = [
  'USA','Canada','UK','Germany','France','Spain','Italy','Poland',
  'Brazil','Mexico','Australia','Japan'
];

// Minimal faker replacement for Edge (deterministic but good enough for demo).
// If you prefer true randomness, prebuild the USERS at build time or use a small static dataset.
const seed = 42;
function pseudoRandom(i: number) {
  // xorshift-ish
  let x = (i + seed) | 0;
  x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
  return Math.abs(x) / 0xffffffff;
}
function pick<T>(arr: T[], i: number) {
  return arr[Math.floor(pseudoRandom(i) * arr.length)];
}
function pad(n: number) { return n.toString().padStart(2, '0'); }

const USERS: User[] = Array.from({ length: 1000 }, (_, i) => {
  const first = `User${i}`;
  const last = `Test${(i % 100) + 1}`;
  const yyyy = 2021 + Math.floor(pseudoRandom(i) * 4); // 2021..2024
  const mm = pad(1 + Math.floor(pseudoRandom(i + 1) * 12));
  const dd = pad(1 + Math.floor(pseudoRandom(i + 2) * 28));
  return {
    id: `u_${i.toString().padStart(4, '0')}`,
    name: `${first} ${last}`,
    email: `${first}.${last}@example.com`.toLowerCase(),
    country: pick(COUNTRIES, i),
    registeredAt: `${yyyy}-${mm}-${dd}T12:00:00.000Z`,
  };
});

// --- GraphQL schema & resolvers ---
const typeDefs = /* GraphQL */ `
  type User {
    id: ID!
    name: String!
    email: String!
    country: String!
    registeredAt: String!
  }
  type Query {
    users(
      name: String
      email: String
      country: [String!]
      registeredFrom: String
      registeredTo: String
      offset: Int
      limit: Int
    ): [User!]!
  }
`;

const resolvers = {
  Query: {
    users: (
      _: unknown,
      args: {
        name?: string; email?: string; country?: string[];
        registeredFrom?: string; registeredTo?: string;
        offset?: number; limit?: number;
      }
    ): User[] => {
      let data = USERS;

      if (args.name?.trim()) {
        const q = args.name.toLowerCase();
        data = data.filter(u => u.name.toLowerCase().includes(q));
      }
      if (args.email?.trim()) {
        const q = args.email.toLowerCase();
        data = data.filter(u => u.email.toLowerCase().includes(q));
      }
      if (args.country?.length) {
        const set = new Set(args.country);
        data = data.filter(u => set.has(u.country));
      }
      if (args.registeredFrom) {
        const from = new Date(args.registeredFrom).getTime();
        data = data.filter(u => new Date(u.registeredAt).getTime() >= from);
      }
      if (args.registeredTo) {
        const to = new Date(args.registeredTo).getTime();
        data = data.filter(u => new Date(u.registeredAt).getTime() <= to);
      }

      data = data.slice().sort(
        (a, b) => +new Date(b.registeredAt) - +new Date(a.registeredAt)
      );

      const offset = args.offset ?? 0;
      const limit = args.limit ?? 20;
      return data.slice(offset, offset + limit);
    },
  },
};

// Create a fetch-compatible handler for Edge runtime
const yoga = createYoga({
  schema: createSchema({ typeDefs, resolvers }),
  graphqlEndpoint: '/api/graphql',
});

export default yoga;
