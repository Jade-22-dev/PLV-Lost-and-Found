# IntegrITy — Campus Lost & Found System

![Node.js](https://img.shields.io/badge/Node.js-22.18%2B-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)
![Status](https://img.shields.io/badge/status-in%20development-orange)

**IntegrITy** is a Campus Lost & Found System developed for Pamantasan ng Lungsod ng Valenzuela (PLV). It aims to give students, faculty, and administrators one centralized place to report lost items, log found items, and manage item claims.

> [!NOTE]
> **Project status: under active development.** The database schema, backend skeleton, **admin, faculty, and student login**, **role-based authorization**, and **admin-managed student and faculty registration** are in place. Five API endpoints are working: admin registration, login (admin, faculty, and student through one `/auth/login` endpoint), admin profile (`/me`), student registration (admin only), and faculty registration (admin only). The `authenticate` and `authorize` middleware protects the admin profile route and both member registration routes. The other backend modules (items, lost items, found items, claims) are empty placeholders. This repository currently contains the backend only; a `frontend/` directory will be added when frontend development starts.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Authentication and Authorization](#authentication-and-authorization)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Testing](#testing)
- [Project Structure](#project-structure)
- [Database](#database)
- [API Reference](#api-reference)
- [Roadmap](#roadmap)
- [Known Limitations](#known-limitations)
- [Development Workflow](#development-workflow)
- [License](#license)

## Features

**Implemented**

- Express 5 and TypeScript setup using ES Modules
- MySQL connection pool (`mysql2/promise`) with a connectivity check on startup
- Relational schema of 15 tables, with separate seed files for departments, courses, locations, and sample (dummy) data
- Admin registration restricted to pre-approved admin numbers
- Admin login using email, admin number, and password
- Passwordless faculty login using surname and faculty number (only admins have passwords)
- Passwordless student login using surname and student number
- Login responses include a `profile` object (department, plus staff type for faculty, or course and section for students)
- Admin profile retrieval (`GET /api/v1/admin/me`), protected by `authenticate` and `authorize` (ADMIN only)
- Admin-only student registration (`POST /api/v1/member/students/register`) and faculty registration (`POST /api/v1/member/faculties/register`), both protected by `authenticate` and `authorize`
- Institutional email rule: registration and login emails must use the `@plv.edu.ph` domain, and admin numbers must follow the `ADMIN-NNNN` format
- Password hashing and verification with bcrypt (12 salt rounds)
- JWT access tokens (HS256) with a configurable expiry
- `authenticate` middleware that verifies the Bearer token and attaches `req.user`
- `authorize` middleware for role-based access control (`ADMIN`, `FACULTY`, `STUDENT`)
- `USER_ROLE` constants used for role checks on routes
- Transactional registration: admin registration claims the admin number first, then creates the user and admin records; student registration creates the user and student records together; faculty registration creates the user and faculty records together. All of them roll back on failure
- Request validation with Zod (strict schemas that reject unknown fields) and a consistent error response format
- Centralized error-handling and 404 middleware
- Modular, feature-based project structure, with schemas, types, and tests kept inside each module
- Automated unit tests (Node's built-in test runner) for the admin, student, and faculty validation schemas and the `safeParse` helper
- Student and faculty registration emails are trimmed and stored in lowercase

**Scaffolded (not usable yet)**

- Cloudinary configuration and `multer` (installed, not wired into any feature)

## Tech Stack

| Layer | Technology |
| --- | --- |
| Runtime | Node.js 22.18+ (ES Modules) |
| Language | TypeScript 5.9 |
| Backend framework | Express 5 |
| Database | MySQL 8 with `mysql2` |
| Validation | Zod 4 |
| Password hashing | bcrypt |
| Authentication | JSON Web Tokens (`jsonwebtoken`, HS256) |
| File upload | Multer and Cloudinary (installed, not used yet) |
| Development tooling | tsx, ESLint 10, typescript-eslint |

## Architecture

The backend follows a layered, feature-based design. Each feature lives in `src/modules/<feature>/` and follows this flow:

```text
Request → Routes → Controller → Service → Repository → MySQL
```

| Layer | Responsibility |
| --- | --- |
| Routes | Define endpoints and connect them to controller handlers and middleware (`authenticate`, `authorize`) |
| Controller | Validate the request body (Zod) and send the HTTP response |
| Service | Apply business rules (for example, admin-number checks, department/course/section lookups, password hashing, and token signing) |
| Repository | Run SQL queries and transactions against MySQL |

Some modules also have a **mapper** (for example, `user.mapper.ts`) that converts database rows into the shape returned by the API.

Zod schemas, TypeScript types, and tests live inside the module that uses them (`modules/<feature>/schemas/`, `types/`, `tests/`).

Errors are thrown as `AppError` instances and turned into JSON responses by the error-handling middleware. Express 5 forwards errors from async handlers automatically, so controllers do not need `try/catch`.

The `admin` module (registration and profile), the `auth` module (login), and the `users` module (student and faculty registration) follow this full flow so far.

### Route Mounting

| Prefix | Router | Purpose |
| --- | --- | --- |
| `/api/v1/admin` | `modules/admin/admin.routes.ts` | Admin registration and admin profile (`/me`) |
| `/api/v1/auth` | `modules/auth/auth.routes.ts` | Login (admin and faculty) |
| `/api/v1/member` | `modules/users/user.routes.ts` | Member management (student and faculty registration for now) |

## Authentication and Authorization

Only **admins** have passwords. Students and faculty log in without one, by design. Their accounts are created by an admin.

| Role | Credentials | Status |
| --- | --- | --- |
| Admin | Email, admin number, password | Available |
| Faculty | Surname, faculty number | Available |
| Student | Surname, student number | Available |

All three logins use `POST /api/v1/auth/login`. The controller takes `idNumbers`, or `facultyNumber` if `idNumbers` is not sent, and picks the flow from its prefix:

| Identifier | Flow |
| --- | --- |
| Starts with `ADMIN` | Admin login |
| Starts with `FAC` | Faculty login |
| Any other string | Student login |

### Admin Login Flow

```text
POST /api/v1/auth/login
  → validate body (email, idNumbers, passwords)
  → find the user by email + admin number (users JOIN admins, departments)
  → compare the password with the stored bcrypt hash
  → sign a JWT with { id, role }
  → return { token, admin }
```

### Faculty Login Flow

```text
POST /api/v1/auth/login
  → validate body (surname, facultyNumber)
  → find the user by faculty number + surname (users JOIN faculties JOIN departments)
  → sign a JWT with { id, role }
  → return { token, faculty }
```

### Student Login Flow

```text
POST /api/v1/auth/login
  → validate body (surname, idNumbers)
  → find the user by student number + surname (users JOIN students, departments, courses, sections)
  → sign a JWT with { id, role }
  → return { token, student }
```

Design notes:

- A failed admin login returns the same `401 INVALID_CREDENTIALS` response whether the email, admin number, or password is wrong.
- If no matching admin is found, the service still runs `bcrypt.compare` against a dummy hash to keep the response time similar.
- A failed faculty or student login also returns `401 INVALID_CREDENTIALS`, through the shared `validateCredentials` helper.
- No route is open to the `FACULTY` or `STUDENT` roles yet, so their tokens get `403 FORBIDDEN` on the admin-only routes.
- The token is signed with HS256. The payload contains `id` and `role`, and the subject (`sub`) is the user ID.
- Tokens expire after the time set in `JWT_EXPIRES` (default `15mins`). There are no refresh tokens yet.

### Using the Token

Send the token in the `Authorization` header of every request to a protected route:

```http
Authorization: Bearer <token>
```

### Middleware

| Middleware | File | What it does |
| --- | --- | --- |
| `authenticate` | `middlewares/authenticate.ts` | Reads the Bearer token, verifies it with `JWT_SECRET` (HS256 only), checks that `id` is a number and `role` is a valid role, then sets `req.user = { id, role }` |
| `authorize(...roles)` | `middlewares/authorize.ts` | Allows the request only if `req.user.role` is one of the given roles. Otherwise it returns `403 FORBIDDEN` |

`authorize` must run after `authenticate`. This is how the student registration route is protected today (the faculty registration route and `GET /admin/me` use the same pair):

```ts
import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";
import roles from "../../constants/userRoles.js";

router.post(
  "/students/register",
  authenticate,
  authorize(roles.ADMIN),
  userController.registerStudent,
);
```

`req.user` is typed through `src/types/express.d.ts`, using the `TokenPayload` type from `modules/auth/types/roles.type.ts`.

> [!NOTE]
> `authenticate` trusts the contents of a valid, unexpired token. It does not look the user up in the database again, so a deleted or changed account stays valid until its token expires.

## Getting Started

### Prerequisites

- Node.js 22.18 or later (the `npm test` script relies on Node's default test discovery picking up `.test.ts` files, which needs 22.18+)
- npm
- MySQL 8.0.16 or later (earlier versions do not enforce the schema's `CHECK` constraints)

### Installation

**1. Clone the repository and go to the backend**

```bash
git clone https://github.com/Jade-22-dev/PLV-Lost-and-Found.git
cd PLV-Lost-and-Found/backend
```

**2. Install dependencies**

```bash
npm install
```

**3. Create the database and load the seed data**

From inside `backend/`, run the schema script, then the seed files. Run the seeds in this order, because `courses.sql` depends on the department IDs created by `departments.sql`:

```bash
mysql -u <your-username> -p < database/schema/plvIntegrity.sql
mysql -u <your-username> -p plvIntegrity < database/seeds/departments.sql
mysql -u <your-username> -p plvIntegrity < database/seeds/courses.sql
mysql -u <your-username> -p plvIntegrity < database/seeds/locations.sql
```

You can also open and run these files in MySQL Workbench or another MySQL client.

> [!WARNING]
> The schema starts with `DROP DATABASE IF EXISTS plvIntegrity;`. Running it deletes the existing `plvIntegrity` database and recreates it. Back up any important data first.

> [!NOTE]
> `database/seeds/dummy.sql` is optional sample data (15 students, 5 faculty, and 9 pre-approved admin numbers). It is meant for an empty `users` table, and its student rows reference section IDs 1 to 50. There is no seed file for `sections` yet, so load `dummy.sql` only after the `sections` table has been filled. See [Seed Data](#seed-data).

**4. Configure environment variables**

Create a `.env` file inside `backend/` (see [Environment Variables](#environment-variables)) and set the values for your local MySQL setup. Set `JWT_SECRET` to a long random string. You can generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

**5. Start the development server**

```bash
npm run dev
```

If everything is configured correctly, the console shows:

```text
Database is connected
Server is running on PORT 5000
```

If the database connection fails, the server logs the error code and message, then exits.

**6. Try it out (optional)**

Registration only works for pre-approved admin numbers. If you did not load `dummy.sql`, add one yourself, and add a section so a student can be registered later (`course_id` 1 is `BSIT` when the seeds are loaded on a fresh database):

```sql
INSERT INTO allowed_admin_numbers (admin_number, full_name) VALUES ('ADMIN-0001', 'Juan Dela Cruz');
INSERT INTO sections (course_id, section_name) VALUES (1, '2-1');
```

Register the admin, then log in:

```bash
curl -X POST http://localhost:5000/api/v1/admin/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Juan","surname":"Dela Cruz","idNumbers":"ADMIN-0001","department":"CEIT","email":"juan.delacruz@plv.edu.ph","passwords":"StrongPass123"}'

curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"juan.delacruz@plv.edu.ph","idNumbers":"ADMIN-0001","passwords":"StrongPass123"}'
```

Copy the `token` from the admin login response and use it to view your profile and to register a student and a faculty member:

```bash
curl http://localhost:5000/api/v1/admin/me \
  -H "Authorization: Bearer <token>"

curl -X POST http://localhost:5000/api/v1/member/students/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"firstName":"Juan","surname":"Luna","idNumbers":"26-0101","email":"juan.luna@plv.edu.ph","department":"CEIT","course":"BSIT","section":"2-1"}'

curl -X POST http://localhost:5000/api/v1/member/faculties/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"firstName":"Maria","surname":"Lopez","facultyNumber":"FAC-0006","email":"maria.lopez@plv.edu.ph","department":"CEIT","staffType":"Academic"}'
```

Once registered, the faculty member and the student can log in without a password:

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"surname":"Lopez","facultyNumber":"FAC-0006"}'

curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"surname":"Luna","idNumbers":"26-0101"}'
```

## Environment Variables

The `.env` file belongs in the `backend/` directory, and the server should be started from that directory.

```env
# Server
PORT=5000

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=plvIntegrity

# Authentication
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRES=15mins

# Cloudinary (not used yet)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_SECRET_KEY=your_api_secret
```

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `5000` | Port the API listens on |
| `DB_HOST` | Yes | — | MySQL host |
| `DB_PORT` | No | `3306` | MySQL port |
| `DB_USER` | Yes | — | MySQL user |
| `DB_PASSWORD` | Yes | — | MySQL password |
| `DB_NAME` | Yes | — | Database name (`plvIntegrity`) |
| `JWT_SECRET` | Yes | — | Secret used to sign and verify tokens. Login and `authenticate` fail with `500 INTERNAL_ERROR` if it is missing |
| `JWT_EXPIRES` | No | `15mins` | Token lifetime (for example, `15mins`, `1h`, `7d`) |
| `CLOUDINARY_CLOUD_NAME` | Not yet | — | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Not yet | — | Cloudinary API key |
| `CLOUDINARY_SECRET_KEY` | Not yet | — | Cloudinary API secret |

Never commit `.env` or expose database passwords, API keys, the JWT secret, or other credentials.

## Available Scripts

Run these commands from the `backend/` directory.

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server with `tsx watch` (auto-restarts on changes) |
| `npx tsc --noEmit` | Type-check the project without generating output files |
| `npx eslint .` | Run ESLint |
| `npm test` | Run the automated tests with Node's built-in test runner (via `tsx`) |

## Testing

Tests use Node's built-in test runner through `tsx`. Each module keeps its tests next to its code:

```text
src/modules/
├── admin/
│   └── tests/
│       └── admin.test.ts
└── users/
    └── tests/
        └── unit/
            ├── student.test.ts
            └── faculty.test.ts
```

Run all tests:

```bash
npm test
```

Run specific test files:

```bash
npm test -- \
  src/modules/admin/tests/admin.test.ts \
  src/modules/users/tests/unit/student.test.ts \
  src/modules/users/tests/unit/faculty.test.ts
```

- Unit tests validate the Zod schemas (admin register and login, student registration, faculty registration) and the `safeParse` helper, including accepted and rejected values.
- The current tests do not need a database connection.
- API tests for the registration endpoints are planned (see the [Roadmap](#roadmap)).
- Run `npx tsc --noEmit` after adding or updating tests to catch unused variables and TypeScript overload issues.

## Project Structure

```text
PLV-Lost-and-Found/
├── backend/
│   ├── database/
│   │   ├── schema/
│   │   │   └── plvIntegrity.sql      # Database and table definitions
│   │   └── seeds/
│   │       ├── courses.sql           # 17 courses
│   │       ├── departments.sql       # 5 departments
│   │       ├── dummy.sql             # Sample students, faculty, and admin numbers
│   │       └── locations.sql         # MAIN, ANNEX, CPAG
│   ├── src/
│   │   ├── config/
│   │   │   ├── cloudinary.ts         # Cloudinary client setup
│   │   │   └── db.ts                 # MySQL connection pool
│   │   ├── constants/
│   │   │   └── userRoles.ts          # USER_ROLE constants
│   │   ├── middlewares/
│   │   │   ├── authenticate.ts       # Verifies the Bearer JWT, sets req.user
│   │   │   ├── authorize.ts          # Role-based access check
│   │   │   ├── errorhandler.ts       # Centralized error responses
│   │   │   └── notFound.ts           # 404 handler
│   │   ├── modules/
│   │   │   ├── admin/                # Admin registration and profile
│   │   │   │   ├── schemas/
│   │   │   │   │   └── admin.schema.ts   # Admin register/login schemas
│   │   │   │   ├── tests/
│   │   │   │   │   └── admin.test.ts     # Validation tests (admin login/register, safeParse)
│   │   │   │   ├── types/
│   │   │   │   │   └── admin.type.ts
│   │   │   │   ├── admin.controller.ts
│   │   │   │   ├── admin.repository.ts
│   │   │   │   ├── admin.routes.ts
│   │   │   │   └── admin.service.ts
│   │   │   ├── auth/                 # Admin, faculty, and student login
│   │   │   │   ├── types/
│   │   │   │   │   ├── admin.type.ts
│   │   │   │   │   ├── faculty.type.ts
│   │   │   │   │   ├── roles.type.ts # userRoles and TokenPayload types
│   │   │   │   │   └── student.types.ts
│   │   │   │   ├── utils/
│   │   │   │   │   └── validators/
│   │   │   │   │       └── credentials.validator.ts # Throws INVALID_CREDENTIALS if no user was found
│   │   │   │   ├── auth.controller.ts
│   │   │   │   ├── auth.repository.ts
│   │   │   │   ├── auth.routes.ts
│   │   │   │   └── auth.service.ts
│   │   │   ├── claims/               # Placeholder (empty)
│   │   │   ├── foundItems/           # Placeholder (empty)
│   │   │   ├── items/                # Placeholder (empty)
│   │   │   ├── lostItems/            # Placeholder (empty)
│   │   │   └── users/                # Member management (student and faculty registration)
│   │   │       ├── schemas/
│   │   │       │   ├── faculty.schema.ts # Faculty registration and login schemas
│   │   │       │   ├── student.schema.ts # Student registration and login schemas
│   │   │       │   └── user.schema.ts    # Fields shared by students and faculty
│   │   │       ├── tests/
│   │   │       │   └── unit/
│   │   │       │       ├── student.test.ts
│   │   │       │       └── faculty.test.ts
│   │   │       ├── types/
│   │   │       │   └── member.types.ts
│   │   │       ├── user.controller.ts
│   │   │       ├── user.mapper.ts    # Maps student and faculty rows to the API response
│   │   │       ├── user.repository.ts
│   │   │       ├── user.routes.ts
│   │   │       └── user.service.ts
│   │   ├── types/
│   │   │   └── express.d.ts          # Adds req.user to Express's Request type
│   │   ├── utils/
│   │   │   ├── validators/
│   │   │   │   └── department.validator.ts # Throws INVALID_DEPARTMENT if the lookup found nothing
│   │   │   ├── AppError.ts           # Custom error class
│   │   │   ├── jwt.ts                # signToken helper
│   │   │   └── safeParse.ts          # Zod parsing helper
│   │   ├── app.ts                    # Express app and route mounting
│   │   └── server.ts                 # Entry point (DB check, then listen)
│   ├── .env                          # Local only; do not commit
│   ├── eslint.config.js
│   ├── LICENSE
│   ├── package-lock.json
│   ├── package.json
│   └── tsconfig.json
└── README.md
```

### Module Status

| Location | Status |
| --- | --- |
| `modules/admin/` | Registration and profile (`/me`) implemented and routed; validation tests in `tests/` |
| `modules/auth/` | Admin, faculty, and student login implemented and routed; no tests yet |
| `modules/users/` | Student and faculty registration implemented and routed (admin only); unit tests cover both schemas |
| `modules/claims/`, `foundItems/`, `items/`, `lostItems/` | Empty placeholders |
| `middlewares/` | All four in use: `authenticate` and `authorize` protect `/admin/me` and both member registration routes; the error handler and 404 handler are global |
| `utils/` | `AppError`, `safeParse`, `jwt`, and `validators/department.validator` in use |
| `constants/` | `USER_ROLE` in use (imported by `admin.routes.ts` and `user.routes.ts`) |
| `config/` | `db.ts` in use; `cloudinary.ts` configured but not imported anywhere yet |

## Database

| Setting | Value |
| --- | --- |
| Database name | `plvIntegrity` |
| Character set | `utf8mb4` |
| Collation | `utf8mb4_unicode_ci` |
| Schema file | `backend/database/schema/plvIntegrity.sql` |
| Seed files | `backend/database/seeds/` |

### Tables

The schema defines 15 tables:

| Category | Tables |
| --- | --- |
| Academic structure | `departments`, `courses`, `sections` |
| Locations | `locations` |
| Users and roles | `users`, `students`, `faculties`, `admins`, `allowed_admin_numbers` |
| Inventory | `categories`, `items`, `item_images` |
| Lost and found reports | `lost_items`, `found_items` |
| Claims | `claims` |

### Design Notes

- `users` is the base table for Student, Admin, and Faculty accounts. `user_role` is restricted by a `CHECK` constraint, `email` is unique, and `department_id` is optional.
- `students`, `faculties`, and `admins` each extend `users` one-to-one through a unique `user_id` foreign key.
- `admins` stores the admin's `id_number` and `password_hash`. Admin login joins `users` and `admins` on `user_id`.
- `students` stores a unique `student_number` and references both a course and a section. Sections belong to courses, and courses belong to departments. Students have no password column by design; their login is not implemented yet.
- `faculties` uses the faculty number (for example, `FAC-0001`) as its primary key (`faculty_id`) and stores a `staff_type` (`Academic` or `Non-Academic`). Faculty have no password column by design; they log in with their surname and faculty number.
- `allowed_admin_numbers` stores the pre-approved admin numbers. `is_registered` is set to true once an admin registers with that number.
- `items` holds the common item information. `lost_items` and `found_items` hold report-specific details and link to an item, the reporting user, and a location. A `lost_items` row is unique per item.
- `item_images` stores image URLs and Cloudinary public IDs, with an `is_primary` flag.
- `claims` connects a found item with the user claiming it and tracks the claim status, contact number, date filed, and date returned.
- Foreign keys mostly use `ON DELETE CASCADE`. The exception is `users.department_id`, which uses `ON DELETE SET NULL`.
- Other `CHECK` constraints: `staff_type` (`Academic`, `Non-Academic`) and `item_condition` (`Good`, `Damage`, `Scratched`).

### Seed Data

The schema file only creates the tables. Seed data is loaded from separate files in `backend/database/seeds/`:

| File | What it inserts |
| --- | --- |
| `departments.sql` | 5 departments: CEIT, COED, CABA, CAS, CPAG |
| `courses.sql` | 17 courses across those departments (needs `departments.sql` first) |
| `locations.sql` | 3 locations: MAIN, ANNEX, CPAG |
| `dummy.sql` | 15 sample students, 5 sample faculty, and 9 pre-approved admin numbers (`ADMIN-0002` to `ADMIN-0010`) |

Notes:

- `dummy.sql` uses fixed IDs (users 1 to 20, sections 1 to 50), so it expects an empty `users` table and an existing `sections` table with at least 50 rows.
- `dummy.sql` does not include `ADMIN-0001`. Use one of its admin numbers (for example, `ADMIN-0002` for Maria Santos), or insert your own into `allowed_admin_numbers`.
- The sample data matches what the API validates and stores: students use the `NN-NNNN` format, faculty use the `FACULTY` role, and all sample emails use the `@plv.edu.ph` domain.
- `categories` and `sections` are not seeded yet. Replace the sample admin numbers with real pre-approved numbers before real use.

## API Reference

**Base URL:** `http://localhost:5000/api/v1` (with the default `PORT`)

Requests and responses use JSON. Successful responses are wrapped in `{ "data": ... }`. Request schemas are strict: a body with unknown fields is rejected with `400 VALIDATION_ERROR`.

All emails must use the `@plv.edu.ph` domain, for registration and admin login. Faculty and student login do not use an email.

| Method | Endpoint | Description | Auth | Status |
| --- | --- | --- | --- | --- |
| `POST` | `/admin/register` | Register an admin account | Public | Available |
| `POST` | `/auth/login` | Log in as an admin, faculty member, or student and receive a token | Public | Available |
| `GET` | `/admin/me` | Retrieve the authenticated admin's profile | Bearer token, `ADMIN` role | Available |
| `POST` | `/member/students/register` | Register a student account | Bearer token, `ADMIN` role | Available |
| `POST` | `/member/faculties/register` | Register a faculty account | Bearer token, `ADMIN` role | Available |

### Register an Admin

`POST /api/v1/admin/register`

Creates an admin account for a pre-approved admin number.

**Request body**

```json
{
  "firstName": "Juan",
  "surname": "Dela Cruz",
  "idNumbers": "ADMIN-0001",
  "department": "CEIT",
  "email": "juan.delacruz@plv.edu.ph",
  "passwords": "StrongPass123"
}
```

| Field | Rules |
| --- | --- |
| `firstName` | String, trimmed, 2 to 20 characters |
| `surname` | String, trimmed, 2 to 20 characters |
| `idNumbers` | String, trimmed, must match `ADMIN-NNNN` (for example, `ADMIN-0001`); must exist in `allowed_admin_numbers` and not be registered yet |
| `department` | One of `CEIT`, `COED`, `CABA`, `CAS`, `CPAG` |
| `email` | Valid email, trimmed and lowercased, with the `@plv.edu.ph` domain; must be unique |
| `passwords` | String, trimmed, 8 to 40 characters; stored as a bcrypt hash |

**Success response: `201 Created`**

```json
{
  "data": {
    "id": 1,
    "role": "ADMIN",
    "firstName": "Juan",
    "lastName": "Dela Cruz",
    "email": "juan.delacruz@plv.edu.ph",
    "createAt": "2026-12-06 12:00:00"
  }
}
```

> [!NOTE]
> The admin responses name the timestamp `createAt`, while the student and faculty responses use `createdAt`.

### Log In as an Admin

`POST /api/v1/auth/login`

Verifies an admin's credentials and returns a JWT access token.

**Request body**

```json
{
  "email": "juan.delacruz@plv.edu.ph",
  "idNumbers": "ADMIN-0001",
  "passwords": "StrongPass123"
}
```

| Field | Rules |
| --- | --- |
| `email` | Valid email, trimmed and lowercased, with the `@plv.edu.ph` domain |
| `idNumbers` | String, trimmed, must match `ADMIN-NNNN`; the admin number used at registration |
| `passwords` | String, trimmed, 8 to 40 characters |

**Success response: `200 OK`**

```json
{
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "admin": {
      "id": 1,
      "role": "ADMIN",
      "firstName": "Juan",
      "lastName": "Dela Cruz",
      "idNumber": "ADMIN-0001",
      "email": "juan.delacruz@plv.edu.ph",
      "profile": {
        "department": {
          "departmentId": 1,
          "departmentCode": "CEIT",
          "deparmtentName": "College of Engineering and Information Technology"
        }
      }
    }
  }
}
```

| Field | Description |
| --- | --- |
| `token` | JWT to send as `Authorization: Bearer <token>`. Expires after `JWT_EXPIRES` |
| `admin.id` | The user's ID (`users.user_id`) |
| `admin.idNumber` | The admin number |
| `admin.profile.department` | The admin's department |

> [!NOTE]
> The admin response spells the department name key `deparmtentName`, while faculty and student responses use `departmentName`.

### Log In as Faculty

`POST /api/v1/auth/login`

Logs in a faculty member without a password and returns a JWT access token.

**Request body**

```json
{
  "surname": "Lopez",
  "facultyNumber": "FAC-0006"
}
```

| Field | Rules |
| --- | --- |
| `surname` | String, trimmed, 2 to 20 characters; must match the account's last name |
| `facultyNumber` | Must match `FAC-NNNN` |

Unlike the other request schemas, this one is not strict: unknown fields are ignored.

**Success response: `200 OK`**

```json
{
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "faculty": {
      "id": 22,
      "role": "FACULTY",
      "firstName": "Maria",
      "lastName": "Lopez",
      "idNumber": "FAC-0006",
      "email": "maria.lopez@plv.edu.ph",
      "profile": {
        "staffType": "Academic",
        "department": {
          "departmentId": 1,
          "departmentCode": "CEIT",
          "departmentName": "College of Engineering and Information Technology"
        }
      }
    }
  }
}
```

### Log In as a Student

`POST /api/v1/auth/login`

Logs in a student without a password and returns a JWT access token.

**Request body**

```json
{
  "surname": "Luna",
  "idNumbers": "26-0101"
}
```

| Field | Rules |
| --- | --- |
| `surname` | String, trimmed, 2 to 20 characters; must match the account's last name |
| `idNumbers` | The student number, in the `NN-NNNN` format |

Like faculty login, unknown fields are ignored.

**Success response: `200 OK`**

```json
{
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "student": {
      "id": 21,
      "role": "STUDENT",
      "firstName": "Juan",
      "lastName": "Luna",
      "IdNumber": "26-0101",
      "email": "juan.luna@plv.edu.ph",
      "profile": {
        "department": {
          "departmentId": 1,
          "departmentCode": "CEIT",
          "departmentName": "College of Engineering and Information Technology"
        },
        "course": {
          "courseId": 1,
          "courseCode": "BSIT"
        },
        "section": {
          "sectionId": 1,
          "sectionName": "2-1"
        }
      }
    }
  }
}
```

> [!NOTE]
> The student response uses `IdNumber` (capital `I`), while admin and faculty responses use `idNumber`.

### Get Admin Profile

`GET /api/v1/admin/me`

Returns the profile of the logged-in admin, based on the user ID inside the token. Only users with the `ADMIN` role can call this endpoint.

**Headers**

```http
Authorization: Bearer <admin token>
```

**Success response: `200 OK`**

```json
{
  "data": {
    "id": 1,
    "role": "ADMIN",
    "firstName": "Juan",
    "lastName": "Dela Cruz",
    "email": "juan.delacruz@plv.edu.ph",
    "createAt": "2026-12-06 12:00:00"
  }
}
```

Returns `404 ADMIN_NOT_FOUND` if the user ID in the token no longer exists in the database.

### Register a Student

`POST /api/v1/member/students/register`

Creates a student account. Only a logged-in admin can call this endpoint. Students have no password; they [log in](#log-in-as-a-student) with their surname and student number.

**Headers**

```http
Authorization: Bearer <admin token>
```

**Request body**

```json
{
  "firstName": "Juan",
  "surname": "Luna",
  "idNumbers": "26-0101",
  "email": "juan.luna@plv.edu.ph",
  "department": "CEIT",
  "course": "BSIT",
  "section": "2-1"
}
```

| Field | Rules |
| --- | --- |
| `firstName` | String, trimmed, 2 to 20 characters |
| `surname` | String, trimmed, 2 to 20 characters |
| `idNumbers` | String, trimmed, must match `NN-NNNN` (two digits, a hyphen, four digits, for example `26-0101`); saved as the student number and must be unique |
| `email` | Valid email, trimmed and lowercased, with the `@plv.edu.ph` domain; must be unique |
| `department` | One of `CEIT`, `COED`, `CABA`, `CAS`, `CPAG` |
| `course` | One of the 17 course codes in `courses.sql` (for example, `BSIT`, `BSA`, `BPA`); must belong to the selected department |
| `section` | String, trimmed, 3 to 4 characters (for example, `2-1`); must exist in the `sections` table for the selected course |

**Success response: `201 Created`**

```json
{
  "data": {
    "id": 21,
    "role": "STUDENT",
    "firstName": "Juan",
    "lastName": "Luna",
    "email": "juan.luna@plv.edu.ph",
    "createdAt": "2026-12-12 10:00:00",
    "studentNumber": "26-0101",
    "courseId": 1,
    "sectionId": 1
  }
}
```

### Register a Faculty Member

`POST /api/v1/member/faculties/register`

Creates a faculty account. Only a logged-in admin can call this endpoint. Faculty have no password; they [log in](#log-in-as-faculty) with their surname and faculty number.

**Headers**

```http
Authorization: Bearer <admin token>
```

**Request body**

```json
{
  "firstName": "Maria",
  "surname": "Lopez",
  "facultyNumber": "FAC-0006",
  "email": "maria.lopez@plv.edu.ph",
  "department": "CEIT",
  "staffType": "Academic"
}
```

| Field | Rules |
| --- | --- |
| `firstName` | String, trimmed, 2 to 20 characters |
| `surname` | String, trimmed, 2 to 20 characters |
| `facultyNumber` | Must match `FAC-` followed by four digits (for example, `FAC-0006`); saved as the faculty ID and must be unique |
| `email` | Valid email, trimmed and lowercased, with the `@plv.edu.ph` domain; must be unique |
| `department` | One of `CEIT`, `COED`, `CABA`, `CAS`, `CPAG` |
| `staffType` | `Academic` or `Non-Academic` |

**Success response: `201 Created`**

```json
{
  "data": {
    "id": 22,
    "role": "FACULTY",
    "firstName": "Maria",
    "lastName": "Lopez",
    "email": "maria.lopez@plv.edu.ph",
    "createdAt": "2026-12-15 10:30:00",
    "facultyId": "FAC-0006",
    "staffType": "Academic"
  }
}
```

### Error Responses

All errors use this shape:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message"
  }
}
```

| Status | Code | When it happens |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | The request body fails schema validation (including unknown fields, a wrong admin number format, or an email outside the `@plv.edu.ph` domain) |
| 400 | `INVALID_ADMIN_NUMBER` | The admin number is not pre-approved or is already registered |
| 400 | `INVALID_DEPARTMENT` | Admin, student, or faculty registration: the department does not exist in the database |
| 400 | `INVALID_COURSE_CODE` | Student registration: the course does not exist under the selected department |
| 400 | `INVALID_SECTION` | Student registration: the section does not exist for the selected course |
| 400 | `INVALID JSON` | The request body is not valid JSON |
| 401 | `INVALID_CREDENTIALS` | Admin login failed: the email, admin number, or password is wrong |
| 401 | `INVALID_CREDENTIALS` | Faculty or student login failed: the surname or ID number is wrong |
| 400 | `INVALID_ID` | Login: neither `idNumbers` nor `facultyNumber` was sent as a string |
| 401 | `UNAUTHORIZED` | A protected route was called without a `Bearer` token in the `Authorization` header |
| 401 | `INVALID_TOKEN` | The token is malformed, has a bad signature, or has an invalid payload |
| 401 | `TOKEN_EXPIRED` | The token has expired |
| 403 | `FORBIDDEN` | The user's role is not allowed to access the route |
| 404 | `ADMIN_NOT_FOUND` | `GET /admin/me`: the user ID in the token does not exist |
| 404 | `ROUTE_NOT_FOUND` | The requested route does not exist |
| 409 | `DUPLICATE_ENTRY` | A duplicate-entry database error occurred (for example, the email, student number, or faculty number is already taken) |
| 500 | `INTERNAL_ERROR` | Unexpected server error (including a missing `JWT_SECRET`). The error is also logged to the server console |

The `UNAUTHORIZED`, `INVALID_TOKEN`, `TOKEN_EXPIRED`, and `FORBIDDEN` errors come from the middleware, so only the protected endpoints (`GET /admin/me` and the student and faculty registration endpoints) can return them for now.

## Roadmap

### Backend Foundation

- [x] Create backend project structure
- [x] Set up Express and TypeScript
- [x] Configure environment variables
- [x] Set up the MySQL connection
- [x] Create the initial relational database schema
- [x] Add centralized error handling and Zod validation helper
- [x] Add authentication and authorization middleware (`authenticate`, `authorize`)
- [x] Apply `authenticate` and `authorize` to the admin profile route and the student and faculty registration routes
- [ ] Apply `authenticate` and `authorize` to the remaining routes as they are added

### Admin

- [x] Admin registration
- [x] Admin login and password verification
- [x] JWT issuing
- [x] Admin profile endpoint (`/me`)

### Authentication and Users

- [x] Student registration (admin only)
- [x] Faculty registration (admin only)
- [x] Student login (passwordless)
- [x] Faculty login (passwordless)
- [ ] User profile endpoints
- [ ] Refresh tokens or session handling

### Items and Reports

- [ ] Item and category management
- [ ] Lost item reports
- [ ] Found item reports
- [ ] Image uploads using Multer and Cloudinary

### Claims

- [ ] Claim submission
- [ ] Claim review and verification
- [ ] Claim status management

### Frontend

- [ ] Initialize the frontend application
- [ ] Authentication pages
- [ ] Member portal
- [ ] Admin portal
- [ ] Lost and found item interfaces
- [ ] Claims and verification interfaces
- [ ] Integrate the frontend with the backend API

### Quality and Documentation

- [x] Add automated tests for admin validation (schemas and `safeParse`)
- [x] Split seed data into separate files (`departments`, `courses`, `locations`, `dummy`)
- [x] Add unit tests for the student schema
- [x] Add unit tests for the faculty schema
- [ ] Add seed data for `sections` and `categories`
- [ ] Add API tests for the student and faculty registration endpoints
- [ ] Add integration tests for the registration database transactions
- [ ] Add tests for the `auth` module and the middleware
- [ ] Add production build and start scripts
- [ ] Add deployment configuration
- [ ] Expand the API reference as endpoints are completed

## Known Limitations

- The project is under active development. Only admin registration, admin, faculty, and student login, admin profile retrieval, and admin-only student and faculty registration are implemented.
- Faculty and student login are passwordless by design and rely only on a surname and an ID number, so anyone who knows both can log in as that person.
- `authenticate` and `authorize` currently protect only the admin profile and the two member registration routes. Other routes will be protected as they are added.
- There are no refresh tokens, logout, or token revocation. A token stays valid until it expires (15 minutes by default).
- `authenticate` does not re-check the database, so changes to a user's account or role do not affect an existing token until it expires.
- Automated tests cover only the validation layer (admin, student, and faculty schemas, plus `safeParse`). Routes, the login flow, middleware, services, and repositories have no tests yet.
- There is no production build or start script. The project runs through `tsx` (`npm run dev`) only.
- There is no rate limiting or lockout on the login endpoint.
- The `claims`, `foundItems`, `items`, and `lostItems` module folders are empty.
- Cloudinary and Multer are installed or configured, but image upload is not implemented.
- The database schema is an initial version and may change. `categories` and `sections` have no seed data yet, so student registration needs `sections` rows to be added by hand, and `dummy.sql` cannot be loaded until sections exist.
- The frontend has not been started and is not part of this repository yet.

## Development Workflow

- Run backend commands from the `backend/` directory.
- Keep `.env`, credentials, `node_modules`, and compiled output (`dist/`) out of Git.
- Use clear, feature-focused commit messages.
- Update this README when the project structure, setup process, database schema, or implemented features change.

**Example commit messages**

```text
feat(users): add admin-only faculty registration
feat(auth): add authenticate and authorize middleware
fix(db): handle database connection errors
docs(readme): document @plv.edu.ph email rule and ADMIN-NNNN format
refactor(backend): move schemas into their modules
```

## License

This project is licensed under the [MIT License](backend/LICENSE).