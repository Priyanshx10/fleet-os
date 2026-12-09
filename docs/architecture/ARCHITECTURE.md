# FleetOS Architecture

## Context
FleetOS models two operating contexts over shared vehicle, telemetry, identity, and infrastructure capabilities: autonomous fleet operations (dispatch, missions, readiness, depot/charging workflows) and connected vehicle management (telemetry, diagnostics, alerts, charging history, simulated commands).

This is a proposed architecture based on public product capabilities and common engineering patterns, not a representation of Zoox's or Tesla's private systems.

## Decision: modular monolith first
One Spring Boot deployable contains isolated domain modules. This preserves transactional simplicity while establishing boundaries that can later become service boundaries. Do not start with many separately deployed services before domain behavior is validated.

## Logical architecture

```mermaid
flowchart TB
  UI[React + TypeScript Dashboard]
  API[Spring Boot REST + WebSocket]
  ID[Identity]
  VEH[Vehicle]
  TEL[Telemetry]
  MIS[Mission]
  DSP[Dispatch]
  DEP[Depot]
  CHG[Charging]
  MNT[Maintenance]
  ALT[Alerts]
  ANA[Analytics Read Models]
  PG[(PostgreSQL)]
  R[(Redis)]
  K[(Kafka - later phase)]
  SIM[Vehicle Simulator]
  UI <--> API
  API --> ID
  API --> VEH
  API --> TEL
  API --> MIS
  API --> DSP
  API --> DEP
  API --> CHG
  API --> MNT
  API --> ALT
  VEH --> PG
  TEL --> PG
  TEL --> R
  TEL <--> K
  K --> ANA
  SIM --> TEL
```

## Module responsibilities

| Module | Owns | Must not own |
|---|---|---|
| Identity | users, roles, permissions | vehicle state |
| Vehicle | identity, status, capabilities | mission planning |
| Telemetry | ingestion, validation, latest readings | dispatch assignment |
| Mission | mission lifecycle and requirements | scoring algorithm |
| Dispatch | eligibility, scoring, reservation orchestration | raw telemetry history |
| Depot | depot, capacity, parking allocation | charging lifecycle |
| Charging | charging sessions and energy | vehicle identity |
| Maintenance | work orders, inspections, service holds | dispatch algorithm |
| Alerts | rules, incidents, acknowledgement | source-of-truth vehicle data |
| Analytics | projections and aggregates | transactional domain ownership |

Modules expose application interfaces. Other modules must not access their repositories or persistence entities directly.

## Telemetry flow
1. Simulator/authorized device sends event with stable event ID and observation timestamp.
2. API validates identity, schema, units, ranges, and vehicle association.
3. Persist observation and update latest-state projection only if event is newer.
4. Publish durable domain events through outbox when asynchronous consumers are needed.
5. Alert and analytics consumers process idempotently.
6. WebSocket pushes authorized updates to subscribed clients.

Initially keep ingestion synchronous. Add Kafka after correctness, persistence, and duplicate handling are tested.

## Mission dispatch flow
1. Create mission as PENDING.
2. Find eligible vehicles using authoritative status and telemetry freshness.
3. Score candidates by distance, battery reserve, health, compatibility, workload.
4. Reserve selected vehicle in a database transaction with optimistic locking.
5. Persist assignment and outbox event atomically.
6. Publish MISSION_ASSIGNED asynchronously.
7. Advance mission and vehicle through validated state transitions.

If reservation loses a concurrency race, retry candidate selection a bounded number of times.

## Simulated command flow
Authorize operator, check vehicle scope, command allowlist, idempotency key and expiry; persist and audit request; simulator acknowledges/rejects; command becomes ACKNOWLEDGED, REJECTED, EXPIRED or FAILED. No real vehicle control is implemented initially.

## State models
Vehicle: AVAILABLE, RESERVED, ASSIGNED, ON_MISSION, CHARGING, MAINTENANCE, OFFLINE, RETIRED.
Mission: PENDING, ASSIGNING, ASSIGNED, IN_PROGRESS, COMPLETED, CANCELLED, FAILED.

Vehicle and mission state machines are separate. OFFLINE represents a connectivity/readiness observation, not proof the vehicle physically stopped. Freshness thresholds must be configurable.

## Dispatch scoring
First filter out retired, offline, maintenance, already-reserved, stale, undercharged, incompatible, or out-of-area vehicles. Then use an explainable weighted score:

```text
score = distance_weight * normalized_distance
      + battery_weight  * battery_risk
      + health_weight    * health_risk
      + workload_weight * current_workload
```

Lower is better. This baseline is not production routing or safety optimization.

## Persistence and consistency
- PostgreSQL is source of truth for domain entities and transitions.
- Redis is a cache/projection, not the sole source of truth.
- Kafka distributes asynchronous events.
- Transactional outbox atomically stores business changes and outgoing events.
- Consumers use processed-event/inbox records for idempotency.
- Use JPA @Version and database constraints for concurrency.
- Avoid distributed transactions between PostgreSQL, Redis, and Kafka.

## Reliability
Use idempotency keys, bounded exponential retries with jitter, DLQs, schema versions, correlation IDs, consumer-lag metrics, and rebuildable read projections. Do not assume exactly-once end-to-end delivery.

## Security and privacy
Spring Security RBAC; restrict precise location history; audit sensitive reads and all commands; keep secrets outside source control; validate command type, target, expiry and replay protection; use synthetic data.

## Observability
Measure API rate/latency/errors, telemetry ingestion and validation failures, telemetry age, Kafka lag, dispatch duration/conflicts, mission completion/failure, offline duration, and alert volume. Use structured trace/correlation IDs; avoid logging secrets or unnecessary precise location.

## Evolution to microservices
Extract only for demonstrated independent scaling, ownership, release cadence, or availability needs. Likely first candidates: telemetry, dispatch/mission orchestration, notifications, analytics. Define contracts and data ownership before extraction.
