# FREAS — Facility Resource & Equipment Allocation System
### Secure Full-Stack Facility Management Module

FREAS is a lightweight, high-performance, and secure full-stack facility scheduling and management solution. It decouples a robust **Node.js/Express API server** backed by an auto-initialized **SQLite Database** from an elegant, glassmorphic **Vanilla JS/CSS Administration Dashboard**.

Enforces enterprise-grade security practices including **Role-Based Access Control (RBAC)**, **JWT Authentication** stored securely, **Bcrypt Password Encryption**, **HTML/XSS Sanitization**, and **Relational SQLite Parameterization** to guard against injection.

---

## 7 Prompt Engineering Compliance Architecture

### 01. Project Setup & Architecture
Modular MVC architecture separating configuration, database adaptors, validators, middleware layers, controllers, and static client files. Includes environment setups (`.env`) and standard containerization configurations (`Dockerfile`, `docker-compose.yml`).

### 02. Database Design
Strict relational database design mapped using **SQLite DDL** in `schema.sql`. Optimizations include unique indices on natural keys (`users(email)`), foreign key cascades (`ON DELETE CASCADE` from facilities to blocks), check constraints for domain integrity, and query indices on scheduling boundaries (`date_blocks(facility_id, date_start, date_end)`).

### 03. Backend API Development
Robust REST routes secured with dynamic JSON Web Token verification and validation middleware layers enforcing administrative verification.

### 04. Frontend UI Components
An high-fidelity dashboard built with CSS custom variables, modern gradients, layout transitions, responsive stat grids, modular input forms, and dynamic overlays. Uses unified `api.js` to coordinate server data synchronizations, cookies, and local storage values automatically.

### 05. Testing & QA
Full-coverage integration testing suite built utilizing the native Node.js test runner, asserting password encryption security, JWT signature generation, input sanitization bounds, and date block conflict validation.

### 06. Code Review & Refactoring
Enforces SOLID/DRY design patterns. Implements strict security defenses against common OWASP risks: SQL parameterization for database queries and custom escaping encoders preventing Cross-Site Scripting (XSS).

### 07. Documentation Generation
Exposes a comprehensive developer setup guide, database model specifications, and fully detailed OpenAPI 3.0 specifications in the guide below.

---

## Project Scaffolding Layout

```
facility-management-module/
├── Dockerfile                  # Scaffolds production container image
├── docker-compose.yml          # Containerized orchestration setup
├── package.json                # Project configurations & dependency tree
├── .env.example                # Config template environment variables
├── .env                        # Local running variables
├── .gitignore                  # Git tracking exclusions
├── README.md                   # Complete documentation & OpenAPI spec
├── backend/
│   ├── server.js               # Main Express HTTP bootstrap
│   ├── controllers/            # Route business logic handlers
│   │   ├── authController.js   # Encrypted login, signup, user verification
│   │   ├── facController.js    # Venue CRUD actions
│   │   ├── blockController.js  # Date blocks management & conflict checks
│   │   └── userController.js   # User profiles & directory controls
│   ├── db/                     # Data persistence layer
│   │   ├── db.js               # Promisified SQLite client & schema loader
│   │   ├── schema.sql          # Relational SQL tables & indices definition
│   │   └── seeds.js            # Cryptographically hashed seed data seeder
│   ├── middleware/             # Express interception filters
│   │   ├── auth.js             # JWT and role-based checkers
│   │   └── error.js            # Global JSON error formatters
│   └── validators/
│       └── sanitize.js         # Input sanitization and format validators
├── public/                     # Static Frontend Dashboard files
│   ├── login.html              # Access portal login/signup screen
│   ├── index.html              # Main administrative dashboard
│   ├── css/
│   │   ├── variables.css       # Global layout color values & keyframe transitions
│   │   ├── login.css           # Glassmorphic auth card styles
│   │   └── dashboard.css       # Core workspace layout, tables, & statistics panels
│   └── js/
│       ├── api.js              # Unified API fetch interface with authentication hooks
│       ├── auth.js             # Login/register form event orchestrators
│       ├── facilities.js       # Facilities UI views and modals controller
│       ├── users.js            # User directories and category filters controller
│       └── blocking.js         # Booking blockers and schedule check controller
└── tests/
    └── api.test.js             # Cryptographic, validation, and scheduling logic tests
```

---

## Getting Started

### Prerequisites
* **Node.js**: `v18.x` or `v20.x` (or newer)
* **npm**: `v9.x` or higher

### Local Installation & Run

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Initialize & Seed the Database**:
   Runs the relational schema DDL and seeds the SQLite file with hashed passwords:
   ```bash
   npm run seed
   ```

3. **Run Unit Tests**:
   Runs the test suite verifying validations, bcrypt hashing, JWT tokens, and date overlap conflicts:
   ```bash
   npm run test
   ```

