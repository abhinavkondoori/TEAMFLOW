# Entity-Relationship Diagram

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

## Modeling Notes

- Tasks use explicit arrays of `projectIds` so a task can span multiple projects.
- Dependency links are stored as task references, which allows graph traversal and cycle detection.
- Incident linkage remains optional because not every task produces an incident.
