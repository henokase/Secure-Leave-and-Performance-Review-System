# **Secure Leave and Performance Review System**  
### *Professional Requirements Documentation (React + Node.js Stack)*  
**Project Title:** Secure Leave and Performance Review System  
**Version:** 1.0  
**Date:** November 14, 2025  


---

## **1. Project Overview**

The **Secure Leave and Performance Review System** is a **modern, full-stack web application** built with **React (frontend)** and **Node.js (backend)**, designed to securely manage employee leave requests and performance evaluations in compliance with **enterprise-grade security standards**.

This system implements **all five access control models** (MAC, DAC, RBAC, RuBAC, ABAC), enforces **multi-factor authentication (MFA)**, uses **JWT + session management**, provides **encrypted audit logging**, and supports **automated encrypted backups** — fully satisfying **Project Two** requirements in the **Computer System Security** course.

It simulates a **real-world HR platform** used by organizations to:
- Prevent unauthorized access to sensitive data
- Ensure traceability and accountability
- Protect user identities from bots and attacks
- Guarantee data availability via backups

---

## **2. Project Scope**

### **In-Scope**
- Responsive SPA frontend (React + Tailwind CSS)
- RESTful API backend (Node.js + Express)
- Secure user registration with **reCAPTCHA v3** and **email OTP**
- **Password + TOTP MFA** authentication
- **JWT-based token authentication** with refresh tokens
- Five access control models fully enforced
- Leave request lifecycle (submit → approve/reject)
- Performance review creation and viewing
- **Encrypted centralized logging** (AES-256)
- **Automated encrypted backups** (daily)
- Admin dashboard with user, role, log, and backup management
- Responsive design (mobile-first)

### **Out-of-Scope**
- Native mobile apps
- Real-time WebSocket notifications
- Integration with HRIS (e.g., BambooHR, SAP)
- AI-based anomaly detection
- Payment or payroll processing

---

## **3. Functional Requirements**

| ID | Requirement | Description |
|----|-------------|-----------|
| FR-01 | User Registration | Secure signup with reCAPTCHA, email OTP, password policy |
| FR-02 | Secure Login | JWT + MFA (TOTP), session management |
| FR-03 | Password Security | Argon2id hashing, lockout after 5 failed attempts |
| FR-04 | Role & Permission Management | Roles: `employee`, `manager`, `hr`, `admin` |
| FR-05 | Leave Request Workflow | Submit, edit (pending), approve/reject |
| FR-06 | Performance Review | Managers write reviews with rating + comments |
| FR-07 | Dashboard | Role-based KPI cards (pending leave, reviews due) |
| FR-08 | Audit Trail | All actions logged (user, IP, action, resource, timestamp) |
| FR-09 | Backup & Restore | Daily encrypted `.enc` backups; restore via admin |
| FR-10 | Admin Panel | Manage users, roles, view decrypted logs, trigger backup |

---

## **4. Non-Functional Requirements**

| ID | Requirement | Specification |
|----|-------------|---------------|
| NFR-01 | **Security** | All 5 access control models, MFA, encryption |
| NFR-02 | **Performance** | API response < 300ms, page load < 2s |
| NFR-03 | **Scalability** | Horizontal scaling via PM2 clustering |
| NFR-04 | **Usability** | Mobile-first, WCAG 2.1 AA compliant |
| NFR-05 | **Reliability** | 99.9% uptime in demo; backups tested |
| NFR-06 | **Maintainability** | Clean architecture, TypeScript, ESLint, Prettier |
| NFR-07 | **Portability** | Dockerized; runs on any OS with Node 18+ |

---

## **5. Security Requirements (Project Compliance)**

| Feature | Implementation |
|-------|----------------|
| **MAC** | Sensitivity labels: `public`, `internal`, `confidential` |
| **DAC** | Owner-based edit on leave/review before approval |
| **RBAC** | Role-based route guards and API middleware |
| **RuBAC** | Time-based rules (e.g., no approvals after 5 PM) |
| **ABAC** | Policy engine using `role + dept + time + IP` |
| **MFA** | TOTP via Google Authenticator (QR code) |
| **CAPTCHA** | reCAPTCHA v3 (invisible, score-based) |
| **Password Policy** | 8+ chars, letter, number, symbol |
| **Hashing** | Argon2id (memory-hard, salted) |
| **Token Auth** | JWT (HS256) + HttpOnly refresh tokens |
| **Logging** | Encrypted with AES-256-GCM, stored in `logs/secure.enc` |
| **Backups** | PGP-encrypted `.sql.gz` → `.enc` |

