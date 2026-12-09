# FleetOS

**FleetOS** is an independent fleet operations and connected-vehicle management platform inspired by publicly documented capabilities and common industry engineering patterns.

It combines two modes:
- **Autonomous Fleet Operations:** vehicle readiness, mission dispatch, assignment, depot operations, charging, maintenance, and utilization.
- **Connected Vehicle Management:** vehicle registry, telemetry ingestion, live state, diagnostics, alerts, charging history, and simulated remote commands.

> FleetOS is an independent educational/portfolio project, not affiliated with Zoox or Tesla. It does not access or control their vehicles or internal systems. Vehicle behavior and remote commands are simulated by default.

## Goals
- Modular backend design with explicit domain boundaries.
- Real-time telemetry ingestion and event-driven processing.
- Validated vehicle and mission state machines.
- Concurrency-safe dispatch and assignment.
- Transactional outbox and idempotent event consumers.
- RBAC, auditability, testing, observability, and cloud deployment.

## Capabilities

| Domain | Capabilities |
|---|---|
| Fleet overview | Availability, health, alerts, utilization |
| Vehicles | Registration, metadata, status, depot association |
| Telemetry | GPS, battery, speed, odometer, temperature, connectivity |
| Missions | Create, assign, start, complete, cancel |
| Dispatch | Eligibility filtering and explainable scoring |
| Depots | Location, capacity, vehicle occupancy |
| Charging | Sessions, energy, charging readiness |
| Maintenance | Faults, service records, maintenance holds |
| Alerts | Threshold alerts, offline detection, acknowledgement |
| Access & audit | Authentication, roles, permissions, audit trail |
| Analytics | Utilization, mission completion, downtime, energy trends |

## Architecture

Start as a **modular monolith** in Java/Spring Boot. Each domain owns its application services, domain model, persistence adapters, and public interfaces. Extract modules into microservices only when scaling, ownership, deployment cadence, or fault isolation justifies it.

See [Architecture](docs/architecture/ARCHITECTURE.md), [Domain Model](docs/architecture/DOMAIN_MODEL.md), [Database Design](docs/database/SCHEMA.md), [SQL Schema](docs/database/schema.sql), [API Conventions](docs/architecture/API_CONVENTIONS.md), [Implementation Plan](docs/implementation/IMPLEMENTATION_PLAN.md), and [ADR 0001](docs/architecture/ADRs/0001-modular-monolith.md).

## Technology baseline

| Layer | Technology |
|---|---|
| Backend | Java 21+, Spring Boot 3.x, Gradle |
| API | REST, WebSocket |
| Database | PostgreSQL |
| Cache/latest state | Redis |
| Event streaming | Apache Kafka (introduced after initial vertical slice) |
| Frontend | React, TypeScript, Vite |
| Testing | JUnit 5, Mockito, Testcontainers |
| Containers/CI | Docker, Docker Compose, GitHub Actions |
| Cloud target | AWS |

Pin compatible dependency versions during implementation.

## Repository structure

```text
fleet-os/
├── backend/fleet-platform/
├── frontend/fleet-dashboard/
├── simulator/vehicle-simulator/
├── infrastructure/{docker,kafka,aws}/
├── docs/
│   ├── architecture/ADRs/
│   ├── database/
│   └── implementation/
├── tests/{integration,performance}/
├── .github/workflows/
├── docker-compose.yml
└── README.md
```

## Local development (planned)

Prerequisites: Java 21+, Node.js LTS, Docker, Git.

```bash
docker compose up -d postgres redis
cd backend/fleet-platform
./gradlew bootRun
```

Frontend (after scaffold):
```bash
cd frontend/fleet-dashboard
npm install
npm run dev
```

This initial commit establishes the project blueprint and database design. Application modules will be implemented incrementally according to the roadmap.

## Engineering principles
1. Commands are simulated by default; authorize and audit every command.
2. Reject invalid state transitions.
3. Assume at-least-once delivery; consumers must be idempotent.
4. Use an outbox for reliable event publication.
5. Distinguish last-known state from verified current state.
6. Instrument logs, metrics, traces, and correlation IDs.
7. Protect precise location and restrict historical movement access.

## Initial non-goals
- Controlling real Zoox or Tesla vehicles.
- Autonomous driving or safety-critical vehicle control.
- Production traffic-aware dispatch optimization.
- Real customer payments or passenger identity data.
- Claiming performance targets before load testing.

## Contribution workflow
Create a feature branch, add tests, update relevant docs, run checks, and open a PR with design notes.

## License
Choose and add a license before accepting external contributions. MIT is a common permissive option; the repository owner should make the final choice.
