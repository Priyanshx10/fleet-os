# FleetOS

**FleetOS** is an independent demo fleet operations and connected-vehicle management platform. It combines vehicle registry, synthetic telemetry, mission management, dispatch recommendations, and an operator dashboard.

> FleetOS is an independent educational/portfolio project, not affiliated with Zoox or Tesla. It does not connect to or control their vehicles. All vehicles and telemetry are synthetic.

## Run the demo for free

The supported deployment is local Docker Compose. It requires no paid cloud account, hosted database, API key, or subscription.

### Requirements
- Docker Desktop / Docker Engine with Compose
- 4 GB RAM recommended for the demo
- Ports 3000, 5432, and 8080 available

### Start
```bash
git clone https://github.com/Priyanshx10/fleet-os.git
cd fleet-os
cp .env.example .env
docker compose up --build
```

Open **http://localhost:3000**. API health: http://localhost:8080/actuator/health.

Default local demo login:
- Username: `admin`
- Password: `fleetos-demo-change-me`

Change these values in `.env` before running. The defaults are for localhost demo use only. Do not expose the demo directly to the public internet.

### Start synthetic vehicles
In a second terminal:
```bash
docker compose --profile simulator up --build simulator
```
The simulator registers sample vehicles and periodically sends synthetic GPS, battery, and speed telemetry.

### Stop / reset
```bash
docker compose down
```
To delete all local database data (destructive):
```bash
docker compose down -v
```

## Implemented demo features

- Vehicle registration, listing, detail, and validated status transitions.
- HTTP Basic authentication for the demo operator.
- Telemetry ingestion with event ID deduplication and timestamp-aware latest vehicle state.
- Mission creation and lifecycle (pending, assigned, in progress, completed).
- Charging sessions and vehicle charging-state transitions.
- Maintenance work orders that place vehicles on maintenance hold.
- Low-battery alert generation and operator acknowledgement.
- Dispatch candidate ranking using current availability, battery reserve, and distance.
- React/TypeScript operations dashboard with vehicle and mission workflows.
- Synthetic vehicle simulator.
- PostgreSQL persistence with Flyway migrations.
- Dockerized backend/frontend and GitHub Actions build workflow.

## API quick reference

All API routes use HTTP Basic authentication.

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/v1/vehicles` | List vehicles |
| POST | `/api/v1/vehicles` | Register vehicle |
| GET | `/api/v1/vehicles/{id}` | Vehicle details |
| PATCH | `/api/v1/vehicles/{id}/status` | Change validated status |
| POST | `/api/v1/telemetry` | Ingest synthetic telemetry |
| GET | `/api/v1/missions` | List missions |
| POST | `/api/v1/missions` | Create mission |
| POST | `/api/v1/missions/{id}/assign` | Assign a specified vehicle |
| POST | `/api/v1/missions/{id}/start` | Start mission |
| POST | `/api/v1/missions/{id}/complete` | Complete mission |
| GET | `/api/v1/dispatch/candidates?latitude=...&longitude=...` | Rank eligible vehicles |
| POST | `/api/v1/dispatch/missions/{id}` | Automatically dispatch best candidate |
| GET | `/api/v1/charging` | List charging sessions |
| POST | `/api/v1/charging/start` | Start charging a vehicle |
| POST | `/api/v1/charging/{id}/complete` | Complete charging session |
| GET | `/api/v1/maintenance` | List maintenance work orders |
| POST | `/api/v1/maintenance` | Open maintenance work order |
| POST | `/api/v1/maintenance/{id}/close` | Close work order |
| GET | `/api/v1/alerts` | List vehicle alerts |
| POST | `/api/v1/alerts/{id}/acknowledge` | Acknowledge alert |

## Technology

| Layer | Technology |
|---|---|
| Backend | Java 21, Spring Boot 3.4, Gradle |
| API/security | Spring MVC, Validation, Spring Security HTTP Basic |
| Database | PostgreSQL 16, Flyway, Spring Data JPA |
| Frontend | React, TypeScript, Vite |
| Simulator | Python, Requests |
| Local deployment | Docker Compose |
| CI | GitHub Actions |

## Architecture and design documentation
- [System Architecture / HLD](docs/architecture/ARCHITECTURE.md)
- [Domain Model and State Machines](docs/architecture/DOMAIN_MODEL.md)
- [Database Design](docs/database/SCHEMA.md)
- [Initial SQL Reference Schema](docs/database/schema.sql)
- [API Conventions](docs/architecture/API_CONVENTIONS.md)
- [Implementation Plan](docs/implementation/IMPLEMENTATION_PLAN.md)
- [Modular Monolith ADR](docs/architecture/ADRs/0001-modular-monolith.md)
- [Delivery Status: implemented vs planned](docs/implementation/STATUS.md)

## Current demo boundaries

This is a working educational MVP, not a production fleet platform. Kafka-based event streaming, Redis-backed latest-state cache, charging workflows, maintenance work orders, alert rules, JWT/RBAC, advanced analytics, and cloud deployment are future milestones. The current application uses PostgreSQL as its persistent store and HTTP Basic for a single local demo operator.

No production performance or safety guarantees are claimed. Never connect it to real vehicles or use it for safety-critical decisions.

## License
No license has been added yet. Select a license before accepting external contributions.


## Public demo deployment

A free-tier deployment guide for Vercel + Render + Neon is available in [`docs/deployment/FREE_HOSTING.md`](docs/deployment/FREE_HOSTING.md). Review provider limits and use only free plans; this is a portfolio demo, not production hosting.
