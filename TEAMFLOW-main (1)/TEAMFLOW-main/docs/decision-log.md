# Decision Log

## 1. Deployment Model

Decision: Use a modular monolith instead of microservices.

Alternatives Considered: Microservices architecture using Docker Compose, Docker Swarm, or Kubernetes.

Tradeoffs: Microservices offer independent scaling and service-level isolation, but they add network latency, distributed tracing, and much higher operational overhead.

Rationale: For TeamFlow, a modular monolith keeps the delivery simpler, preserves data consistency, and still allows clean domain separation for a future split.

## 2. Database Strategy

Decision: Use MongoDB with Mongoose references.

Alternatives Considered: PostgreSQL with foreign keys and join tables.

Tradeoffs: PostgreSQL is stronger for relational integrity, while MongoDB is more flexible for document-oriented development and faster iteration.

Rationale: TeamFlow needs multiple project membership and self-referencing dependencies, which are modeled cleanly with explicit reference arrays and validation logic in the service layer.

## 3. Communication Strategy

Decision: Use synchronous REST for CRUD and asynchronous internal events for notifications.

Alternatives Considered: Fully synchronous request chaining or external message brokers.

Tradeoffs: Full synchrony is simpler but ties user-facing latency to notification fan-out. External brokers improve durability but add infrastructure complexity.

Rationale: Node's internal event bus is sufficient for an assignment-scale platform and keeps notification handling non-blocking.

## 4. Workflow Enforcement

Decision: Enforce strict task state transitions and dependency validation in the service layer.

Alternatives Considered: Loose client-side validation only.

Tradeoffs: Client-side checks are easier to bypass and can produce inconsistent states.

Rationale: Server-side validation guarantees that blocked tasks, circular dependencies, and invalid transitions are rejected consistently.
