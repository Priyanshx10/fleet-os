# FleetOS Domain Model

## Core aggregates

### Vehicle
Fields: id, vehicle_number, VIN, manufacturer, model, model_year, vehicle_type, status, battery_percentage, depot_id, last_telemetry_at, version.
Invariants: vehicle number/VIN unique when present; retired vehicles cannot be dispatched; state changes validated; stale telemetry affects eligibility.

### Mission
Fields: id, mission_number, mission_type, status, priority, pickup/destination coordinates, required battery, timestamps, optional active vehicle assignment.
Invariants: completed missions cannot be reassigned; transitions validated; at most one active vehicle assignment.

### VehicleAssignment
Separate auditable reservation/assignment history. Enforce at most one active assignment per vehicle with a partial unique index or equivalent transactional constraint.

### TelemetryEvent
Immutable observation with event_id, vehicle_id, observed_at, received_at, coordinates, speed, battery, odometer, temperature, source, schema version. Validate ranges, units, timestamp tolerance, and event identity.

### MaintenanceWorkOrder
Inspection, repair, or scheduled service. Active safety-related work can put vehicle on maintenance hold.

### ChargingSession
Charging start/end, energy delivered, charger/depot, session status.

### VehicleAlert
Rule-triggered condition such as low battery, fault code, stale telemetry. Alert lifecycle is separate from source telemetry.

## Vehicle transitions

| From | To | Trigger |
|---|---|---|
| AVAILABLE | RESERVED | Dispatch reservation |
| RESERVED | ASSIGNED | Assignment committed |
| RESERVED | AVAILABLE | Reservation released/timed out |
| ASSIGNED | ON_MISSION | Mission starts |
| ON_MISSION | AVAILABLE | Mission complete and readiness checks pass |
| AVAILABLE | CHARGING | Charging begins |
| CHARGING | AVAILABLE | Charging ends and readiness passes |
| AVAILABLE | MAINTENANCE | Work order opened |
| MAINTENANCE | AVAILABLE | Inspection releases vehicle |
| Non-retired state | OFFLINE | Connectivity policy detects stale telemetry |
| OFFLINE | AVAILABLE | Reconnected and readiness passes |
| Eligible state | RETIRED | Authorized retirement |

Mission transitions: PENDING -> ASSIGNING -> ASSIGNED -> IN_PROGRESS -> COMPLETED. Alternative terminal paths: PENDING -> CANCELLED; ASSIGNED -> CANCELLED with reservation release; IN_PROGRESS -> FAILED.

A completed mission does not automatically make a vehicle available if battery or fault checks fail.

## Domain events
VehicleRegistered, VehicleStatusChanged, TelemetryReceived, VehicleWentOffline, VehicleCameOnline, MissionCreated, MissionAssigned, MissionStarted, MissionCompleted, MissionCancelled, ChargingSessionStarted, ChargingSessionCompleted, MaintenanceWorkOrderOpened, MaintenanceWorkOrderClosed, VehicleAlertRaised, VehicleAlertAcknowledged.

## Event envelope

```json
{
  "eventId": "uuid",
  "eventType": "MissionAssigned",
  "schemaVersion": 1,
  "occurredAt": "2026-01-01T12:00:00Z",
  "aggregateType": "Mission",
  "aggregateId": "uuid",
  "correlationId": "uuid",
  "payload": {}
}
```
