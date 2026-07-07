# TeamFlow Presentation Outline

## 0:00-0:30 Opening

TeamFlow is a modular-monolith MERN app for managing work across tasks, incidents, and multiple projects. The goal was to build something that looks polished, but more importantly, demonstrates real engineering decisions around workflow integrity and data relationships.

## 0:30-1:15 Problem and design goals

Explain the core challenge:

- tasks can belong to multiple projects
- tasks can block other tasks
- status changes must follow strict rules
- incidents and notifications should be connected to operational work

State that the app was designed to be clean enough for a real team workflow, but small enough to deliver well for an internship assignment.

## 1:15-2:00 Architecture

Walk through the architecture:

- modular monolith instead of microservices
- Express and Node for the API
- MongoDB and Mongoose for explicit relationships
- synchronous REST for CRUD
- asynchronous internal events for notifications

Mention the tradeoff: microservices add operational complexity that is unnecessary at this stage.

## 2:00-2:45 Live demo

Show the dashboard and narrate as you go:

- live summary cards
- recent projects and tasks
- select a task and use the task control panel
- update status to show backend enforcement
- add a dependency to show graph-aware validation
- create a task or project from the quick-create panel

Emphasize that invalid transitions and circular dependencies are rejected on the server.

## 2:45-3:30 Data model and business rules

Call out the key modeling choices:

- self-referencing task dependencies
- cross-project task links
- incident linkage to tasks
- event-driven notifications
- strict workflow transitions

If needed, point to the ERD and explain that the structure was chosen to support future growth without restructuring the whole app.

## 3:30-4:15 Results and polish

Mention the final product outcomes:

- clean live dashboard
- branded UI with sidebar, toasts, and loading states
- seeded demo data
- documentation for architecture, decisions, ERD, and setup

This is where you can say the app is ready to submit and easy to extend.

## 4:15-5:00 Closing

Close with a concise summary:

- TeamFlow shows product thinking and system design
- the implementation balances simplicity with correct workflow enforcement
- the structure could scale into more services later if needed

Finish by inviting questions about the architecture, data model, or frontend workflow.
