# TeamFlow Demo Script

## 1. Opening

Start by explaining that TeamFlow is a modular-monolith MERN platform built for dependency-heavy team workflows.

## 2. Architecture

Point out the modular backend structure, MongoDB data model, internal event-driven notifications, and why the app is intentionally not split into microservices for this assignment.

## 3. Data model

Show the ERD and explain:

- Tasks can belong to multiple projects.
- Dependencies are self-referencing to allow graph traversal and cycle detection.
- Incidents and notifications are linked to task activity.

## 4. Live demo flow

1. Refresh the dashboard to show live summary data.
2. Open a task from the recent task list.
3. Change its status and explain that the backend enforces valid transitions.
4. Add a dependency and explain that circular references are rejected.
5. Create a task or project from the quick-create panel.

## 5. Product value

Emphasize that the app demonstrates real workflow thinking: state transitions, escalation awareness, event-driven alerts, and cross-project tracking.

## 6. Closing

Conclude by noting that the implementation is ready for a future split into services if the system grows.
