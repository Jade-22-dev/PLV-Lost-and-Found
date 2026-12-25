# IntegrITy — Frontend

Web app for the IntegrITy Campus Lost & Found System. See the [general README](../README.md) for the project overview.

> [!NOTE]
> Under active development. The student/faculty sign-in page works, and the member portal is an early layout.

## Tech Stack

| Purpose | Technology |
| --- | --- |
| UI | React 19 |
| Language | TypeScript 6 |
| Build tool | Vite 8 |
| Styling | Tailwind CSS 4 |
| Routing | React Router 8 |
| Forms | React Hook Form |
| Icons | Lucide React |

## Getting Started

### Prerequisites

- Node.js 22.22+
- npm
- The [backend](../backend/README.md) running on `http://localhost:3000`

### Run

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The backend only accepts requests from this address.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

> [!NOTE]
> `npm run preview` serves on a different port, so API calls are blocked by the backend's CORS setting.

## API Connection

The base URL is set in `src/features/auth/services/auth.service.ts`:

```ts
const API_URL = "http://localhost:3000/api/v1/auth";
```

It is not read from an environment variable yet. The backend's default port is `5000`, so set `PORT=3000` in `backend/.env`.

## Routes

| Path | Page |
| --- | --- |
| `/`, `/login` | Student and faculty sign-in |
| `/member` | Member portal |
| `*` | Not found |

The sidebar links under `/student/...` are not built yet and show the not-found page.

## Sign-In Flow

1. The user enters a surname and school ID number.
2. An ID starting with `FAC-` is sent as `facultyNumber`. Any other ID is sent as `idNumbers`.
3. On a successful student login, the token and student details are saved in `sessionStorage`, and the app opens `/member`.

| Role | ID format | Example |
| --- | --- | --- |
| Student | `NN-NNNN` | `25-0001` |
| Faculty | `FAC-NNNN` | `FAC-0001` |

## Project Structure

```text
frontend/
├── public/                  # Favicon
└── src/
    ├── assets/images/       # PLV logo
    ├── features/
    │   ├── admin/           # Placeholder
    │   ├── auth/
    │   │   ├── components/  # Sign-in form, button, checkbox, types
    │   │   ├── pages/       # Login and Not Found
    │   │   └── services/    # API calls
    │   ├── components/ui/   # Shared UI (Sidebar)
    │   └── student/pages/   # Member dashboard
    ├── routes/              # AppRoutes
    ├── app.tsx
    ├── index.css            # Tailwind theme and custom classes
    └── main.tsx
```

## Theme

Custom colors and fonts are defined in `src/index.css`.

| Token | Value |
| --- | --- |
| `integrity-blue` | `#17378a` |
| `integrity-blue-dark` | `#1a3979` |
| `integrity-blue-hover` | `#21498f` |
| `integrity-yellow` | `#ffc62f` |
| Font | Inter |

## Known Limitations

- Faculty login does not redirect yet.
- Login errors are only logged to the console.
- "Remember me" does not save anything yet.
- `/member` is not a protected route.
- Log out returns to the login page but does not clear the saved session.
- The sidebar shows a sample name, not the signed-in user.
- The dashboard content is hidden on small screens.
- There are no automated tests.

## To Do

- [ ] Faculty redirect after login
- [ ] Show login errors on the form
- [ ] Protected routes and working logout
- [ ] Move the API URL to an environment variable
- [ ] Member portal pages
- [ ] Admin portal
