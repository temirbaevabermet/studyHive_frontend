# StudyHive Frontend

React + Vite frontend for the StudyHive platform.

## Tech Stack

- **React 18** + **Vite** — fast dev server with HMR
- **TailwindCSS** — utility-first styling with custom purple palette
- **React Router v6** — client-side routing
- **TanStack Query v5** — server state, caching, mutations
- **Axios** — HTTP client with JWT interceptors
- **Zustand** — lightweight auth state
- **React Hook Form** — form management
- **date-fns** — date formatting
- **Lucide React** — icons

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server (proxies /api → localhost:8080)
npm run dev

# Build for production
npm run build
```

## Project Structure

```
src/
├── api/
│   ├── client.js       # Axios instance with JWT interceptor
│   └── services.js     # All API endpoints (auth, notes, groups, sessions, comments, ratings)
├── components/
│   ├── layout/
│   │   └── Layout.jsx  # Sidebar nav + mobile bottom nav
│   └── ui/
│       ├── index.jsx           # Spinner, Modal, SearchBar, StarRating, etc.
│       └── CommentSection.jsx  # Reusable comment thread
├── pages/
│   ├── LoginPage.jsx
│   ├── RegisterPage.jsx
│   ├── DashboardPage.jsx
│   ├── NotesPage.jsx
│   ├── NoteDetailPage.jsx
│   ├── GroupsPage.jsx
│   ├── GroupDetailPage.jsx
│   ├── SessionsPage.jsx
│   ├── SessionDetailPage.jsx
│   └── ProfilePage.jsx
├── store/
│   └── authStore.js    # Zustand store for auth (token + user)
└── App.jsx             # Routes + PrivateRoute guard
```

## Backend Connection

The Vite dev server proxies all `/api/*` requests to `http://localhost:8080`.
Set `VITE_API_BASE` env variable to change the backend URL for production builds.

## API Endpoints Used

| Feature | Endpoints |
|---------|-----------|
| Auth | POST /api/auth/register, /api/auth/login |
| Users | GET/PUT /api/users/me, GET /api/users/:id |
| Notes | GET/POST /api/notes, GET/DELETE /api/notes/:id, GET /api/notes/:id/download |
| Groups | CRUD /api/groups/:id, POST/DELETE /api/groups/:id/join\|leave, GET /api/groups/:id/members |
| Sessions | CRUD /api/sessions/:id, POST/DELETE /api/sessions/:id/join\|leave, GET /api/sessions/:id/participants |
| Comments | GET/POST /api/comments, PUT/DELETE /api/comments/:id |
| Ratings | GET/POST /api/ratings, GET /api/ratings/average, PUT/DELETE /api/ratings/:id |
