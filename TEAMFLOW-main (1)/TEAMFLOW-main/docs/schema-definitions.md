# Schema Definitions

The Mongoose models below act as the schema definitions for TeamFlow.

## User

- `name`: string, required
- `role`: string, required
- `email`: string, required, unique, lowercase

## Project

- `name`: string, required
- `status`: enum of `Planning`, `Active`, `On Hold`, `Completed`
- `ownerId`: reference to `User`, required

## Task

- `title`: string, required
- `description`: string, optional
- `status`: enum of `Draft`, `In Progress`, `In Review`, `Done`
- `assigneeId`: reference to `User`, optional
- `projectIds`: array of references to `Project`
- `dependencyIds`: array of references to `Task`
- `reviewBlockedAt`: date, optional
- `reviewerUnavailableUntil`: date, optional

## Incident

- `severity`: enum of `Low`, `Medium`, `High`, `Critical`
- `status`: enum of `Open`, `Investigating`, `Mitigated`, `Closed`
- `linkedTaskId`: reference to `Task`, optional
- `reportedById`: reference to `User`, optional

## Notification

- `userId`: reference to `User`, required
- `message`: string, required
- `readStatus`: boolean, default false
- `triggerEvent`: string, required

## Implementation Note

These schema definitions are enforced in the backend model layer and are backed by service-level validation for workflow transitions, dependency cycles, and escalation handling.