---

## **6. Technology Stack**

| Layer | Technology |
|------|------------|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, React Router, Axios |
| **State Management** | Zustand or Context API |
| **Backend** | Node.js 20, Express.js, TypeScript |
| **Database** | PostgreSQL (Prisma ORM) |
| **Authentication** | `argon2`, `otplib`, `jsonwebtoken`, `express-rate-limit` |
| **Security** | Helmet, CORS, CSRF tokens, reCAPTCHA v3 |
| **Logging** | Winston + custom AES encryptor |
| **Backups** | `pg_dump` + `openssl` + cron |
| **Testing** | Jest, React Testing Library, Supertest |
| **Deployment** | Docker, Docker Compose, Render / Railway |
| **CI/CD** | GitHub Actions |
| **Version Control** | Git + GitHub |

---

## **7. System Architecture**

```mermaid
graph TD
    A[Browser] -->|HTTPS| B[React SPA (Vite)]
    B -->|API Calls| C[Node.js + Express]
    C --> D[Prisma ORM]
    D --> E[PostgreSQL]
    C --> F[Winston Logger → AES-Encrypted File]
    C --> G[Cron Job → pg_dump → openssl enc]
    H[Admin] --> C
```

---

## **8. Pages & Components (React SPA)**

### **Pages (8 Total)**

| Page | Route | Access | Key Components |
|------|------|--------|----------------|
| 1. Login | `/login` | Public | `LoginForm`, `MFAInput` |
| 2. Register | `/register` | Public | `RegisterForm`, `reCAPTCHA` |
| 3. Dashboard | `/` | Auth | `DashboardCards`, `QuickActions` |
| 4. Leave Requests | `/leave` | All | `LeaveTable`, `NewLeaveButton` |
| 5. New/Edit Leave | `/leave/new`, `/leave/:id` | Owner | `LeaveForm` |
| 6. Approve Leave | `/leave/approve` | Manager/HR | `ApprovalTable`, `ActionButtons` |
| 7. My Reviews | `/reviews` | All | `ReviewList` |
| 8. Write Review | `/reviews/write/:id` | Manager/HR | `ReviewForm` |
| 9. Admin Panel | `/admin` | Admin | `UserTable`, `LogViewer`, `BackupManager` |

### **Reusable Components**

| Component | Path | Used In |
|---------|------|--------|
| `Layout` | `src/components/Layout.tsx` | All authenticated pages |
| `Navbar` | `src/components/Navbar.tsx` | All authenticated |
| `ProtectedRoute` | `src/components/ProtectedRoute.tsx` | Route guards |
| `LoadingSpinner` | `src/components/LoadingSpinner.tsx` | API calls |
| `Toast` | `react-hot-toast` | Notifications |
| `Modal` | `src/components/Modal.tsx` | Confirmations |

---

## **9. API Endpoints (RESTful)**

| Method | Endpoint | Auth | Access | Description |
|-------|----------|------|--------|-----------|
| POST | `/api/auth/register` | Public | – | Register + reCAPTCHA |
| POST | `/api/auth/login` | Public | – | Login + MFA |
| POST | `/api/auth/mfa/verify` | Session | – | Verify TOTP |
| POST | `/api/auth/refresh` | Refresh Token | – | New JWT |
| GET | `/api/leave` | JWT | All | List own leave |
| POST | `/api/leave` | JWT | Owner | Submit leave |
| PATCH | `/api/leave/:id` | JWT | Owner (pending) | Edit |
| GET | `/api/leave/pending` | JWT | Manager/HR | For approval |
| PATCH | `/api/leave/:id/approve` | JWT | Manager/HR | Approve/Reject |
| GET | `/api/review` | JWT | All | Own reviews |
| POST | `/api/review` | JWT | Manager/HR | Write review |
| GET | `/api/admin/users` | JWT | Admin | List users |
| PATCH | `/api/admin/role/:id` | JWT | Admin | Change role |
| GET | `/api/admin/logs` | JWT | Admin | Decrypted logs |
| POST | `/api/admin/backup` | JWT | Admin | Trigger backup |

