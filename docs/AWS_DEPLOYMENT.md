# AWS deployment preparation

The repository is now containerized for local development and production image builds. No AWS resources are created or deployed by this setup.

## Suggested AWS layout

- Amazon ECR stores the three images: `frontend`, `user-service`, and `vehicle-service`.
- ECS on Fargate runs the frontend and both NestJS services. Only the frontend should be internet-facing; the user API and vehicle worker should stay private. The vehicle service needs no load balancer because it consumes RabbitMQ messages.
- Amazon RDS for PostgreSQL hosts two databases (`vehicle-service-platform` and `vehicle-service`) in one PostgreSQL instance. Set the service-specific URLs from Secrets Manager or Parameter Store.
- Amazon ElastiCache for Redis backs user sessions.
- Amazon MQ for RabbitMQ provides the queues used by the user and vehicle services.
- An Application Load Balancer can route public traffic to the frontend. The frontend container forwards `/api/` to the private user-service endpoint; configure that upstream for the ECS environment before deploying.
- Use CloudWatch Logs, ECS health checks, private subnets for data services, and Secrets Manager for passwords and connection URLs.

## Image builds

From the repository root:

```sh
docker build --target production -f user-service/Dockerfile -t vehicle-platform-user-service .
docker build --target production -f vehicle-service/Dockerfile -t vehicle-platform-vehicle-service .
docker build --target production -f frontend/Dockerfile -t vehicle-platform-frontend .
```

The backend production containers run `prisma db push` against their service-specific databases before starting. Prisma migration files and npm lockfiles are intentionally kept local and are not required by this deployment flow. `db push` synchronizes the database schema directly; use a reviewed, versioned migration workflow instead if production needs a persistent migration history or controlled data migrations. The two API services use separate databases to match their existing configuration.

## Regenerate local Prisma artifacts

Prisma schema files are the source of truth. Regenerate a client after changing a schema by running the service command:

```sh
cd user-service
npm install
npm run generate
```

```sh
cd vehicle-service
npm install
npm run generate
```

To create and apply a local migration for development, run `npx prisma migrate dev --name <change-name>` from the relevant service directory. Migration files are ignored by Git, so production deployments use `prisma db push` to synchronize from the checked-in schema instead. To recreate npm's ignored lockfile locally, run `npm install` in the root or service directory.

## Before creating AWS infrastructure

1. Choose an AWS region, account, domain, and expected traffic profile.
2. Create ECR repositories and push the versioned images.
3. Provision networking, ECS services, RDS, ElastiCache, Amazon MQ, load balancing, logs, and secrets with AWS CDK or Terraform.
4. Set `APP_URL` to the public API URL used in email verification links. Set `CORS_ORIGINS` and `TRUSTED_ORIGINS` to the exact frontend origin(s), comma-separated if needed.
5. Confirm cookie/session behavior over HTTPS and configure the frontend `/api` upstream to resolve the ECS user service.
6. Deploy the user-service and vehicle-service tasks with their respective database URLs, Redis URL, RabbitMQ URL, and matching queue names.

For a new user database, provide `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` as Secrets Manager values for the first deployment. The post-migration bootstrap creates an admin only when the database has no users. Remove those task secrets after the account is created; the bootstrap is idempotent and does not reset an existing password.

The repository does not yet include AWS infrastructure as code, CI/CD, domain/TLS configuration, or environment-specific frontend upstream configuration. Those depend on the target AWS account, region, network, and domain; they must be selected before an AWS deployment can be executed.
