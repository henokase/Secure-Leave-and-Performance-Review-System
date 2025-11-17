# Admin Panel Implementation Plan

## 1. Goals and Scope

The Admin Panel is the central console for users with the `ADMIN` role to:

- **Manage users**: CRUD users, manage roles and clearances, view details and activity context.
- **Manage access and resources**: Oversee roles/permissions, see aggregate stats for leaves and reviews.
- **Manage logs**: View/search/filter logs, inspect details, and download raw log data.
- **Manage backups**: Trigger manual backups, view backup history/metadata, delete backups, and (carefully) initiate restore flows.
- **Monitor system health**: View health, performance metrics, and business statistics.

Assumption: Backend support already exists for the main operations (as in `AdminController`, `BackupService`, `LogService`, `MonitoringService`), but some enhancements are recommended for production‑grade UX.

---

## 2. Backend Capabilities (Current State)

### 2.1 Admin Routes (server/src/routes/admin.routes.ts)

All admin routes are protected by:

- `authenticate` middleware.
- `requireRole('ADMIN')` (RBAC).

Available endpoints:

- **User management**
  - `GET /api/admin/users` – list users (pagination, search, role filter via query params).
  - `GET /api/admin/users/:id` – user details.
  - `POST /api/admin/users` – create user.
  - `PUT /api/admin/users/:id` – update user.
  - `DELETE /api/admin/users/:id` – delete user.
  - `PATCH /api/admin/users/:id/role` – change role.

- **Logs**
  - `GET /api/admin/logs` – get log entries with filters (page, limit, level, date range).
  - `POST /api/admin/logs/search` – keyword search across logs.
  - (Docs mention `GET /api/admin/logs/download`, not yet wired in routes.)

- **Backups**
  - `GET /api/admin/backups` – list backup records.
  - `POST /api/admin/backups` – create backup (dump + gzip + encrypt + metadata).
  - `DELETE /api/admin/backups/:id` – delete backup (file + metadata).
  - `POST /api/admin/backups/:id/restore` – restore from backup (decrypt + gunzip, DB restore commented out for safety).

- **Monitoring**
  - `GET /api/admin/monitoring/health` – process uptime, memory usage.
  - `GET /api/admin/monitoring/performance` – CPU and memory metrics, placeholders for response time and active connections.
  - `GET /api/admin/monitoring/stats` – app stats: total users, leaves, reviews, pending leaves.

### 2.2 Supporting Services

- **BackupService**
  - Creates encrypted `.enc` database backups using `pg_dump`, `gzip`, and AES‑256 encryption.
  - Stores metadata in `Backup` table via Prisma.
  - Decrypts/decompresses for restore; actual DB restore shell command is commented out.

- **LogService**
  - Reads a `combined.log` file line‑by‑line.
  - Supports paginated listing with filters (level, date range).
  - Supports keyword search.
  - Supports downloading raw log files by name.

- **MonitoringService**
  - `getSystemHealth()` – status, uptime, memory.
  - `getPerformanceMetrics()` – CPU usage, memory usage, placeholders for responseTime/activeConnections.
  - `getSystemStats()` – counts for users, leaves, reviews, pending leaves.

- **AdminController**
  - Implements orchestration of user, log, backup, and monitoring operations.
  - Logs admin actions with `logger` for audit trail.

---

## 3. High-Level Admin Panel UX Design

### 3.1 Route and Layout Structure (Frontend)

- **Route**: `/admin`
  - Wrapped with:
    - `ProtectedRoute` (ensures authentication).
    - Additional admin‑only guard: checks `user.role === 'ADMIN'` from `AuthContext` / decoded token.

- **Admin Panel Layout**
  - A dedicated `AdminLayout` component under `client/src/components/admin/`:
    - Left sidebar with navigation:
      - Users
      - Logs
      - Backups
      - Monitoring
      - System Resources (aggregated stats, quick links)
    - Top bar showing current admin user and role.
    - Main content area rendering the selected section.
  - The `AdminPage` component (route `/admin`) nests this layout and renders section components based on URL (e.g. query param or subroutes `/admin/users`, `/admin/logs`, etc.).