4. **Launch Development Server**:
   Launches the Express server in hot-reload mode:
   ```bash
   npm run dev
   ```
   Open your browser to: **[http://localhost:5000](http://localhost:5000)**

---

## Multi-Container Docker Orchestration

The project can be booted globally inside isolated containers with zero local dependencies:

```bash
docker-compose up --build
```
This spins up the Node service on **[http://localhost:5000](http://localhost:5000)** and creates a persistent SQLite data volume.

---

## Seed Access Credentials
To test different privilege tiers, sign in using the following standard password: `password123`

| Email | Role | Verification Status | Allowed Operations |
| :--- | :--- | :--- | :--- |
| **maria@school.edu** | `admin` | Verified | Full system controls (CRUD, unblock, users dashboard, verify others) |
| **pedro@school.edu** | `staff` | Verified | CRUD on Facilities & Date Blocks (cannot delete venues, cannot access users dir) |
| **ana@school.edu** | `student` | Verified | Read-only directory reviews (no modify operations allowed) |
| **rosa@school.edu** | `student` | **Pending** | Highly restricted banner warning; read-only access (no actions) |
| **miguel@school.edu** | `guest` | Verified | Read-only access |

---

## OpenAPI 3.0 API Endpoint Specifications

### 1. Authentication Tier

#### `POST /api/auth/register`
* **Access**: Public
* **Request Body**:
  ```json
  {
    "name": "Maria Santos",
    "email": "maria@school.edu",
    "password": "password123",
    "role": "admin",
    "subtype": "gbmo",
    "department": "Administration",
    "idNumber": ""
  }
  ```
* **Success Response (`201 Created`)**:
  ```json
  {
    "message": "Account registered successfully.",
    "user": { "id": "u17167...", "name": "Maria Santos", "email": "maria@school.edu", "role": "admin", "isVerified": true }
  }
  ```

#### `POST /api/auth/login`
* **Access**: Public
* **Request Body**:
  ```json
  {
    "email": "maria@school.edu",
    "password": "password123"
  }
  ```
* **Success Response (`200 OK`)**:
  ```json
  {
    "token": "eyJhbG...",
    "user": { "id": "u1", "name": "Maria Santos", "email": "maria@school.edu", "role": "admin", "isVerified": true }
  }
  ```

#### `POST /api/auth/verify/:id`
* **Access**: Admin (JWT Required)
* **Success Response (`200 OK`)**:
  ```json
  { "message": "Maria Santos verified successfully." }
  ```

---

### 2. Facilities Tier

#### `GET /api/facilities`
* **Access**: Public / JWT optional
* **Success Response (`200 OK`)**:
  ```json
  [
    { "id": "f1", "name": "Main Auditorium", "type": "hall", "capacity": 800, "created_at": "2025-01-10" }
  ]
  ```

#### `POST /api/facilities`
* **Access**: Admin / Staff (JWT & Verified)
* **Request Body**:
  ```json
  { "name": "Main Auditorium", "type": "hall", "capacity": 800 }
  ```
* **Success Response (`201 Created`)**:
  ```json
  {
    "message": "Main Auditorium registered successfully.",
    "facility": { "id": "f17...", "name": "Main Auditorium", "type": "hall", "capacity": 800 }
  }
  ```

#### `PUT /api/facilities/:id`
* **Access**: Admin / Staff (JWT & Verified)
* **Request Body**:
  ```json
  { "name": "Auditorium Refined", "type": "hall", "capacity": 850 }
  ```

#### `DELETE /api/facilities/:id`
* **Access**: Admin (JWT & Verified)
* **Success Response (`200 OK`)**:
  ```json
  { "message": "Main Auditorium has been removed successfully." }
  ```

---

### 3. Date Blocking Tier

#### `GET /api/blocks`
* **Access**: Public / JWT optional
* **Success Response (`200 OK`)**:
  ```json
  [
    { "id": "b1", "facility_id": "f1", "facilityName": "Main Auditorium", "date_start": "2026-06-01", "date_end": "2026-06-03", "reason": "Annual maintenance", "blocked_by": "maria@school.edu" }
  ]
  ```

#### `POST /api/blocks`
* **Access**: Admin / Staff (JWT & Verified)
* **Request Body**:
  ```json
  {
    "facilityIds": ["f1", "f3"],
    "dateStart": "2026-06-01",
    "dateEnd": "2026-06-03",
    "reason": "Annual maintenance"
  }
  ```
* **Success Response (`201 Created`)**:
  ```json
  { "message": "Date range successfully blocked for 2 facilities." }
  ```
* **Conflict Error Response (`409 Conflict`)**:
  ```json
  { "error": "Scheduling conflict: 'Main Auditorium' is already blocked between 2026-06-01 and 2026-06-03." }
  ```

#### `DELETE /api/blocks/:id`
* **Access**: Admin / Staff (JWT & Verified)
* **Success Response (`200 OK`)**:
  ```json
  { "message": "Facility dates successfully unblocked." }
  ```

---

### 4. User Directory Tier

#### `GET /api/users`
* **Access**: Admin (JWT Required)
* **Success Response (`200 OK`)**:
  ```json
  [
    { "id": "u1", "name": "Maria Santos", "email": "maria@school.edu", "role": "admin", "department": "Administration", "isVerified": true, "createdAt": "2025-01-05" }
  ]
  ```

#### `PUT /api/users/:id`
* **Access**: Admin or Self (JWT Required)
* **Request Body**: (Allows updating individual fields, including optional security changes)
  ```json
  { "name": "New Name", "password": "newSecurePassword123" }
  ```

#### `DELETE /api/users/:id`
* **Access**: Admin (JWT Required)
* **Success Response (`200 OK`)**:
  ```json
  { "message": "Account for Rosa Flores has been removed successfully." }
  ```
