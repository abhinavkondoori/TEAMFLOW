# TeamFlow PDF Bundle

This file is designed to be exported into a single PDF for submission.

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
  USER ||--o{ PROJECT : owns
  USER ||--o{ TASK : assigned_to
  USER ||--o{ INCIDENT : reports
  USER ||--o{ NOTIFICATION : receives

  PROJECT ||--o{ PROJECT_TASK : includes
  TASK ||--o{ PROJECT_TASK : belongs_to

  TASK ||--o{ TASK_DEPENDENCY : blocks
  TASK ||--o{ TASK_DEPENDENCY : is_blocked_by

  TASK ||--o| INCIDENT : linked_to

  USER {
    string id
    string name
    string role
    string email
  }

  PROJECT {
    string id
    string name
    string status
    string ownerId
  }

  TASK {
    string id
    string title
    string description
    string status
    string assigneeId
    string[] projectIds
    string[] dependencyIds
  }

  INCIDENT {
    string id
    string severity
    string status
    string linkedTaskId
  }

  NOTIFICATION {
    string id
    string userId
    string message
    boolean readStatus
    string triggerEvent
  }

  PROJECT_TASK {
    string projectId
    string taskId
  }

  TASK_DEPENDENCY {
    string taskId
    string dependsOnTaskId
  }
```

## 2. Architecture Summary

TeamFlow uses a modular monolith built with MongoDB, Express, React, and Node.js.

### Why this architecture

- Microservices would add operational overhead that is not justified for an internship-scale project.
- A modular monolith keeps each domain separated in code while remaining simple to deploy.
- REST handles CRUD operations, and internal events handle notifications asynchronously.

### Workflow guarantees

- Tasks follow strict state transitions.
- Dependency cycles are rejected.
- A task cannot enter progress until its blocking tasks are complete.
- Incident escalation is handled through service rules.

## 3. Design Decisions

Decision: Use a modular monolith instead of microservices.

Alternatives Considered: Microservices with Docker Swarm or Kubernetes.

Tradeoffs: Microservices offer independent scaling, but they increase DevOps complexity and distributed coordination overhead.

Rationale: The modular monolith gives the cleanest submission story and is easier to understand in a demo.

Decision: Use MongoDB with explicit references.

Alternatives Considered: PostgreSQL with join tables.

Tradeoffs: PostgreSQL is stronger for relational integrity, but MongoDB supports fast iteration and document-oriented development.

Rationale: TeamFlow still preserves relationship integrity with service-level validation and explicit referencing.

## 4. Submission Notes

This PDF should be generated from this file so the ERD and architecture live in a single submission artifact.