- **Suggested frontend route structure**

  - `/admin` → default to `Users` section.
  - `/admin/users` → User management.
  - `/admin/logs` → Log viewer.
  - `/admin/backups` → Backup manager.
  - `/admin/monitoring` → Monitoring dashboard.

(All can be implemented as internal tab navigation, with a single `AdminPage` route.)

### 3.2 Security on the Frontend

- Use `AuthContext` to expose `user` and `isAdmin` helper.
- Add an `AdminRoute` component (or extend `ProtectedRoute`) that:
  - Redirects to `/dashboard` or `/` if `user.role !== 'ADMIN'`.
- UI should hide admin navigation entirely for non‑admins.

---

## 4. User Management Module

### 4.1 Features

- View all users with pagination, search, and optional role filters.
- View individual user details.
- Create users (e.g. HR bootstrap accounts).
- Update users (role, department, clearance, status, etc.).
- Delete users.
- Change user roles (including bulk change in future).

### 4.2 Frontend Components

**Location:** `client/src/components/admin/users/`

- `AdminUsersPage` (section root)
  - Hosts search bar, filters, and `UsersTable`.
  - Holds pagination state and passes parameters to service calls.

- `UsersTable`
  - Columns: username, email, role, department, clearance, createdAt, status.
  - Row actions:
    - View details (opens `UserDetailDrawer`/modal).
    - Edit (opens `UserFormDialog`).
    - Delete (opens confirmation modal).
    - Change role quickly (inline dropdown or context menu).

- `UserFormDialog`
  - Modal for create/edit.
  - Fields: username, email, role, department, clearance, optional flags.
  - Uses `POST /api/admin/users` or `PUT /api/admin/users/:id`.

- `UserDetailDrawer` (or modal)
  - Shows full user info and summary of their leaves/reviews counts.
  - Optional: link to leave/review pages filtered by that user.

### 4.3 Frontend Service

**Location:** `client/src/services/adminUser.service.ts`

- Methods:
  - `getUsers({ page, limit, search, role })` → `GET /api/admin/users`.
  - `getUserById(id)` → `GET /api/admin/users/:id`.
  - `createUser(payload)` → `POST /api/admin/users`.
  - `updateUser(id, payload)` → `PUT /api/admin/users/:id`.
  - `deleteUser(id)` → `DELETE /api/admin/users/:id`.
  - `updateUserRole(id, role)` → `PATCH /api/admin/users/:id/role`.

### 4.4 Backend Improvement Suggestions

- **Validation & typing**
  - Ensure `UserService` validates roles against enum and returns clear errors.
- **Bulk role assignment** (from Phase 5 plan):
  - Add endpoint e.g. `POST /api/admin/users/roles/bulk` to update multiple ids at once.
  - Update `AdminController` and `routes` accordingly.

---

## 5. Log Management Module

### 5.1 Features

- Paginated view of logs (most recent first).
- Filter by:
  - Date range.
  - Level (info, warn, error).
  - Possibly userId/path (if present in log metadata).
- Keyword search across logs.
- Drill‑down view for a single log entry (full JSON, stack trace).
- Download raw log files (for offline analysis).

### 5.2 Frontend Components

**Location:** `client/src/components/admin/logs/`

- `AdminLogsPage` (section root)
  - Tabs: "Browse" and "Search".
  - Contains filters and results list.

- `LogsFilterBar`
  - date range pickers.
  - level dropdown.
  - page size selector.
  - "Apply" button.

- `LogsTable`
  - Columns: timestamp, level, message, userId (if present), route/path.
  - Clicking a row opens `LogDetailModal`.

- `LogDetailModal`
  - Shows full log entry JSON (pretty‑printed) and stack trace.
  - Option to copy JSON.

- `LogSearchForm`
  - Input for `keywords` used with `POST /api/admin/logs/search`.
  - Reuses `LogsTable` for results.

- `LogDownloadPanel`
  - Simple input or dropdown for file name (`combined.log` etc.).
  - Button to call log file download endpoint and show content or trigger a file download.

### 5.3 Frontend Service

**Location:** `client/src/services/adminLog.service.ts`

