# IntegrITy — Campus Lost & Found System

![Node.js](https://img.shields.io/badge/Node.js-22.18%2B-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)
![Status](https://img.shields.io/badge/status-in%20development-orange)

**IntegrITy** is a Campus Lost & Found System developed for Pamantasan ng Lungsod ng Valenzuela (PLV). It aims to give students, faculty, and administrators one centralized place to report lost items, log found items, and manage item claims.

> [!NOTE]
> **Project status: under active development.** The database schema, backend skeleton, and **admin authentication and authorization** are in place. Two API endpoints are working: admin registration and admin login. The authentication and authorization middleware is written but not attached to any route yet, and the other backend modules (items, reports, claims, students, faculty) are empty placeholders. This repository currently contains the backend only; a `frontend/` directory will be added when frontend development starts.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Authentication and Authorization](#authentication-and-authorization)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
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
- Relational schema of 15 tables, with seed data for departments, courses, and a sample admin number
- Admin registration restricted to pre-approved admin numbers
- Admin login using email, admin number, and password
- Password hashing and verification with bcrypt (12 salt rounds)
- JWT access tokens (HS256) with a configurable expiry
- `authenticate` middleware that verifies the Bearer token and attaches `req.user`
- `authorize` middleware for role-based access control (`ADMIN`, `FACULTY`, `STUDENT`)
- Transactional registration: the admin number is claimed first, then the user and admin records are created, and everything rolls back together on failure
- Request validation with Zod and a consistent error response format
- Centralized error-handling and 404 middleware
- Modular, feature-based project structure
- Automated tests (Node's built-in test runner) for admin registration and login validation, and for the `safeParse` helper

**Scaffolded (not usable yet)**

- `authenticate` and `authorize` are not attached to any route yet, so no endpoint is currently protected
- Member (student and faculty) registration and login schemas
- `USER_ROLE` constants (`constants/userRoles.ts`), defined but not imported anywhere yet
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
| Routes | Define endpoints and connect them to controller handlers (and, later, to middleware) |
| Controller | Validate the request body (Zod) and send the HTTP response |
| Service | Apply business rules (for example, admin-number checks, password hashing, and token signing) |
| Repository | Run SQL queries and transactions against MySQL |

Errors are thrown as `AppError` instances and turned into JSON responses by the error-handling middleware. Express 5 forwards errors from async handlers automatically, so controllers do not need `try/catch`.

The `admin` module (registration) and the `auth` module (login) follow this full flow so far.

### Route Mounting

| Prefix | Router | Purpose |
| --- | --- | --- |
| `/api/v1/admin` | `modules/admin/admin.routes.ts` | Admin registration |
| `/api/v1/auth` | `modules/auth/auth.routes.ts` | Login (admin only for now) |

## Authentication and Authorization

Authentication currently supports **admins only**. Students and faculty are not supported yet.

### Login Flow

```text
POST /api/v1/auth/login
  → validate body (email, idNumbers, passwords)
  → find the user by email + admin number (users JOIN admins)
  → compare the password with the stored bcrypt hash
  → sign a JWT with { id, role }
  → return { token, admin }
```

Design notes:

- A wrong email, a wrong admin number, and a wrong password all return the same `401 INVALID_CREDENTIALS` response, so the API does not reveal which part was wrong.
- If no matching user is found, the service still runs `bcrypt.compare` against a dummy hash. This keeps the response time similar whether or not the account exists.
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

`authorize` must run after `authenticate`. Example of protecting a route (no route uses this yet):

```ts
import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";

router.get("/me", authenticate, authorize("ADMIN"), getAdminProfile);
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

**3. Create the database**

From inside `backend/`, run the schema script:

```bash
mysql -u <your-username> -p -e "source database/schema.sql"
```

You can also open and run `database/schema.sql` in MySQL Workbench or another MySQL client.

> [!WARNING]
> The schema starts with `DROP DATABASE IF EXISTS plvIntegrity;`. Running it deletes the existing `plvIntegrity` database and recreates it. Back up any important data first.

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

Register the sample admin, then log in:

```bash
curl -X POST http://localhost:5000/api/v1/admin/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Juan","surname":"Dela Cruz","idNumbers":"ADMIN-0001","department":"CEIT","email":"juan.delacruz@example.com","passwords":"StrongPass123"}'

curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"juan.delacruz@example.com","idNumbers":"ADMIN-0001","passwords":"StrongPass123"}'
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

## Project Structure

```text
PLV-Lost-and-Found/
├── backend/
│   ├── database/
│   │   └── schema.sql                # Tables and seed data
│   ├── src/
│   │   ├── config/
│   │   │   ├── cloudinary.ts         # Cloudinary client setup
│   │   │   └── db.ts                 # MySQL connection pool
│   │   ├── constants/
│   │   │   └── userRoles.ts          # USER_ROLE constants (not used yet)
│   │   ├── middlewares/
│   │   │   ├── authenticate.ts       # Verifies the Bearer JWT, sets req.user
│   │   │   ├── authorize.ts          # Role-based access check
│   │   │   ├── errorhandler.ts       # Centralized error responses
│   │   │   └── notFound.ts           # 404 handler
│   │   ├── modules/
│   │   │   ├── admin/                # Admin registration
│   │   │   │   ├── tests/
│   │   │   │   │   └── admin.test.ts # Validation tests (admin login/register, safeParse)
│   │   │   │   ├── types/
│   │   │   │   │   └── admin.type.ts
│   │   │   │   ├── admin.controller.ts
│   │   │   │   ├── admin.repository.ts
│   │   │   │   ├── admin.routes.ts
│   │   │   │   └── admin.service.ts
│   │   │   ├── auth/                 # Admin login
│   │   │   │   ├── types/
│   │   │   │   │   ├── admin.type.ts
│   │   │   │   │   └── roles.type.ts # userRoles and TokenPayload types
│   │   │   │   ├── auth.controller.ts
│   │   │   │   ├── auth.repository.ts
│   │   │   │   ├── auth.routes.ts
│   │   │   │   └── auth.service.ts
│   │   │   ├── claims/               # Placeholder (empty)
│   │   │   ├── faculty/              # Placeholder (empty)
│   │   │   ├── foundItems/           # Placeholder (empty)
│   │   │   ├── items/                # Placeholder (empty)
│   │   │   ├── lostItems/            # Placeholder (empty)
│   │   │   └── student/              # Placeholder (empty)
│   │   ├── schemas/
│   │   │   ├── admin.schema.ts       # Admin register/login schemas
│   │   │   └── member.schema.ts      # Member register/login schemas (not used yet)
│   │   ├── types/
│   │   │   └── express.d.ts          # Adds req.user to Express's Request type
│   │   ├── utils/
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
| `modules/admin/` | Registration implemented and routed; validation tests in `tests/` |
| `modules/auth/` | Admin login implemented and routed |
| `modules/claims/`, `faculty/`, `foundItems/`, `items/`, `lostItems/`, `student/` | Empty placeholders |
| `schemas/` | Admin schemas in use; member schemas defined but not used by any route yet |
| `middlewares/` | Error handler and 404 handler in use; `authenticate` and `authorize` implemented but not attached to any route yet |
| `utils/` | `AppError`, `safeParse`, and `jwt` in use |
| `constants/` | `USER_ROLE` defined, not imported anywhere yet |
| `config/` | `db.ts` in use; `cloudinary.ts` configured but not imported anywhere yet |

## Database

| Setting | Value |
| --- | --- |
| Database name | `plvIntegrity` |
| Character set | `utf8mb4` |
| Collation | `utf8mb4_unicode_ci` |
| Schema file | `backend/database/schema.sql` |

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

- `users` is the base table for Member, Admin, and Faculty accounts. `user_role` is restricted by a `CHECK` constraint, `email` is unique, and `department_id` is optional.
- `students`, `faculties`, and `admins` each extend `users` one-to-one through a unique `user_id` foreign key.
- `admins` stores the admin's `id_number` and `password_hash`. Admin login joins `users` and `admins` on `user_id`.
- `students` reference both a course and a section. Sections belong to courses, and courses belong to departments.
- `allowed_admin_numbers` stores the pre-approved admin numbers. `is_registered` is set to true once an admin registers with that number.
- `items` holds the common item information. `lost_items` and `found_items` hold report-specific details and link to an item, the reporting user, and a location. A `lost_items` row is unique per item.
- `item_images` stores image URLs and Cloudinary public IDs, with an `is_primary` flag.
- `claims` connects a found item with the user claiming it and tracks the claim status, contact number, date filed, and date returned.
- Foreign keys mostly use `ON DELETE CASCADE`. The exception is `users.department_id`, which uses `ON DELETE SET NULL`.
- Other `CHECK` constraints: `staff_type` (`Academic`, `Non-Academic`) and `item_condition` (`Good`, `Damage`, `Scratched`).

### Seed Data

Running `schema.sql` also inserts:

- 5 departments: CEIT, COED, CABA, CAS, CPAG
- 17 courses across those departments
- 1 sample admin number: `ADMIN-0001` (Juan Dela Cruz)

`locations`, `categories`, and `sections` are not seeded yet. Replace the sample admin number with real pre-approved numbers before real use.

## API Reference

**Base URL:** `http://localhost:5000/api/v1` (with the default `PORT`)

Requests and responses use JSON. Successful responses are wrapped in `{ "data": ... }`.

| Method | Endpoint | Description | Auth | Status |
| --- | --- | --- | --- | --- |
| `POST` | `/admin/register` | Register an admin account | Public | Available |
| `POST` | `/auth/login` | Log in as an admin and receive a token | Public | Available |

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
  "email": "juan.delacruz@example.com",
  "passwords": "StrongPass123"
}
```

| Field | Rules |
| --- | --- |
| `firstName` | String, trimmed, 2 to 20 characters |
| `surname` | String, trimmed, 2 to 20 characters |
| `idNumbers` | String, trimmed, up to 11 characters; must exist in `allowed_admin_numbers` and not be registered yet |
| `department` | One of `CEIT`, `COED`, `CABA`, `CAS`, `CPAG` |
| `email` | Valid email, trimmed and lowercased, up to 255 characters; must be unique |
| `passwords` | String, trimmed, 8 to 40 characters; stored as a bcrypt hash |

**Success response: `201 Created`**

```json
{
  "data": {
    "id": 1,
    "user_role": "ADMIN",
    "firstname": "Juan",
    "lastname": "Dela Cruz",
    "create_at": "2026-12-06 12:00:00"
  }
}
```

### Log In as an Admin

`POST /api/v1/auth/login`

Verifies an admin's credentials and returns a JWT access token.

**Request body**

```json
{
  "email": "juan.delacruz@example.com",
  "idNumbers": "ADMIN-0001",
  "passwords": "StrongPass123"
}
```

| Field | Rules |
| --- | --- |
| `email` | Valid email, trimmed and lowercased, up to 255 characters |
| `idNumbers` | String, trimmed, up to 11 characters; the admin number used at registration |
| `passwords` | String, trimmed, 8 to 40 characters |

**Success response: `200 OK`**

```json
{
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "admin": {
      "id": 1,
      "department": 1,
      "first_name": "Juan",
      "last_name": "Dela Cruz",
      "email": "juan.delacruz@example.com",
      "role": "ADMIN"
    }
  }
}
```

| Field | Description |
| --- | --- |
| `token` | JWT to send as `Authorization: Bearer <token>`. Expires after `JWT_EXPIRES` |
| `admin.id` | The user's ID (`users.user_id`) |
| `admin.department` | The department ID (`users.department_id`) |
| `admin.first_name` | First name |
| `admin.last_name` | Last name |
| `admin.email` | Email address |
| `admin.role` | Always `ADMIN` for now |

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
| 400 | `VALIDATION_ERROR` | The request body fails schema validation |
| 400 | `INVALID_ADMIN_NUMBER` | The admin number is not pre-approved or is already registered |
| 400 | `INVALID_DEPARTMENT_ID` | The department does not exist in the database |
| 400 | `INVALID JSON` | The request body is not valid JSON |
| 401 | `INVALID_CREDENTIALS` | Login failed: the email, admin number, or password is wrong |
| 401 | `UNAUTHORIZED` | A protected route was called without a `Bearer` token in the `Authorization` header |
| 401 | `INVALID_TOKEN` | The token is malformed, has a bad signature, or has an invalid payload |
| 401 | `TOKEN_EXPIRED` | The token has expired |
| 403 | `FORBIDDEN` | The user's role is not allowed to access the route |
| 404 | `ROUTE_NOT_FOUND` | The requested route does not exist |
| 409 | `EMAIL_TAKEN` | A duplicate-entry database error occurred (for example, the email is already registered) |
| 500 | `INTERNAL_ERROR` | Unexpected server error (including a missing `JWT_SECRET`) |

The `UNAUTHORIZED`, `INVALID_TOKEN`, `TOKEN_EXPIRED`, and `FORBIDDEN` errors come from the middleware, so no endpoint returns them yet.

## Roadmap

### Backend Foundation

- [x] Create backend project structure
- [x] Set up Express and TypeScript
- [x] Configure environment variables
- [x] Set up the MySQL connection
- [x] Create the initial relational database schema
- [x] Add centralized error handling and Zod validation helper
- [x] Add authentication and authorization middleware (`authenticate`, `authorize`)
- [ ] Apply `authenticate` and `authorize` to the routes as they are added

### Admin

- [x] Admin registration
- [x] Admin login and password verification
- [x] JWT issuing
- [ ] Admin profile endpoint (`/me`)

### Authentication and Users

- [ ] Member (student) registration and login
- [ ] Faculty registration and login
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
- [ ] Add integration tests for the API endpoints and the registration transaction
- [ ] Add tests for the `auth` module and the middleware
- [ ] Add production build and start scripts
- [ ] Add deployment configuration
- [ ] Expand the API reference as endpoints are completed

## Known Limitations

- The project is under active development, and only admin registration and admin login are live.
- Authentication and authorization work for admins only. Students and faculty cannot register or log in yet.
- `authenticate` and `authorize` are implemented but not attached to any route yet. They will be applied when the other routes are added, so no endpoint is protected for now.
- There are no refresh tokens, logout, or token revocation. A token stays valid until it expires (15 minutes by default).
- `authenticate` does not re-check the database, so changes to a user's account or role do not affect an existing token until it expires.
- Automated tests only cover admin input validation and `safeParse`. The service, repository, login flow, and middleware have no tests yet, and there is no production build or start script.
- There is no rate limiting or lockout on the login endpoint.
- The `claims`, `faculty`, `foundItems`, `items`, `lostItems`, and `student` module folders are empty.
- Member schemas exist but are not connected to any route.
- Cloudinary and Multer are installed or configured, but image upload is not implemented.
- The database schema is an initial version and may change. `locations`, `categories`, and `sections` have no seed data yet.
- The frontend has not been started and is not part of this repository yet.

## Development Workflow

- Run backend commands from the `backend/` directory.
- Keep `.env`, credentials, and `node_modules` out of Git.
- Use clear, feature-focused commit messages.
- Update this README when the project structure, setup process, database schema, or implemented features change.

**Example commit messages**

```text
feat(auth): implement admin login and JWT issuing
feat(auth): add authenticate and authorize middleware
fix(db): handle database connection errors
docs(readme): document admin authentication and authorization
refactor(backend): organize shared utilities
```

## License

This project is licensed under the [MIT License](backend/LICENSE).
