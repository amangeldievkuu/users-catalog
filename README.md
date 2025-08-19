# User Catalog (React + TypeScript + Apollo + GraphQL)

A single-page application (SPA) that displays a catalog of users fetched from a GraphQL API.  
Supports filtering, infinite scrolling, and reset functionality. Built as a test task.

---

## ✨ Features

- **React + TypeScript** front-end (Vite)
- **Apollo Client** for GraphQL queries
- **GraphQL Yoga mock server** with Faker.js to generate random users
- **Filters**:
  - Name (substring)
  - Email (substring)
  - Country (multi-select)
  - Registered date range (from/to)
- **Infinite scroll** with pagination (`offset` + `limit`)
- **Reset filters** with a single button
- **Loading / error states** included
- **Strong typing** (`User`, `Filters`, server responses)

---

## 🛠 Tech Stack

- [React](https://react.dev/) (Vite + TS)
- [Apollo Client](https://www.apollographql.com/docs/react/)
- [GraphQL Yoga](https://the-guild.dev/graphql/yoga-server) (mock backend)
- [Faker.js](https://fakerjs.dev/) (generate fake users)
- [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) (filters validation)

---

## 🚀 Getting Started

### Clone the repo

```bash
git clone https://github.com/<your-username>/user-catalog.git
cd user-catalog
npm install
```

### Run the mock GraphQL server

```bash
npm run mock:server
```

The server runs at: http://localhost:4000/graphql

### Run the frontend

```bash
npm run dev
```

Frontend runs at: http://localhost:5173

### Availabel Scripts

- npm run dev – start Vite dev server
- npm run build – build production bundle
- npm run preview – preview production build
- npm run mock:server – start GraphQL Yoga mock backend
