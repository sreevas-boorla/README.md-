# Scalability & Deployment Notes

This document outlines how the Task Manager API is designed for scalability and production readiness.

---

## 1. Modular Architecture

The backend follows a **layered architecture** pattern:

```
Routes → Controllers → Services → Database (Prisma)
```

- **Routes**: Define HTTP endpoints and attach validators/middleware
- **Controllers**: Handle request/response logic
- **Services**: Contain business logic (testable in isolation)
- **Middlewares**: Cross-cutting concerns (auth, error handling, rate limiting)

This separation allows teams to work on features independently and add new modules (e.g., projects, comments, notifications) without modifying existing code.

---

## 2. API Versioning

All endpoints are under `/api/v1/`. When breaking changes are needed:
- Create `/api/v2/` routes alongside v1
- Deprecate v1 with appropriate headers
- Clients migrate at their own pace

---

## 3. Database Scalability

### Current: SQLite (Development)
For production, migrate to **PostgreSQL** by:
1. Changing `provider` in `prisma/schema.prisma` from `sqlite` to `postgresql`
2. Updating `DATABASE_URL` in `.env`
3. Running `npx prisma migrate dev`

### Scaling Strategies
- **Read Replicas**: Route read queries to replicas, writes to primary
- **Connection Pooling**: Use PgBouncer or Prisma Accelerate
- **Indexing**: Add indexes on frequently queried fields (`userId`, `status`, `createdAt`)

---

## 4. Caching (Redis)

Add Redis for:
- **Session/Token Blacklisting**: Store revoked JWTs for logout
- **Query Caching**: Cache task listings (invalidate on mutation)
- **Rate Limiting**: Use Redis-backed rate limiter for distributed deployments

```js
// Example: Redis-backed rate limiter
const RedisStore = require('rate-limit-redis');
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  store: new RedisStore({ client: redisClient }),
  windowMs: 15 * 60 * 1000,
  max: 100,
});
```

---

## 5. Horizontal Scaling

### Stateless API Design
- JWT tokens are stateless — no server-side session storage
- Any instance can handle any request
- Ready for load-balanced deployments

### Load Balancing
```
                 ┌─── API Instance 1
Client → LB ────┼─── API Instance 2
                 └─── API Instance 3
```

Use **Nginx**, **AWS ALB**, or **Kubernetes Ingress** as load balancer.

---

## 6. Containerization (Docker)

### Dockerfile (Backend)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npx prisma generate
EXPOSE 5000
CMD ["node", "src/server.js"]
```

### docker-compose.yml
```yaml
version: '3.8'
services:
  api:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/taskmanager
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - db
      - redis

  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: taskmanager
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
    volumes:
      - pgdata:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine

volumes:
  pgdata:
```

---

## 7. Microservices Evolution

As the app grows, decompose into services:

| Service           | Responsibility              |
|-------------------|-----------------------------|
| Auth Service      | Registration, login, tokens |
| Task Service      | Task CRUD, filtering        |
| Notification Svc  | Email, push notifications   |
| API Gateway       | Routing, rate limiting      |

Communication via REST or message queues (RabbitMQ, Kafka).

---

## 8. Monitoring & Logging

- **Structured Logging**: Use Winston or Pino for JSON logs
- **APM**: Integrate New Relic, Datadog, or OpenTelemetry
- **Health Checks**: `/api/health` endpoint for orchestrator probes
- **Error Tracking**: Sentry for production error monitoring

---

## 9. CI/CD Pipeline

```
Push → Lint → Test → Build → Deploy
```

- **GitHub Actions** for CI/CD
- **Docker Hub / ECR** for container registry
- **AWS ECS / Kubernetes** for orchestration

---

## Summary

| Concern          | Solution                          |
|------------------|-----------------------------------|
| Architecture     | Layered MVC + Service pattern     |
| Database         | Prisma ORM, PostgreSQL-ready      |
| Caching          | Redis (optional)                  |
| Auth             | Stateless JWT                     |
| Scaling          | Horizontal + Load Balancer        |
| Containerization | Docker + docker-compose           |
| Monitoring       | Structured logs + APM             |
| CI/CD            | GitHub Actions + Docker           |
