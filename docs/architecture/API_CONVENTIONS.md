# API Conventions

- Base path: `/api/v1`
- Use plural resource names: `/vehicles`, `/missions`, `/alerts`.
- Prefer RFC 9457 Problem Details with stable application error code and correlation ID. Never return stack traces or secrets.
- Use bounded pagination and enforce a maximum page size.
- Require `Idempotency-Key` for retryable operations with side effects (mission creation, simulated commands).
- Use ETags or explicit version fields for updates; return 409 for stale versions or invalid transitions.
- Timestamps: ISO-8601 UTC. Coordinates: decimal degrees. Speed: km/h. Distance: km. Energy: kWh. Temperature: Celsius.

## Telemetry example

```json
{
  "eventId": "fdb0a8d7-8f4e-4b73-9f77-2b8f5f2a0001",
  "vehicleId": "a9f3c2c1-6d1b-4f13-a1d7-9e6a5c7b1001",
  "observedAt": "2026-12-08T20:00:00Z",
  "latitude": 37.7749,
  "longitude": -122.4194,
  "speedKph": 35.5,
  "batteryPercentage": 78.0,
  "odometerKm": 12500.0,
  "motorTemperatureC": 72.5
}
```
