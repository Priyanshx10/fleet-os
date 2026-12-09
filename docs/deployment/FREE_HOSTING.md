# Free public demo deployment

This setup keeps the FleetOS demo on free plans. It is suitable for a portfolio/demo workload, not production.

## Hosting layout

- Frontend: Vercel (Vite static site)
- API: Render (Docker web service using `backend/fleet-platform/Dockerfile`)
- PostgreSQL: Neon Free

Free-tier caveats change over time. Render free web services sleep after inactivity and can restart; Neon Free has monthly compute, storage, and egress quotas. Review provider limits before deploying.

## 1. Create the database on Neon

1. Create a Neon account and a PostgreSQL project.
2. Copy the connection details from the Neon dashboard.
3. Use the pooled connection string where available and ensure it includes `sslmode=require`.
4. Keep the host/database, username, and password private. Do not commit them to GitHub.

## 2. Deploy the API on Render

1. Sign in to Render and connect GitHub.
2. Choose **New > Blueprint** and select `Priyanshx10/fleet-os`.
3. Render reads the root `render.yaml` and creates `fleetos-api`.
4. Set the prompted environment variables:
   - `SPRING_DATASOURCE_URL`: JDBC URL, e.g. `jdbc:postgresql://YOUR-NEON-HOST/YOUR-DB?sslmode=require`
   - `SPRING_DATASOURCE_USERNAME`: Neon role/user
   - `SPRING_DATASOURCE_PASSWORD`: Neon password
   - `FLEETOS_ADMIN_PASSWORD`: a new strong demo password (do not use the local default)
   - `FLEETOS_CORS_ALLOWED_ORIGINS`: temporarily `http://localhost:3000`; update this after Vercel deploys to the exact Vercel origin.
5. Deploy and wait for the health check to pass.
6. Copy the service URL, e.g. `https://fleetos-api.onrender.com`.
7. Verify `https://YOUR-API.onrender.com/actuator/health` returns an UP status.

## 3. Deploy the frontend on Vercel

1. Sign in to Vercel and import the same GitHub repository.
2. Set **Root Directory** to `frontend/fleet-dashboard`.
3. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Add the environment variable:
   - `VITE_API_BASE_URL` = your Render API origin, e.g. `https://fleetos-api.onrender.com` (no trailing slash and no `/api/v1` suffix).
5. Deploy and copy the Vercel production URL.

## 4. Allow the deployed frontend in the API

In Render > fleetos-api > Environment, set:

`FLEETOS_CORS_ALLOWED_ORIGINS=https://YOUR-PROJECT.vercel.app`

Use the exact production origin (scheme + hostname only), save, and redeploy/restart the service. If you add a custom domain later, include that exact origin too.

## 5. Smoke test

1. Open the Vercel URL.
2. Sign in with username `admin` and the value configured for `FLEETOS_ADMIN_PASSWORD`.
3. Register a vehicle and confirm it appears after refreshing.
4. Create a mission and test dispatch.
5. Check the API health endpoint.

## Cost and safety notes

- Select only **Free** plans. Do not enable paid add-ons, paid instances, or paid databases.
- Render's free web services spin down after inactivity, so the first API request can be slow. Free instances are not suitable for production.
- Neon Free has finite compute/storage/egress quotas. Monitor usage in the Neon console.
- Never put database credentials or the admin password in frontend environment variables or source code.
- The dashboard uses HTTP Basic authentication for this demo. Do not use it as a production authentication design.
- The simulator is not deployed as an always-on worker; run it locally against the public API only if needed, and protect the endpoint with your configured credentials.
