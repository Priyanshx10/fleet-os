# FleetOS Delivery Status

This document separates implemented demo functionality from planned architecture. A diagram or design note does not mean a subsystem is implemented.

## Implemented in the repository

| Area | Status | Notes |
|---|---|---|
| Vehicle registry | Implemented | Register, list, detail, status transition |
| Vehicle state machine | Implemented | Transition validation and JPA optimistic version |
| Telemetry API | Implemented | Event ID deduplication, timestamp-aware latest state, persistence |
| Mission lifecycle | Implemented | Create, assign, start, complete |
| Dispatch | Implemented | Eligible available vehicle ranking using distance and battery |
| Charging | Implemented | Start/complete session and update vehicle battery/state |
| Maintenance | Implemented | Open/close work order and maintenance hold |
| Alerts | Implemented | Low-battery alert generation and acknowledgement |
| Dashboard | Implemented | Login, fleet table, vehicle registration, mission workflow |
| Simulator | Implemented | Synthetic GPS/battery/speed event generation |
| Persistence | Implemented | PostgreSQL and Flyway migrations |
| Local deployment | Implemented as configuration | Docker Compose, backend/frontend images |
| CI definition | Added | GitHub Actions workflow; run result must be checked after GitHub executes it |

## Planned / not yet production-complete

- Kafka event streaming, transactional outbox, retries, DLQ and schema registry.
- Redis latest-state cache and distributed coordination.
- JWT/OAuth2 and granular RBAC; current demo uses one HTTP Basic operator account.
- Full alert rules engine, notification delivery and alert resolution workflows.
- Map visualization and live WebSocket updates; dashboard currently refreshes on demand and after actions.
- Historical telemetry charts, retention/partitioning, PostGIS and analytics read models.
- Depot capacity and charger inventory scheduling.
- Robust mission cancellation/reassignment, route optimization and stale-telemetry dispatch policy.
- End-to-end, concurrency, load and security testing.
- Public cloud deployment. Local Docker Compose is the zero-cost reference environment.

## Validation required before calling it complete

1. Run `docker compose up --build` on a machine with Docker.
2. Wait for backend health and open the dashboard.
3. Sign in using values from `.env`.
4. Start the simulator and verify vehicles and telemetry appear.
5. Create a mission, auto-dispatch, start and complete it.
6. Test charging, maintenance and low-battery alert APIs.
7. Review the GitHub Actions run and fix any build/test failures.
8. Record the tested Docker/OS versions and screenshots.

Do not describe this educational MVP as production-ready or safety-certified.
