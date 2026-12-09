# FleetOS Database Schema

PostgreSQL is the initial system of record. `schema.sql` is a starting migration, not a final production schema. Review indexes, retention, partitioning, and access policies against measured workloads.

## Tables

| Table | Purpose |
|---|---|
| depots | Fleet locations and capacity |
| vehicles | Vehicle master data and current state |
| vehicle_status_history | Auditable state transitions |
| missions | Mission request and lifecycle |
| vehicle_assignments | Assignment/reservation history |
| telemetry_events | Immutable telemetry observations |
| charging_sessions | Charging history |
| maintenance_work_orders | Inspection and repair lifecycle |
| vehicle_alerts | Operational alerts |
| app_users | Application identities |
| roles / user_roles | Role-based access |
| audit_logs | Sensitive action history |
| outbox_events | Reliable asynchronous publication |
| processed_events | Consumer idempotency |

## Design decisions
- UUID primary keys for exposed domain identifiers; unique human-readable vehicle numbers for operators.
- Use NUMERIC for money; document telemetry units. Coordinates start as double precision; consider PostGIS for spatial queries.
- Store timestamps as TIMESTAMPTZ UTC. Keep device observation time and server receipt time.
- Telemetry grows faster than transactional records. Begin with indexed timestamp queries; add partitioning/TimescaleDB only after workload evidence and define retention/downsampling.
- vehicles.version and missions.version support optimistic locking.
- Unique telemetry event IDs and processed-event keys provide deduplication.
- Partial unique index prevents multiple active assignments per vehicle.
- Modules logically own their tables; other modules use application interfaces rather than direct repository access.
