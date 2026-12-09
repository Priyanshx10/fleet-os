# Backend

Java 21+ / Spring Boot modular monolith.

Planned package structure:

```text
com.fleetos
├── FleetOsApplication.java
├── shared/{config,events,error}
├── identity/
├── vehicle/
├── telemetry/
├── mission/
├── dispatch/
├── depot/
├── charging/
├── maintenance/
├── alert/
└── analytics/
```

Each domain should follow:
```text
domain/
├── api/             # REST controllers and DTOs
├── application/     # use cases and orchestration
├── domain/          # entities, value objects, policies, events
└── infrastructure/  # JPA repositories and adapters
```

Controllers contain no business logic. Do not expose JPA entities as API response objects.
