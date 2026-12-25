# IntegrITy — Backend

REST API for the IntegrITy Campus Lost & Found System. See the [general README](../README.md) for the project overview.

> [!NOTE]
> Under active development. Authentication, authorization, and member registration work. The `items`, `lostItems`, `foundItems`, and `claims` modules are empty placeholders.

## Contents

- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Scripts and Testing](#scripts-and-testing)
- [Architecture](#architecture)
- [Database](#database)
- [Authentication](#authentication)
- [API Reference](#api-reference)
- [Known Limitations](#known-limitations)

## Tech Stack

| Purpose | Technology |
| --- | --- |
| Runtime | Node.js (ES Modules) |
| Language | TypeScript 5.9 |
| Framework | Express 5 |
| Database | MySQL 8 with `mysql2` |
| Validation | Zod 4 |
| Security | bcrypt, `jsonwebtoken` (HS256), `cors` |
| Uploads | Multer and Cloudinary (not used yet) |
| Tooling | tsx, ESLint 10, typescript-eslint |

## Getting Started

### Prerequisites

- Node.js 22.18+
- npm
- MySQL 8.0.16+ (older versions do not enforce `CHECK` constraints)

### 1. Install

```bash
cd backend
npm install
```

### 2. Create the database

> [!WARNING]
> The schema script starts with `DROP DATABASE IF EXISTS plvIntegrity;`. It deletes any existing database with that name.

Run these in order, since `courses.sql` depends on `departments.sql`:

```bash
mysql -u <username> -p < database/schema/plvIntegrity.sql
mysql -u <username> -p plvIntegrity < database/seeds/departments.sql
mysql -u <username> -p plvIntegrity < database/seeds/courses.sql
mysql -u <username> -p plvIntegrity < database/seeds/locations.sql
```

### 3. Configure

Create `backend/.env` (see [Environment Variables](#environment-variables)). To generate a `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 4. Run

```bash
npm run dev
```

Expected output:

```text
Database is connected
Server is running on PORT 3000
```

### 5. Add test data

Admin registration needs a pre-approved admin number, and student registration needs a section. There is no seed file for sections yet.

```sql
INSERT INTO allowed_admin_numbers (admin_number, full_name) VALUES ('ADMIN-0001', 'Juan Dela Cruz');
INSERT INTO sections (course_id, section_name) VALUES (1, '2-1');
```

Then register an admin:

```bash
curl -X POST http://localhost:3000/api/v1/admin/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Juan","surname":"Dela Cruz","idNumbers":"ADMIN-0001","department":"CEIT","email":"juan.delacruz@plv.edu.ph","passwords":"StrongPass123"}'
```

## Environment Variables

```env
# Server
PORT=3000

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
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_SECRET_KEY=
```

| Variable | Required | Default |
| --- | --- | --- |
| `PORT` | No | `5000` (use `3000` to match the frontend) |
| `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Yes | — |
| `DB_PORT` | No | `3306` |
| `JWT_SECRET` | Yes | — |
| `JWT_EXPIRES` | No | `15mins` |
| `CLOUDINARY_*` | Not yet | — |

Never commit `.env`.

## Scripts and Testing

| Command | Description |
| --- | --- |
| `npm run dev` | Start the server with auto-restart |
| `npm test` | Run tests with Node's test runner |
| `npx tsc --noEmit` | Type-check |
| `npx eslint .` | Lint |

Current tests cover the admin, student, and faculty validation schemas and the `safeParse` helper. They do not need a database.

## Architecture

Each feature lives in `src/modules/<feature>/`:

```text
Request → Routes → Controller → Service → Repository → MySQL
```

| Layer | Responsibility |
| --- | --- |
| Routes | Define endpoints and attach middleware |
| Controller | Validate input and send the response |
| Service | Business rules |
| Repository | SQL queries and transactions |

Modules keep their own `schemas/`, `types/`, and `tests/`.

```text
backend/
├── database/
│   ├── schema/          # plvIntegrity.sql
│   └── seeds/           # departments, courses, locations, dummy
└── src/
    ├── config/          # Database and Cloudinary setup
    ├── constants/       # User roles
    ├── middlewares/     # authenticate, authorize, errors, 404
    ├── modules/
    │   ├── admin/       # Admin registration and profile
    │   ├── auth/        # Login for all roles
    │   ├── users/       # Student and faculty registration
    │   └── claims, foundItems, items, lostItems  (empty)
    ├── types/           # Express type extensions
    ├── utils/           # AppError, jwt, safeParse, validators
    ├── app.ts           # Express app and routes
    └── server.ts        # Entry point
```

CORS allows requests from `http://localhost:5173` only.

## Database

`plvIntegrity` has 15 tables:

| Group | Tables |
| --- | --- |
| Academic | `departments`, `courses`, `sections` |
| Users | `users`, `students`, `faculties`, `admins`, `allowed_admin_numbers` |
| Inventory | `categories`, `items`, `item_images` |
| Reports | `lost_items`, `found_items` |
| Claims | `claims` |
| Locations | `locations` |

`users` is the base table. `students`, `faculties`, and `admins` extend it one-to-one. Only `admins` stores a password hash.

`database/seeds/dummy.sql` is optional sample data (15 students, 5 faculty, 9 admin numbers). It expects an empty `users` table and section IDs 1 to 50 to exist first.

## Authentication

All roles log in through `POST /api/v1/auth/login`. The ID prefix selects the flow:

| Identifier | Flow | Body |
| --- | --- | --- |
| Starts with `ADMIN` | Admin | `email`, `idNumbers`, `passwords` |
| Starts with `FAC` | Faculty | `surname`, `facultyNumber` |
| Anything else | Student | `surname`, `idNumbers` |

Send the returned token on protected routes:

```http
Authorization: Bearer <token>
```

- `authenticate` verifies the token and sets `req.user`.
- `authorize(...roles)` checks the role. It must run after `authenticate`.
- Tokens expire after `JWT_EXPIRES`. There are no refresh tokens yet.

## API Reference

**Base URL:** `http://localhost:3000/api/v1`

Successful responses are wrapped in `{ "data": ... }`.

| Method | Endpoint | Description | Access |
| --- | --- | --- | --- |
| `POST` | `/admin/register` | Register an admin | Public |
| `POST` | `/auth/login` | Log in (all roles) | Public |
| `GET` | `/admin/me` | Admin profile | Admin |
| `POST` | `/member/students/register` | Register a student | Admin |
| `POST` | `/member/faculties/register` | Register a faculty member | Admin |

### Field Rules

| Field | Rule |
| --- | --- |
| `firstName`, `surname` | 2 to 20 characters |
| `email` | Must end in `@plv.edu.ph` |
| `passwords` | 8 to 40 characters |
| `department` | `CEIT`, `COED`, `CABA`, `CAS`, `CPAG` |
| Admin `idNumbers` | `ADMIN-NNNN` |
| Student `idNumbers` | `NN-NNNN` |
| `facultyNumber` | `FAC-NNNN` |
| `course` | A course code from `courses.sql` under the chosen department |
| `section` | 3 to 4 characters; must exist for the course |
| `staffType` | `Academic` or `Non-Academic` |

### Request Bodies

**Admin registration**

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

**Student registration**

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

**Faculty registration**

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

### Login Response

The user object key matches the role: `admin`, `faculty`, or `student`.

```json
{
  "data": {
    "token": "<jwt>",
    "student": {
      "id": 21,
      "role": "STUDENT",
      "firstName": "Juan",
      "lastName": "Luna",
      "idNumber": "26-0101",
      "email": "juan.luna@plv.edu.ph",
      "profile": {
        "department": { "departmentId": 1, "departmentCode": "CEIT", "departmentName": "College of Engineering and Information Technology" },
        "course": { "courseId": 1, "courseCode": "BSIT" },
        "section": { "sectionId": 1, "sectionName": "2-1" }
      }
    }
  }
}
```


### Errors

```json
{ "error": { "code": "ERROR_CODE", "message": "Human-readable message" } }
```

| Status | Codes |
| --- | --- |
| 400 | `VALIDATION_ERROR`, `INVALID_JSON`, `INVALID_ID`, `INVALID_ADMIN_NUMBER`, `INVALID_DEPARTMENT`, `INVALID_COURSE_CODE`, `INVALID_SECTION` |
| 401 | `INVALID_CREDENTIALS`, `UNAUTHORIZED`, `INVALID_TOKEN`, `TOKEN_EXPIRED` |
| 403 | `FORBIDDEN` |
| 404 | `ADMIN_NOT_FOUND`, `ROUTE_NOT_FOUND` |
| 409 | `DUPLICATE_ENTRY` |
| 500 | `INTERNAL_ERROR` |

## Known Limitations

- Student and faculty login is passwordless, so a surname and ID number are enough to sign in.
- No rate limiting, logout, refresh tokens, or token revocation.
- `authenticate` does not re-check the database, so account changes apply only after the token expires.
- No tests yet for routes, services, repositories, or middleware.
- No production build or start script.
- No seed data for `sections` or `categories`.

## License

[MIT](LICENSE)
