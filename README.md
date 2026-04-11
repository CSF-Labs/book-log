# Book Log

A simple, elegant book tracking application built with Vue 3, Fastify, and SQLite. Track your reading progress, rate books, and keep a personal library organized.

## Features

- **Add & track books** — Record title, author, completion date, rating, page count, and genre
- **Edit & manage** — Update book details or remove entries from your library
- **Rate books** — 5-star rating system for your reading preferences
- **Real-time sorting** — Books sorted by newest completion date first, with unfinished books at the bottom
- **Dark mode** — Automatic light/dark theme following your OS preference
- **Responsive design** — Built with Vuetify for a polished, accessible UI

## Tech Stack

### Frontend
- **Vue 3** — Modern JavaScript framework
- **Vuetify 4** — Material Design component library
- **Vite** — Lightning-fast build tool
- **TypeScript** — Type-safe development
- **Pinia** — State management
- **Vitest + Playwright** — Unit and E2E testing

### Backend
- **Fastify** — High-performance Node.js framework
- **SQLite** — Lightweight, file-based database

## Getting Started

### Prerequisites
- Node.js 20+ (or 22+, or 24+)
- npm (comes with Node)

### Installation

Clone the repository and install dependencies for both frontend and backend:

```bash
# Install frontend dependencies
cd client
npm install

# In a separate terminal, install backend dependencies
cd server
npm install
```

### Running the App

Start the backend server and frontend dev server in separate terminals:

**Terminal 1 — Backend (port 4040)**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend (port 5173)**
```bash
cd client
npm run dev
```

Then open your browser to **http://localhost:5173**

## Development

### Available Scripts

**Frontend** (from `client/` directory):
- `npm run dev` — Start Vite dev server
- `npm run build` — Build for production
- `npm run type-check` — Run TypeScript type checking
- `npm run test:unit` — Run unit tests (Vitest)
- `npm run test:e2e` — Run end-to-end tests (Playwright)
- `npm run lint` — Lint and fix code (ESLint + Oxlint)

**Backend** (from `server/` directory):
- `npm run dev` — Start Fastify dev server with auto-reload

### API Endpoints

The backend exposes a RESTful API:

- `GET /api/books` — Fetch all books
- `POST /api/books` — Add a new book
- `PATCH /api/books/:id` — Update a book
- `DELETE /api/books/:id` — Delete a book
- `DELETE /api/test-reset` — Reset database (testing only)

### Project Structure

```
book-log/
├── client/                 # Vue 3 frontend
│   ├── src/
│   │   ├── components/     # Reusable Vue components
│   │   ├── stores/         # Pinia state management
│   │   ├── plugins/        # Vue plugins (Vuetify)
│   │   ├── App.vue         # Root component
│   │   └── main.ts         # App bootstrap
│   ├── e2e/                # Playwright E2E tests
│   ├── vite.config.ts      # Vite configuration
│   └── package.json
└── server/                 # Fastify backend
    ├── src/
    │   ├── app.js          # Fastify app setup
    │   └── db.js           # Database initialization
    ├── data.db             # SQLite database file (created at runtime)
    └── package.json
```

## Testing

**Run unit tests:**
```bash
cd client
npm run test:unit
```

**Run E2E tests:**
```bash
cd client
npm run test:e2e
```

**Run all checks (type, lint, tests, build):**
```bash
cd client
npm run build  # includes type-check, lint, and build-only
```

## Browser Support

Modern browsers (Chrome, Firefox, Safari, Edge). The app uses ES2020+ features and requires JavaScript to be enabled.

## License

MIT
