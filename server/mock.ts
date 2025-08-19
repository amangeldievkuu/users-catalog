// server/mock.ts
import { createYoga, createSchema } from 'graphql-yoga';
import { createServer } from 'node:http';
import { faker } from '@faker-js/faker';

type User = {
  id: string;
  name: string;
  email: string;
  country: string;
  registeredAt: string; // ISO
};

const COUNTRIES = [
  'USA','Canada','UK','Germany','France','Spain','Italy','Poland',
  'Brazil','Mexico','Australia','Japan'
];

// 👇 Генерируем 1000 пользователей (МОК-ДАННЫЕ)
const USERS: User[] = Array.from({ length: 1000 }, () => {
  const first = faker.person.firstName();
  const last = faker.person.lastName();
  return {
    id: faker.string.uuid(),
    name: `${first} ${last}`,
    email: faker.internet.email({ firstName: first, lastName: last }).toLowerCase(),
    country: faker.helpers.arrayElement(COUNTRIES),
    registeredAt: faker.date.between({ from: '2021-01-01', to: new Date() }).toISOString(),
  };
});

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
    users: (_: unknown, args: {
      name?: string; email?: string; country?: string[];
      registeredFrom?: string; registeredTo?: string;
      offset?: number; limit?: number;
    }): User[] => {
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

      // стабильная сортировка по дате (новые сверху)
      data = data.slice().sort(
        (a, b) => +new Date(b.registeredAt) - +new Date(a.registeredAt)
      );

      const offset = args.offset ?? 0;
      const limit = args.limit ?? 20;
      return data.slice(offset, offset + limit);
    }
  }
};

const yoga = createYoga({
  schema: createSchema({ typeDefs, resolvers }),
  cors: {
    origin: 'http://localhost:5173',
    methods: ['POST', 'GET', 'OPTIONS'],
    allowedHeaders: ['content-type'],
  },
});

const server = createServer(yoga);

server.listen(4000, () => {
  console.log('🚀 GraphQL Yoga running at http://localhost:4000/graphql');
});