- Methods:
  - `getLogs({ page, limit, level, startDate, endDate })` → `GET /api/admin/logs`.
  - `searchLogs({ keywords, page, limit })` → `POST /api/admin/logs/search`.
  - `downloadLogFile(fileName)` → `GET /api/admin/logs/download` (once endpoint is added) or `POST` if you design it that way.

### 5.4 Backend Improvement Suggestions

- Implement `GET /api/admin/logs/download` route as described in `PHASE_5_IMPLEMENTATION.md` pointing to `LogService.downloadLogFile`.
- Optionally add `userId` and `route` fields to structured log entries where missing, to improve filtering and UX.
- For security, enforce size limits on downloaded files and maybe a whitelist of allowed file names.

---

## 6. Backup Management Module

### 6.1 Features

- Display list of backups with:
  - ID.
  - File name.
  - Size.
  - Status.
  - CreatedAt.
- Trigger manual backup.
- Delete backups.
- Initiate restore from backup (with strong confirmation).
- Display status/feedback for operations.

### 6.2 Frontend Components

**Location:** `client/src/components/admin/backups/`

- `AdminBackupsPage` (section root)
  - Shows `BackupsToolbar` and `BackupsTable`.

- `BackupsToolbar`
  - "Trigger Backup" button.
  - Summary badges (total backups, latest backup time).
  - (Later) scheduling status indicator.

- `BackupsTable`
  - Columns: backupId, fileName, size (human readable), status, createdAt.
  - Row actions:
    - Restore (opens `BackupRestoreConfirmModal`).
    - Delete (opens confirm modal).

- `BackupRestoreConfirmModal`
  - Warns that restore may overwrite data.
  - Requires typing confirmation phrase to proceed.

### 6.3 Frontend Service

**Location:** `client/src/services/adminBackup.service.ts`

- Methods:
  - `getBackups()` → `GET /api/admin/backups`.
  - `triggerBackup()` → `POST /api/admin/backups`.
  - `restoreBackup(id)` → `POST /api/admin/backups/:id/restore`.
  - `deleteBackup(id)` → `DELETE /api/admin/backups/:id`.

### 6.4 Backend Improvement Suggestions

- **Key management**: require `BACKUP_ENCRYPTION_KEY` to be set in production; log a warning if using an auto‑generated key.
- **Restore safeguards**:
  - Add server‑side confirmation mechanism (e.g. a special token or environment flag) before actually enabling the `psql` restore command.
  - For now, keep `psql` execution commented in production but document how to enable it for demo environments.
- **Status field**: extend `Backup` model to track status transitions (in progress, completed, failed) if you later support long‑running operations or scheduling.
- **Scheduling**: if implementing automated backups, add an admin view to display current schedule and last run status.

---

## 7. Monitoring & System Resources Module

### 7.1 Features

- Display current system health: uptime, memory usage, overall status.
- Show performance metrics: CPU, memory %, (future) response time and active connections.
- Show business stats: total users, leaves, reviews, pending leaves.
- Provide a single "System Overview" where admins can see the state of the application.

### 7.2 Frontend Components

**Location:** `client/src/components/admin/monitoring/`

- `AdminMonitoringPage`
  - Layout sections:
    - **Health Summary card** – from `/api/admin/monitoring/health`.
    - **Performance Metrics cards/charts** – from `/performance`.
    - **System Stats cards** – from `/stats`.

- `HealthCard`
  - Shows status, uptime, and memory snapshot.

- `PerformanceCharts`
  - Displays CPU usage and memory usage as simple charts (line/bar or gauges).

- `StatsSummary`
  - Cards for total users, leaves, reviews, pending leaves.

### 7.3 Frontend Service

**Location:** `client/src/services/adminMonitoring.service.ts`

- Methods:
  - `getHealth()` → `GET /api/admin/monitoring/health`.
  - `getPerformance()` → `GET /api/admin/monitoring/performance`.
  - `getStats()` → `GET /api/admin/monitoring/stats`.

### 7.4 Backend Improvement Suggestions

- Implement tracking of `responseTime` and `activeConnections` in the server (e.g., via middleware and connection tracking) to replace placeholder zeros.
- Optionally add rolling metrics or time‑series endpoints if you later want historical charts.

---

## 8. System Resources & Cross-Cutting Admin Views

Admins should also have a high‑level "Resources" view that ties together user/leave/review/backup context:

