# Free local demo infrastructure

The supported baseline is Docker Compose on the developer's machine. It has no required paid cloud services, subscriptions, or API keys.

Run from repository root:
```bash
cp .env.example .env
docker compose up --build
```

Open http://localhost:3000. API health: http://localhost:8080/actuator/health.

The simulator is opt-in:
```bash
docker compose --profile simulator up --build simulator
```

Stop:
```bash
docker compose down
```

Remove local demo data (destructive):
```bash
docker compose down -v
```

No public endpoint is created by this setup. Keep it bound to localhost or place it behind properly configured HTTPS, secrets, and network controls before any remote exposure.
