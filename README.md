# language-of-computation-week6-assignment-frontend

The frontend of a small library application for Module 6 of MSAI-5523: **books, members, and loans**. Built with **React** and **Vite**.

It talks to the backend, [language-of-computation-week6-assignment-backend](https://github.com/coltping/language-of-computation-week6-assignment-backend) (FastAPI + PostgreSQL in Docker), at `http://localhost:8000`. What the backend can do is described at <http://localhost:8000/openapi.json> (or interactively at <http://localhost:8000/docs>).

**Partner:** I lost my teammate, so Claude (Anthropic's AI assistant) played the role of my partner for this assignment.

## Folder layout

Clone the backend **next to** this repository, never inside it:

```
language-of-computation/
├── week6-assignment-backend/    ← backend (FastAPI + PostgreSQL)
└── week6-assignment-frontend/   ← this repository
```

## Run it (Mac or Windows)

1. Start the backend, following its README (in short: Docker Desktop running, then `docker compose up --build -d` in the backend folder). Check <http://localhost:8000/health>.
2. In this folder, install the packages once (needs [Node.js](https://nodejs.org) 20 or newer):

   ```sh
   npm install
   ```

3. Start the frontend:

   ```sh
   npm run dev
   ```

4. Open <http://localhost:5173>.

If the backend runs at another address, create a file `.env.local` containing `VITE_API_URL=http://that-address` and restart `npm run dev`.

## Files

| File | Purpose |
| --- | --- |
| `src/api.js` | Every call to the backend |
| `src/App.jsx` | Header, tabs, counts |
| `src/pages/BooksPage.jsx` | Browse and search books, lend a book |
| `src/pages/MembersPage.jsx` | List, add, edit, delete members |
| `src/pages/LoansPage.jsx` | Active, overdue, returned loans; return a book |
| `src/index.css` | Styles |
