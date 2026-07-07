# Architecture

## Style

TeamFlow uses a modular monolith: one Node.js runtime, one MongoDB database, and clear domain folders for users, projects, tasks, incidents, and notifications.

## Why This Approach

- Microservices would add unnecessary deployment and tracing overhead for the assignment scope.
- A modular monolith keeps domain logic isolated without splitting the system into networked services.
- The codebase can still be split later because each domain has its own controllers, routes, models, and services.

## Data Strategy

MongoDB is used with Mongoose because the assignment benefits from flexible document modeling while still keeping explicit references for task dependencies and cross-project links.

## Communication Strategy

- REST is used for create/read/update/delete operations.
- An internal `EventEmitter` broadcasts task and incident changes.
- Notification creation is handled asynchronously so HTTP requests do not block on fan-out logic.

## Workflow Strategy

- Tasks move through a strict state machine.
- Dependency rules prevent blocked tasks from entering progress too early.
- Cycle detection prevents circular dependencies before writes are accepted.
- Review escalation is handled as a service rule when a reviewer remains unavailable for 48 hours.