- A system overview page (could be the default `/admin` landing) combining:
  - Recent backups (from `getBackups()`).
  - Key stats from `getSystemStats()`.
  - Shortcut links to manage users, leaves, reviews, and backups.
- For "manage all resources" requirement:
  - Provide navigational shortcuts to:
    - User list (with counts).
    - Leave approvals view (manager/HR oriented, but admin can also access admin‑side stats).
    - Reviews overview (e.g., count of reviews per department; optional extra endpoint).

Any additional resource‑specific management (e.g., mass cancellation of leaves, forced review edits) should be carefully gated and probably implemented as separate admin APIs if needed.

---

## 9. Frontend Integration Details

### 9.1 Admin Navigation Integration

- Update `Layout.tsx` (navbar) to show an "Admin" link when `user.role === 'ADMIN'`:
  - Link to `/admin`.
- Optionally add admin shortcuts in `Dashboard.tsx` for admins.

### 9.2 State Management & Auth

- Ensure `AuthContext` exposes current user and `isAdmin` helper.
- Implement `AdminRoute` wrapper or extend `ProtectedRoute` to check role and guard the `/admin` area.
- Ensure `apiService` includes JWT access token (already handled in `auth.service.ts`) and handles 401 with refresh.

### 9.3 Error Handling & UX

- Standardize error surface:
  - Show toast/alert for failed admin operations (e.g., backup failed, restore failed, user delete failed).
  - Show inline validation errors in forms (e.g., user creation).
- Show loading spinners in each admin section while fetching data.
- For dangerous actions (delete user, delete backup, restore backup), always require a confirmation dialog.

---

## 10. Backend Enhancements Summary

While the backend already supports the core admin features, the following improvements are recommended to fully align with the admin panel UX:

1. **Logs**
   - Add `GET /api/admin/logs/download` route to download raw log files.
   - Enrich log entries (when possible) with `userId`, route/path, and correlation IDs.

2. **Backups**
   - Enforce presence of `BACKUP_ENCRYPTION_KEY` in production; log warnings when auto‑generating.
   - Optionally store backup `status` beyond just `completed` (e.g., `in_progress`, `failed`).
   - Design a safe enablement path for actual DB restore (controlled by environment flag and extra confirmation).

3. **Monitoring**
   - Implement real `responseTime` and `activeConnections` metrics in `MonitoringService`.
   - Consider adding endpoints for historical metrics if you want richer charts.

4. **User Management**
   - Optionally add bulk role assignment endpoint and extra audit logging for role changes.

---

## 11. Implementation Roadmap (Frontend)

**Step 1 – Routing and Guards**
- Add `/admin` route in `App.tsx`, wrapped with `ProtectedRoute` and admin‑only guard.
- Update navbar (`Layout.tsx`) to show Admin link for admins.

**Step 2 – Admin Layout and Shell**
- Create `AdminLayout` and `AdminPage` with sidebar navigation and section switching.

**Step 3 – User Management UI**
- Implement `AdminUsersPage`, `UsersTable`, `UserFormDialog`, `UserDetailDrawer`.
- Implement `adminUser.service.ts` and wire API calls.

**Step 4 – Logs UI**
- Implement `AdminLogsPage`, `LogsFilterBar`, `LogsTable`, `LogDetailModal`, `LogSearchForm`, `LogDownloadPanel`.
- Implement `adminLog.service.ts`.

**Step 5 – Backups UI**
- Implement `AdminBackupsPage`, `BackupsToolbar`, `BackupsTable`, `BackupRestoreConfirmModal`.
- Implement `adminBackup.service.ts`.

**Step 6 – Monitoring UI**
- Implement `AdminMonitoringPage`, `HealthCard`, `PerformanceCharts`, `StatsSummary`.
- Implement `adminMonitoring.service.ts`.

**Step 7 – Polish and Testing**
- Add consistent loading and error states.
- Add Jest/RTL tests for key admin components and flows.
- Verify all admin actions are properly logged on backend.

This plan provides a complete blueprint for building a powerful, secure admin panel that fully leverages the existing backend capabilities while leaving room for future enhancements (scheduling, richer monitoring, bulk actions, etc.).
