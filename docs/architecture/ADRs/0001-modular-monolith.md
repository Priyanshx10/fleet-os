# ADR 0001: Start with a modular monolith

- Status: Accepted
- Date: 2026-12-08

## Context
FleetOS spans vehicle registry, telemetry, missions, dispatch, depots, charging, maintenance, alerts, identity, and analytics. Independent services at the outset would add network failure modes, distributed transactions, deployment complexity, and local-development friction before domain boundaries are validated.

## Decision
Start with one Spring Boot deployable organized into domain modules. Each module owns its domain model, application services, and persistence. Cross-module communication uses explicit interfaces and domain events. Enforce boundaries with architecture tests.

## Consequences
Positive: easier local development, ACID transactions for initial workflows, faster domain feedback, clear extraction path.
Negative: shared runtime/deployment lifecycle, module boundaries can erode without enforcement, no independent scaling initially.

## Revisit when
A module demonstrates independent scaling needs, separate ownership, distinct availability requirements, or a release cadence that justifies extraction.
