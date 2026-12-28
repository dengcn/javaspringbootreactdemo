# Terminal Log — Java Spring Boot + React CRUD Demo

> Organized record of commands executed during this session, grouped by phase.
> Dates: session of Dec 2026 · Working dir: `C:\cs\repo\javaspringbootreactdemo`
> Note: outputs are summarized to key lines where raw scrollback was very large.

---

## Phase 1 — Environment Setup

| # | Command | Purpose | Result |
|---|---------|---------|--------|
| 1 | `winget search Apache.Maven` | Look for a Maven installer | ❌ No plain `Apache.Maven` package found |
| 2 | Downloaded Maven 3.9.9 zip, extracted to `C:\cs\tools\apache-maven-3.9.9` | Install Maven manually | ✅ Installed |
| 3 | Created `set-env.ps1` | Sets `JAVA_HOME` (Temurin 21.0.13.1) + Maven 3.9.9 on `PATH` | ✅ Must be dot-sourced (`. .\set-env.ps1`) in every new shell |
| 4 | `. .\set-env.ps1; java -version; mvn -version` | Verify toolchain | ✅ Java 21.0.13.1, Maven 3.9.9 |
| 5 | `node -v; npm -v` | Check Node toolchain | ✅ Node v26.15.1, npm 11.21.3 |

**Known quirks discovered:**
- `java -version` writes to stderr → PowerShell renders it as `NativeCommandError` with exit code 1 **even on success** (noise, not failure).
- `java`/`mvn` are NOT on PATH by default; `set-env.ps1` must be dot-sourced first.

---

## Phase 2 — Port Investigation

| # | Command | Purpose | Result |
|---|---------|---------|--------|
| 6 | `Get-NetTCPConnection -LocalPort 8080,8081,8107 -State Listen` | Check for port conflicts | ⚠️ **8080** = llama-server (PID 19364), **8081** and **8107** also in use |

**Decision:** backend port set to **18081** in `backend/src/main/resources/application.properties`.

---

## Phase 3 — Backend Build & Run

| # | Command | Purpose | Result |
|---|---------|---------|--------|
| 7 | `mvn -q -DskipTests package` (in `backend/`) | Build Spring Boot fat jar | ✅ `backend/target/task-api-0.0.1-SNAPSHOT.jar` (~20.61 MB) |
| 8 | `java -jar target\task-api-0.0.1-SNAPSHOT.jar` (background) | Start backend | ✅ Listening on `http://localhost:18081`, seeded 2 demo tasks |

**Backend source created** (package root `com.example.taskapi`, artifact `task-api`):
```
controller/TaskController.java      GET/POST/PUT/DELETE /api/tasks (+ DELETE all)
model/Task.java                     id, title (@NotBlank, ≤120), description (≤500), done
repository/TaskRepository.java      in-memory ConcurrentHashMap + AtomicLong IDs
config/CorsConfig.java              allows http://localhost:5173 and :3000 on /api/**
config/DataSeeder.java              seeds 2 demo tasks on startup
config/GlobalExceptionHandler.java  validation errors → 400 { error, fieldErrors }
resources/application.properties    server.port=18081
```

---

## Phase 4 — Backend API Verification (curl)

> **Quirk:** PowerShell mangles inline JSON for `curl.exe` → used `--data-binary "@file.json"` with body files.

| # | Call | Purpose | Result |
|---|------|---------|--------|
| 9 | `POST /api/tasks` (create) | Verify create | ✅ 201, returned new task with generated id |
| 10 | `PUT /api/tasks/{id}` (update) | Verify update | ✅ 200, title/description/done changed |
| 11 | `DELETE /api/tasks/{id}` | Verify delete | ✅ 204 No Content |
| 12 | `GET /api/tasks` | Verify list back to seed state | ✅ 2 seeded tasks |
| 13 | `GET /api/tasks` with `Origin: http://localhost:5173` | Verify CORS preflight/response headers | ✅ 200, `Access-Control-Allow-Origin` present |

---

## Phase 5 — Frontend Scaffold & Verification

| # | Command | Purpose | Result |
|---|---------|---------|--------|
| 14 | `npm create vite@latest frontend -- --template react` | Scaffold React app | ✅ Vite + React template created |
| 15 | Removed default `App.css`, `assets/` | Clean template boilerplate | ✅ |
| 16 | `npm run dev` (background) | Start Vite dev server | ✅ `http://localhost:5173` |
| 17 | `Invoke-WebRequest http://localhost:5173` | Verify dev server responds | ✅ HTTP 200 |

**Frontend source created:**
```
src/api.js                       fetch client, API_BASE = http://localhost:18081/api/tasks
src/App.jsx                      CRUD state + handlers
src/components/TaskForm.jsx      add/edit form with inline validation errors
src/components/TaskList.jsx      list with toggle / edit / delete
src/index.css                    dark-mode aware styling
```

---

## Phase 6 — Final Verification (post session-resume)

| # | Command / Call | Purpose | Result |
|---|---------------|---------|--------|
| 18 | `Invoke-WebRequest http://localhost:18081/api/tasks` | Health check backend | ✅ **200** |
| 19 | `Invoke-WebRequest http://localhost:5173` | Health check frontend | ✅ **200** |
| 20 | `POST /api/tasks` — body `{"title":"UI check task","description":"final round-trip","done":false}` | Verify create | ✅ `created id=4` |
| 21 | `PUT /api/tasks/4` — body `{"title":"UI check task (edited)","description":"","done":true}` | Verify update | ✅ `updated: UI check task (edited) done=True` |
| 22 | `DELETE /api/tasks/4` | Verify delete | ✅ `deleted: 204` |
| 23 | `GET /api/tasks` | Verify cleanup | ✅ `list count after cleanup: 2` (seed data intact) |

---

## Final State

| Component | Status | Location |
|-----------|--------|----------|
| Backend jar | 🟢 running (background) | `backend/target/task-api-0.0.1-SNAPSHOT.jar` @ `http://localhost:18081` |
| Vite dev server | 🟢 running (background) | `frontend/` @ `http://localhost:5173` |
| README | ✅ written | `README.md` |

## Restart Instructions

```powershell
# Backend (new shell)
cd C:\cs\repo\javaspringbootreactdemo
. .\set-env.ps1
java -jar backend\target\task-api-0.0.1-SNAPSHOT.jar

# Frontend (new shell)
cd C:\cs\repo\javaspringbootreactdemo\frontend
npm run dev
```

Then open **http://localhost:5173** in a browser.
