# Vehicle Service Platform

## Run locally with Docker

Requirements: Docker Desktop (or Docker Engine) with Docker Compose v2.

1. Copy `.env.example` to `.env` if you want to change the development defaults.
2. Start the complete application:

   ```sh
   docker compose up --build
   ```

3. Open the frontend at <http://localhost:3000>, Adminer at <http://localhost:5050>, and RabbitMQ management at <http://localhost:15672> (development credentials: `rmuser` / `rmpassword`). The user API is at <http://localhost:4000>.

In Adminer, connect with **System:** PostgreSQL, **Server:** `postgres`, **Username:** `postgres`, and **Password:** `postgres` (or the values from your `.env`). The two databases are `vehicle-service-platform` and `vehicle-service`; choose one in the Database field or switch databases from the sidebar after signing in.

### First administrator

Set `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` in `.env` before starting the user service. Use a password 12–128 characters long. On startup, the service creates that account as an administrator only if the user database has no users; it marks the account's email as verified. This step is safe to run on every restart and does not change an existing account. Leave both settings blank after the account has been created, and keep the password in a secrets manager in AWS. For a non-empty database without an administrator, create/promote an account through a separately controlled admin operation rather than this bootstrap.

The first start creates two PostgreSQL databases, generates both Prisma clients, applies the local schema, and starts the NestJS services. PostgreSQL, Redis, and RabbitMQ data live in named Docker volumes. Stop with `docker compose down`; add `-v` only when you intentionally want to delete local database and broker data.

The frontend is served by Vite in development. The user API talks to the vehicle service over RabbitMQ. The vehicle service has no public HTTP listener.

## Production container preview

Build the production containers with:

```sh
docker compose --env-file .env.prod.example -f docker-compose.yaml -f docker-compose.prod.yaml build
```

The production compose overlay requires `USER_DATABASE_URL`, `VEHICLE_DATABASE_URL`, `REDIS_URL`, `RABBITMQ_URL`, `APP_URL`, `CORS_ORIGINS`, and `TRUSTED_ORIGINS` to be set. `.env.prod.example` contains placeholders for building and validating the Compose file; replace them with managed service endpoints and secrets before starting containers. It does not start local data services. The web container serves the built SPA and forwards `/api/*` to the user service. Do not use the development credentials in a deployed environment.

See [AWS deployment preparation](docs/AWS_DEPLOYMENT.md) for the container and AWS service plan.
