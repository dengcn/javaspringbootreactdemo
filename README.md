# Java Spring Boot + React CRUD Demo

A minimal full-stack demo showing **add / edit / delete / toggle** operations on tasks from a React UI backed by a Spring Boot REST API.

- **Backend:** Spring Boot 3.3.5 (Java 21), in-memory storage (`ConcurrentHashMap`), runs on **http://localhost:18081** (ports 8080/8081 are taken on this machine)
- **Frontend:** React 19 + Vite, runs on **http://localhost:5173**

## Project layout

```
backend/    Spring Boot app (com.example.taskapi)
frontend/   Vite + React app
set-env.ps1 Sets JAVA_HOME / Maven on PATH (dot-source in every new shell)
```

## Running the backend

```powershell
. .\set-env.ps1                       # Java 21 + Maven 3.9.9

# Option A: run the pre-built fat jar
java -jar backend\target\task-api-0.0.1-SNAPSHOT.jar

# Option B: build & run
mvn -q -DskipTests -f backend\pom.xml package
java -jar backend\target\task-api-0.0.1-SNAPSHOT.jar
```

API base: `http://localhost:18081/api/tasks` — seeds 2 demo tasks on startup.

## Running the frontend

```powershell
cd frontend
npm install        # first time only
npm run dev        # http://localhost:5173
```

## API endpoints

| Method | Path                | Purpose                    |
|--------|---------------------|----------------------------|
| GET    | `/api/tasks`        | List all tasks             |
| POST   | `/api/tasks`        | Create (`title` required)  |
| PUT    | `/api/tasks/{id}`   | Update title/description/done |
| DELETE | `/api/tasks/{id}`   | Delete one                 |
| DELETE | `/api/tasks`        | Delete all                 |

Validation errors return `400` with `{ error, fieldErrors: { field: message } }`.

## Notes

- Storage is in-memory; data resets on restart. `TaskRepository` is isolated so it can be swapped for JPA/JDBC.
- CORS allows the Vite dev servers (`http://localhost:5173`, `http://localhost:3000`) — see `backend/src/main/java/com/example/taskapi/config/CorsConfig.java`.
- Ports 8080/8081 are occupied by local `llama-server` instances on this machine — see `LLAMA_SETUP.md` for the LLM setup, and `TERMINAL_LOG.md` for the full build/run log.
