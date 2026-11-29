FROM node:22-alpine AS base
WORKDIR /app
ARG DATABASE_URL=postgresql://postgres:postgres@localhost:5432/app
ENV DATABASE_URL=${DATABASE_URL}
COPY vehicle-service/package*.json ./
RUN npm install
COPY vehicle-service/ ./
COPY tsconfig.base.json /tsconfig.base.json
RUN npx prisma generate

FROM base AS development
CMD ["npm", "run", "start:dev"]

FROM base AS build
RUN npm run build

FROM node:22-alpine AS production
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/package.json ./package.json
COPY --from=build --chown=node:node /app/prisma ./prisma
COPY --from=build --chown=node:node /app/prisma7.config.ts ./prisma7.config.ts
USER node
CMD ["sh", "-c", "npx prisma db push && node dist/main.js"]
