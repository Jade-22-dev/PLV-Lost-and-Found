# IntegrITy — Campus Lost & Found System

![Node.js](https://img.shields.io/badge/Node.js-22.22%2B-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)
![Status](https://img.shields.io/badge/status-in%20development-orange)

**IntegrITy** is a Campus Lost & Found System for Pamantasan ng Lungsod ng Valenzuela (PLV). It aims to give students, faculty, and administrators one place to report lost items, log found items, and manage item claims.

> [!NOTE]
> This project is **under active development**. Authentication and member registration work on the backend. The frontend currently has the student/faculty sign-in page and an early member portal. Lost items, found items, and claims are not built yet.

## Documentation

| Document | What it covers |
| --- | --- |
| [Backend README](backend/README.md) | API setup, database, environment variables, endpoints |
| [Frontend README](frontend/README.md) | Web app setup, routes, project structure |

## Current Status

| Area | Backend | Frontend |
| --- | --- | --- |
| Student login | Done | Done |
| Faculty login | Done | Form submits; no redirect yet |
| Admin registration, login, profile | Done | Not started |
| Student and faculty registration | Done | Not started |
| Member portal | — | Layout and sidebar only |
| Lost and found reports | Database tables only | Not started |
| Claims | Database tables only | Not started |
| Image uploads | Configured, not used | Not started |

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router 8, React Hook Form |
| Backend | Node.js, TypeScript, Express 5, Zod |
| Database | MySQL 8 |
| Authentication | JSON Web Tokens, bcrypt (admin passwords) |

## How It Fits Together

```text
Browser  →  Frontend (Vite, :5173)  →  Backend API (Express, :3000)  →  MySQL
```

## Quick Start

**Requirements:** Node.js 22.22+, npm, MySQL 8.0.16+

```bash
git clone https://github.com/Jade-22-dev/PLV-Lost-and-Found.git
cd PLV-Lost-and-Found
```

**1. Backend**

Set up the database and `backend/.env` by following the [Backend README](backend/README.md#getting-started). Then:

```bash
cd backend
npm install
npm run dev
```

**2. Frontend** (in a second terminal, from the project root)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

> [!IMPORTANT]
> The frontend calls the API at `http://localhost:3000`, but the backend defaults to port `5000`. Set `PORT=3000` in `backend/.env`.

## Repository Structure

```text
PLV-Lost-and-Found/
├── backend/     # REST API and database scripts
├── frontend/    # React web app
└── README.md
```

## User Roles

| Role | How they sign in | How the account is created |
| --- | --- | --- |
| Admin | Email, admin number, password | Self-registration with a pre-approved admin number |
| Faculty | Surname and faculty number | Created by an admin |
| Student | Surname and student number | Created by an admin |

Student and faculty login is passwordless by design. Anyone who knows both values can sign in as that person.

## Roadmap

- [x] Database schema and backend foundation
- [x] Authentication and role-based authorization
- [x] Admin-managed student and faculty registration
- [x] Student and faculty sign-in page
- [ ] Faculty redirect and protected routes in the frontend
- [ ] Admin portal
- [ ] Lost and found reports
- [ ] Claims and verification
- [ ] Image uploads
- [ ] Deployment

## License

Licensed under the [MIT License](backend/LICENSE).
