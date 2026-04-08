# E-CNC Website

Production-ready full-stack corporate website and CMS for a CNC milling company.

## Stack

- Backend: Java 17+, Spring Boot, Spring Security JWT, Spring Data JPA, MySQL, Lombok, MapStruct
- Frontend: React, Vite, React Router, Axios, TailwindCSS

## Structure

- `backend/` Spring Boot API and CMS backend
- `frontend/` React public site and admin panel

## Environment

Copy the root example and set backend values:

```bash
cp .env.example .env
```

Copy the frontend example if you need a custom API URL:

```bash
cp frontend/.env.example frontend/.env
```

## Run Backend

```bash
cd backend
mvn spring-boot:run
```

Or use the project script (loads `.env` automatically):

```bash
./scripts/backend-run.sh
```

If backend is already running or you hit startup conflicts on port `8080`, use:

```bash
./scripts/backend-restart.sh
```

Profiles:

- `local` (default) uses file-based H2 for zero-setup local development
- `dev` uses MySQL with `ddl-auto=update`
- `prod` uses MySQL with `ddl-auto=validate`
- `test` uses in-memory H2 for automated tests

Profile selection options:

- Direct Maven command: use `-Dspring-boot.run.profiles=<profile>`
- Environment-based: set `SPRING_PROFILES_ACTIVE=<profile>`
- Script-based: set `APP_PROFILE=<profile>` in `.env` and run `./scripts/backend-run.sh`

## Run With MySQL (Recommended Dev Parity)

```bash
docker compose up -d
```

Then set `APP_PROFILE=dev` in `.env` (for script-based startup) or `SPRING_PROFILES_ACTIVE=dev` and start backend.

## Run Full Stack In Docker

```bash
docker compose up --build -d
```

Services:

- Frontend: `http://localhost:4173`
- Backend API: `http://localhost:8080`
- Health: `http://localhost:8080/actuator/health`

## Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Or use the project script:

```bash
./scripts/frontend-run.sh
```

## Frontend Theme Tokens

To update brand styling in one place, edit:

`frontend/theme/tokens.js`

This file drives shared colors, shadows, fonts, and visual primitives used by Tailwind config and page styling.

Run backend + frontend together:

```bash
./scripts/dev-up.sh
```

## Default Admin

- Username: `admin`
- Password: `Admin@12345`

## Implemented Features

- JWT authentication with role-based access
- Public API under `/api/public/*`
- Admin API under `/api/admin/*`
- CRUD for users, pages, services, categories, blog posts, portfolio items, clients, Q&A, and contacts
- File upload endpoint with local storage under `/uploads/*`
- Seed data for admin user, services, blog posts, portfolio items, clients, Q&A, contact, and core pages
- Responsive public site with slug-based routes
- Admin panel with login, dashboard, generic CRUD UI, and image upload support
- Global exception handling and standard API response shapes
- Unit and integration test coverage for service logic and secured API flow

## Validation

Backend tests:

```bash
cd backend
mvn test
```

Frontend production build:

```bash
cd frontend
npm run build
```

## CI

GitHub Actions CI is included in `.github/workflows/ci.yml`.
It runs backend tests and frontend production build on every push and pull request.

Smoke test (health + login + public/admin APIs + CRUD check):

```bash
./scripts/smoke-test.sh
```

Optional custom base URL:

```bash
./scripts/smoke-test.sh http://localhost:8080
```

## Quick Start (Fastest)

1. Keep `APP_PROFILE=local` in `.env`.
2. Run backend: `cd backend && mvn spring-boot:run`.
3. Run frontend: `cd frontend && npm install && npm run dev`.
4. Login admin: `admin` / `Admin@12345`.
