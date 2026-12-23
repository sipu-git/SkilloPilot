# SkillPilot API Server

This folder contains the Express 5 API, Apollo Server GraphQL endpoint, and Prisma/PostgreSQL database setup.

## Requirements

- Node.js 22.18 or later
- An AWS RDS for PostgreSQL instance, or another PostgreSQL database for local development
- Network access from this computer to the database on TCP port 5432

## Configure the database connection

1. Copy `.env.example` to `.env`.
2. Replace `DATABASE_URL` with the connection string for your RDS database. Keep the URL private because it contains the database password.
3. In the RDS security group, allow inbound PostgreSQL traffic from the backend host or your current public IP. Do not allow inbound traffic from `0.0.0.0/0`.
4. Keep TLS enabled. The sample URL uses `sslmode=require`.

Example format:

```text
DATABASE_URL="postgresql://DB_USER:DB_PASSWORD@RDS_ENDPOINT:5432/skillpilot?sslmode=require"
```

## Database commands

```powershell
npm install
npm run db:generate
npm run db:migrate -- --name init
```

Run migrations only after the real RDS connection is configured and reachable. For deployed environments, use `npm run db:deploy`.

## Start the API

```powershell
npm run dev
```

- Express health check: `http://localhost:4000/health`
- Database health check: `http://localhost:4000/health/database`
- Apollo GraphQL endpoint and local explorer: `http://localhost:4000/graphql`

The initial GraphQL schema includes `hello` and `databaseStatus` queries. The Prisma context is already supplied to resolvers so later API fields can use the database through the same typed context.
