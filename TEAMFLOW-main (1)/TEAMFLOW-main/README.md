# TeamFlow

TeamFlow is a modular-monolith MERN platform for coordinating tasks, incidents, projects, and notifications across multiple projects.

## Stack

- MongoDB + Mongoose for relationship modeling
- Express.js + Node.js for the API
- React.js + Vite for the UI
- Internal event bus for non-blocking notifications

## Local Setup

1. Install dependencies from the repository root:
   ```bash
   npm install
   ```
2. Copy `backend/.env.example` to `backend/.env` or set the backend environment variables in your shell.
3. Copy `frontend/.env.example` to `frontend/.env` if you want to override the API base URL.
4. Start MongoDB locally.
5. Seed the database with demo data:
   ```bash
   npm run seed --workspace backend
   ```
6. Run the backend:
   ```bash
   npm run dev:backend
   ```
7. Run the frontend in a second terminal:
   ```bash
   npm run dev:frontend
   ```

The frontend dashboard consumes `GET /api/dashboard/overview` and the create forms use the live REST API.

## Key Design Decisions

- Modular monolith instead of microservices to reduce operational overhead.
- Explicit task references for cross-project assignment and dependency tracking.
- Synchronous REST endpoints for CRUD and asynchronous internal events for notifications.
- Strict task state transitions with graph-based dependency validation.

## Documentation

- [Entity-Relationship Diagram](docs/erd.md)
- [Architecture Notes](docs/architecture.md)
- [Decision Log](docs/decision-log.md)
- [Demo Script](docs/demo-script.md)
- [Presentation Outline](docs/presentation-outline.md)
- [Schema Definitions](docs/schema-definitions.md)
- [Submission Checklist](docs/submission-checklist.md)
- [PDF Bundle Source](docs/pdf-bundle.md)
