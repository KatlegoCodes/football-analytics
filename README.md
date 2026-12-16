# Football Analytics

A full-stack football analytics platform that transforms football match data into structured, accessible insights.

Built with Next.js, TypeScript and PostgreSQL, the platform brings together competition, team, match and player data from multiple football data providers. Rather than simply displaying raw API responses, the application stores, organises and presents football data through its own database and application logic.

## Project Overview

Football Analytics is designed as a modular full-stack application with a centralised PostgreSQL database and separate data ingestion processes.

The project explores how football data can be collected from external providers, normalised into a consistent data model, and presented through an interactive web application.

## Features

- **Competition overview:** Explore football competitions and their associated seasons.
- **Dashboard:** View an overview of available football data.
- **Match centre:** Browse fixtures, completed matches and match information.
- **Match details:** Explore individual match information and available event data.
- **Team profiles:** Browse teams and their associated matches and players.
- **Player statistics:** Store and explore player-level match statistics.
- **Event data:** Store detailed match events, including shots, passes, fouls and other recorded actions.
- **Data ingestion:** Import and synchronise football data from multiple providers.

## Screenshots

### Dashboard

![Football Analytics Dashboard](public/screenshots/dashboard.png)

### Matches

![Match Centre](public/screenshots/matches.png)

### Teams

![Teams Overview](public/screenshots/teams.png)

## Technology Stack

| Category             | Technology                |
| -------------------- | ------------------------- |
| Framework            | Next.js 16                |
| Frontend             | React 19                  |
| Language             | TypeScript                |
| Styling              | Tailwind CSS 4            |
| Database             | PostgreSQL 17             |
| ORM                  | Prisma 7                  |
| Database adapter     | Prisma PostgreSQL adapter |
| Charts               | Recharts                  |
| Icons                | Lucide React              |
| Testing              | Vitest                    |
| Package manager      | pnpm                      |
| Containerisation     | Docker                    |
| Hosting              | Vercel                    |
| Database hosting     | Neon                      |
| CI/CD and automation | GitHub Actions            |
| Container registry   | GitHub Container Registry |

## Architecture

The application follows a modular monolith approach.

The Next.js application handles the frontend and server-side application logic. PostgreSQL acts as the central data store, while Prisma manages database access, schema definitions and migrations.

External football data providers feed into dedicated synchronisation scripts. These scripts ingest and persist data into the application's database, allowing the application to work with structured records rather than relying on direct API calls for every page request.

### High-level architecture

```text
        External Data Providers
          /              \
         /                \
 football-data.org     StatsBomb
         \                /
          \              /
        Data Synchronisation
                  |
                  v
          PostgreSQL
          (Neon / Local)
                  |
                  v
             Prisma ORM
                  |
                  v
          Next.js Application
                  |
                  v
             React UI
                  |
                  v
              Users
```

## Data Sources

The platform currently integrates two football data sources.

### football-data.org

Used for competition, season, team and match information.

The integration uses dedicated synchronisation logic to retrieve and persist football data.

### StatsBomb Open Data

Used for detailed match event data and player-level performance statistics.

StatsBomb data is stored separately with provider identification, allowing the application to distinguish between different data sources and their respective data structures.

## Database Design

PostgreSQL provides the relational foundation for the application.

The Prisma data model includes the following core entities:

- `League` — football competitions.
- `Season` — competition seasons.
- `Team` — participating football teams.
- `Match` — fixtures and match results.
- `Player` — player information.
- `MatchEvent` — detailed events recorded during matches.
- `PlayerMatchStat` — player performance statistics per match.
- `teamMatchStat` — team performance statistics per match.

External provider identifiers are stored alongside provider information to support data synchronisation and distinguish records originating from different sources.

Prisma migrations are used to manage database schema changes.

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js 22 or later
- pnpm 11.20.0
- Docker Desktop
- Git

### 1. Clone the repository

```bash
git clone https://github.com/KatlegoCodes/football-analytics.git

cd football-analytics
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create a `.env` file in the project root.

Add the following variables:

```env
# Local PostgreSQL configuration
POSTGRES_USER=
POSTGRES_PASSWORD=
POSTGRES_DB=
POSTGRES_PORT=5432

# Database connections
DATABASE_URL=
DIRECT_URL=

# External data provider
FOOTBALL_DATA_API_KEY=
```

Use your own credentials and connection strings. Never commit your `.env` file or expose API keys.

`DATABASE_URL` is used by the application, while `DIRECT_URL` is used by Prisma's migration configuration.

### 4. Start the local database

Start the PostgreSQL container:

```bash
docker compose up -d
```

This starts PostgreSQL 17 and creates a persistent Docker volume for database storage.

### 5. Generate the Prisma client

```bash
pnpm prisma generate
```

### 6. Apply database migrations

For a new local development database:

```bash
pnpm prisma migrate dev
```

### 7. Start the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command               | Description                          |
| --------------------- | ------------------------------------ |
| `pnpm dev`            | Start the Next.js development server |
| `pnpm build`          | Create a production build            |
| `pnpm start`          | Start the production server          |
| `pnpm lint`           | Run ESLint                           |
| `pnpm test`           | Run the Vitest test suite            |
| `pnpm test:watch`     | Run Vitest in watch mode             |
| `pnpm sync:football`  | Synchronise football-data.org data   |
| `pnpm sync:statsbomb` | Synchronise StatsBomb data           |

## Deployment & Infrastructure

The production application uses a cloud-hosted architecture.

### Application hosting

**Vercel** hosts the Next.js application and handles production deployments.

The production environment tracks the `main` branch.

### Database hosting

**Neon** provides the hosted PostgreSQL database.

Prisma manages schema migrations, while the application connects through the Prisma PostgreSQL adapter.

### Local development

Docker provides a consistent local PostgreSQL environment.

The local database uses a persistent Docker volume so that data is retained between container restarts.

### CI/CD and containerisation

GitHub Actions automates Docker image builds and publishing.

The workflow runs on pushes to the `develop` branch and publishes versioned images to GitHub Container Registry (GHCR).

### Git workflow

The project uses two primary branches:

- `develop` — active development and integration.
- `main` — stable production branch.

Changes are developed and tested on `develop before being integrated into `main`. Vercel monitors `main` for production deployments.

## Testing and Quality

Vitest is used for automated testing.

ESLint provides code-quality checks, while TypeScript helps enforce type safety throughout the application.

The project also uses Prisma migrations to maintain consistency between the application data model and the PostgreSQL database.

## Future Development

Planned areas of development include:

- Expanded player performance analytics.
- More advanced team and match comparisons.
- Additional calculated football metrics.
- Improved visualisations and statistical dashboards.
- Support for additional competitions and data providers.
- Further refinement of the analytics and data processing layers.

## Project Status

The platform is deployed and accessible through its production environment.

Development continues on the `develop` branch, with stable releases integrated into `main`.

---

**Built as a full-stack engineering and football analytics project.**
