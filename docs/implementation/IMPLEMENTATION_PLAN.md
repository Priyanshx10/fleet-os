# FleetOS Implementation Plan

Build a working vertical slice at each milestone. Do not scaffold every microservice upfront.

## Milestone 0 — Repository baseline
- Java 21/Spring Boot Gradle project; React/TypeScript scaffold.
- Formatting, static checks, unit-test workflow.
- Docker Compose for PostgreSQL and Redis.
- Environment-based configuration and ADRs.
Acceptance: clean clone builds, CI runs, no secrets committed, setup instructions verified.

## Milestone 1 — Vehicle registry and state machine
- Registration, search, detail and status APIs.
- Flyway migrations, transition service, optimistic locking.
- Status history and audit.
Acceptance: duplicates rejected, invalid transitions rejected, concurrent updates safe, unit/integration tests pass.

## Milestone 2 — Telemetry vertical slice
- Synthetic simulator, ingestion API, schema/range validation.
- Event-ID deduplication, latest-state projection, history queries, offline policy.
Acceptance: duplicate events do not duplicate data; out-of-order events do not overwrite newer state; device and server timestamps recorded.

## Milestone 3 — Missions and dispatch
- Mission lifecycle, eligibility filters, explainable weighted scoring.
- Transactional vehicle reservation and assignment history.
Acceptance: one active assignment per vehicle; concurrent dispatch safe; stale/maintenance vehicles excluded; score breakdown stored.

## Milestone 4 — Operations
- Depots, charging sessions, maintenance work orders, alerts and fleet summaries.
Acceptance: charging/maintenance affect dispatch eligibility; alert actions authorized and audited; depot capacity enforced.

## Milestone 5 — Event-driven processing
- Kafka contracts, transactional outbox, idempotent consumers, retries, DLQ, schema versioning.
Acceptance: business change and outbox commit atomically; publish retries do not lose events; duplicate delivery has no duplicate side effects.

## Milestone 6 — Dashboard
- Authentication, role-aware navigation, fleet overview, live map, vehicle details, telemetry charts, mission queue, alerts and maintenance.
Acceptance: freshness visible; unauthorized actions rejected server-side; synthetic data only; WebSocket reconnect handled.

## Milestone 7 — Production readiness
- Testcontainers, API contract and performance tests, logs/metrics/traces.
- Docker deployment, AWS plan, environment separation, backup/retention/runbooks.
Acceptance: publish measured load-test results (workload, environment, throughput, latency percentiles, errors); document recovery and rollback.

## Initial issue backlog
1. chore: scaffold Spring Boot modular monolith
2. chore: add PostgreSQL and Flyway
3. feat(vehicle): add registration and retrieval
4. feat(vehicle): implement validated state transitions
5. feat(vehicle): add optimistic locking and status history
6. feat(simulator): generate synthetic telemetry
7. feat(telemetry): ingest and validate events
8. feat(telemetry): deduplicate and maintain latest state
9. feat(mission): create mission lifecycle
10. feat(dispatch): implement candidate filtering and scoring
11. feat(dispatch): reserve vehicle transactionally
12. feat(ops): add charging, depot, maintenance workflows
13. feat(events): implement transactional outbox and Kafka
14. feat(ui): build fleet overview and live map
15. test: add integration and dispatch concurrency tests
16. ci: add build, test, and container workflows

## Definition of done
Requirements/edge cases documented; validation and authorization implemented; unit and relevant integration tests pass; logs/metrics support debugging; API/architecture docs updated; CI passes; no credentials or real personal/vehicle data committed.