---

## **10. Database Schema (Prisma)**

```prisma
model User {
  id              String   @id @default(cuid())
  username        String   @unique
  email           String   @unique
  passwordHash    String
  role            Role
  department      String?
  clearance       Clearance
  mfaSecret       String?
  isLocked        Boolean  @default(false)
  failedAttempts  Int      @default(0)
  lockUntil       DateTime?
  leaves          Leave[]
  reviewsWritten  PerformanceReview[] @relation("Reviewer")
  reviewsReceived PerformanceReview[] @relation("Employee")
}

model Leave {
  id          String   @id @default(cuid())
  userId      String
  startDate   DateTime
  endDate     DateTime
  reason      String
  status      LeaveStatus @default(PENDING)
  approvedBy  String?
  createdAt   DateTime @default(now())
  user        User     @relation(fields: [userId], references: [id])
}

model PerformanceReview {
  id          String   @id @default(cuid())
  employeeId  String
  reviewerId  String
  rating      Int      @db.SmallInt
  comments    String
  createdAt   DateTime @default(now())
  employee    User     @relation("Employee", fields: [employeeId], references: [id])
  reviewer    User     @relation("Reviewer", fields: [reviewerId], references: [id])
}

enum Role { EMPLOYEE MANAGER HR ADMIN }
enum Clearance { PUBLIC INTERNAL CONFIDENTIAL }
enum LeaveStatus { PENDING APPROVED REJECTED }
```

---

## **11. Access Control Engine (ABAC + Others)**

```ts
// middleware/accessControl.ts
type Context = { user: User; action: string; resource: any; req: Request };

const abacPolicy = (ctx: Context): boolean => {
  const { user, action, resource } = ctx;
  const hour = new Date().getHours();

  // RuBAC: No approvals after 5 PM
  if (action === 'approve' && hour >= 17) return false;

  // ABAC: Manager can only approve same dept
  if (action === 'approve' && user.role === 'MANAGER') {
    return resource.user.department === user.department;
  }

  return true;
};
```

---

## **12. File & Folder Structure**

```
secure-leave-system/
├── client/                  # React + Vite
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/api.ts
│   │   └── App.tsx
│   └── vite.config.ts
├── server/                  # Node.js + Express
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── utils/
│   │   │   ├── logger.ts
│   │   │   └── backup.ts
│   │   └── server.ts
│   └── prisma/
├── docker-compose.yml
├── .env
├── logs/secure.enc
└── backups/
```

---

## **13. Docker Setup**

```yaml
# docker-compose.yml
services:
  db:
    image: postgres:15
    environment:
      POSTGRES_DB: hrms
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
    volumes:
      - pgdata:/var/lib/postgresql/data
  server:
    build: ./server
    ports: ["5000:5000"]
    depends_on: [db]
  client:
    build: ./client
    ports: ["3000:3000"]
    depends_on: [server]
volumes:
  pgdata:
```

---

## **14. Testing Strategy**

| Type | Tools | Coverage |
|------|-------|----------|
| Unit | Jest | 90% |
| Integration | Supertest | API flows |
| E2E | Cypress | User journeys |
| Security | OWASP ZAP | Auth bypass, XSS |

---

## **15. Deliverables**

| Item | Format |
|------|--------|
| Source Code | GitHub (monorepo) |
| API Docs | OpenAPI (Swagger) |
| Database | `prisma/schema.prisma` + seed |
| Docker | `docker-compose.yml` |


---

## **16. Timeline (4 Weeks)**

| Week | Focus |
|------|-------|
| 1 | Backend: Auth, DB, JWT, MFA |
| 2 | Frontend: Auth pages, Dashboard, Leave |
| 3 | Access Control, Logging, Backups |
| 4 | Admin Panel, Testing, Docker, Demo |
