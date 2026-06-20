# Microsoft To Do Clone (React + IndexedDB)

A Microsoft To Do–inspired task manager built with React, React Router, and the
native **IndexedDB API** (no localStorage is used for task data).

## ⚠️ About the Login/Signup pages

The original prompt asked to reuse your *existing* Login/Signup pages, but no files
were attached to the request, so this project ships with newly built Login, Signup,
and Forgot Password pages styled to match the app. **Drop your real
`Login.jsx`/`Signup.jsx` into `src/pages/` and they'll work as-is** — `AuthContext`
only needs three things from whatever UI you use:

```js
const { login, signup, logout, currentUser, authLoading } = useAuth();
await login(email, password);     // throws on invalid credentials
await signup(name, email, password); // throws if email is taken
```

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL (defaults to `http://localhost:5173`).

```bash
npm run build      # production build to dist/
npm run preview    # preview the production build
```

> The dashboard wallpaper is loaded from Unsplash at runtime, so an internet
> connection is needed to see the background photo (everything else works fully
> offline once the app is loaded).

## Architecture

```
src/
├── pages/          Login, Signup, ForgotPassword, Dashboard
├── components/      Sidebar, Header, TaskInput, TaskCard, TaskList, TaskDrawer, SearchBar, Snackbar, EmptyState
├── routes/          ProtectedRoute (guards /dashboard)
├── db/              indexedDB.js — all persistence lives here
├── context/         AuthContext, TaskContext, ThemeContext, SnackbarContext
└── App.jsx          Routes: "/", "/signup", "/forgot-password", "/dashboard"
```

### Storage (IndexedDB, database `msTodoCloneDB`)

| Store        | Purpose                                                            |
|--------------|---------------------------------------------------------------------|
| `users`      | Account records (name, email, password — demo-only, not hashed)     |
| `tasks`      | Every task: title, notes, dueDate, reminder, repeat, priority, important, completed, attachments (as base64), timestamps |
| `taskLists`  | Both system lists (My Day, Important, Planned, Assigned to me, Tasks) and user-created custom lists |
| `taskGroups` | Named groups that custom lists can be nested under                  |

Task notes, reminders and attachments are stored as fields on the task record
itself rather than in separate stores — that keeps a task's data atomic and
matches how the IndexedDB indexes (`by_userId`, `by_listId`) are used to scope
every query to the signed-in user, so one account never sees another's data.

Session state (which user is currently logged in) is kept in `sessionStorage`
— not `localStorage` — and is cleared whenever the tab closes. Theme
preference (dark/light) is the one thing kept in `localStorage`, since it's a
UI setting rather than user task data.

### Notable implementation choices

- **Smart lists** (My Day, Important, Planned, Assigned to me) are computed
  filters over the `tasks` store rather than literal containers — adding a
  task while viewing one of them files the task under the general "Tasks"
  list and applies the matching flag (e.g. adding from "My Day" sets `myDay: true`).
  Adding a task from **Planned** without picking a due date defaults it to
  today's date, since Planned only ever shows tasks that have one — that way
  it shows up under both Planned and Tasks immediately.
- **Groups act as folders for lists.** "New group" and the per-group "+"
  button both use inline glass-style forms (no native `window.prompt`).
  Clicking the "+" next to a group's name creates a new list nested directly
  inside that folder via `addList(name, groupId)`.
- **Drag-and-drop** reordering uses the native HTML5 DnD API on `TaskCard`,
  persisting the new `order` field back to IndexedDB.
- **Attachments** are read via `FileReader` and stored as base64 data URLs
  directly on the task record (capped at 4MB/file) so they survive reloads
  without needing a backend.
- "Assigned to me" has no real multi-user backend (this is a local, per-browser
  app), so the list exists and filters correctly but nothing will populate it
  unless you set `assignedToMe: true` on a task yourself.

## Features implemented

- Email/password auth backed by IndexedDB, with Forgot Password flow, snackbar
  notifications, and a `ProtectedRoute` that redirects unauthenticated users to `/`.
- Full task CRUD: add, edit (inline + drawer), delete, complete/restore, mark/unmark important.
- Right-hand details drawer: title, notes, due date, reminder, repeat, attachments, created/updated timestamps.
- Search across title, notes, and due date.
- Filter bar: All tasks, Today, Planned, Important, Completed.
- Custom lists, groups with nested lists, "+ New list"/"+ New group".
- Dark/light theme toggle, glassmorphism surfaces, responsive collapsible sidebar (mobile drawer under 900px).
- Loading spinners and a dedicated empty state ("Focus on your day…") when a list has no tasks.
