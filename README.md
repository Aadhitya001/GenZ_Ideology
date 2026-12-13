# GenZ Ideology — MERN Stack Edition

Full-stack **MongoDB, Express.js, React (Vite + Tailwind CSS), Node.js** application for **GenZ Ideology** (*From Conversation to Creation | From Ideas to Innovation*).

## Project Structure

- `server/` — Express API, Mongoose schemas (`SiteSettings`, `Service`, `Program`, `Career`, `Certificate`, `Inquiry`), JWT authentication, bcryptjs password hashing, and automatic factory seeding.
- `client/` — React 18 + Vite + Tailwind CSS editorial-luxury frontend with starfield constellation canvas, interactive 3-tier Creation Engine, public QR certificate verification (`#verify=GZI-2026-1001`), `1600×1100` PNG certificate export, and 7-tab Admin CMS Studio.
- `index.html` — Original standalone single-file version preserved at workspace root.

## Prerequisites

- Node.js 18+ (verified on v24.12.0)
- MongoDB running locally (`mongodb://127.0.0.1:27017/genz_ideology`) or a MongoDB Atlas URI in `server/.env`.

## Quick Start

1. Install root, server, and client dependencies:
   ```bash
   npm install
   npm run install:all
   ```
2. Configure environment variables in `server/.env` (pre-created from `server/.env.example`):
   - `PORT=5000`
   - `MONGO_URI=mongodb://127.0.0.1:27017/genz_ideology`
   - `JWT_SECRET=...`
3. Start both Express API (`:5000`) and Vite React app (`:5173`) concurrently:
   ```bash
   npm run dev
   ```
4. Production build:
   ```bash
   npm run build
   npm start
   ```
   Express automatically serves `client/dist/` when built.

## Default Admin Credentials

- **Username:** `admin`
- **Password:** `genz@2026`
- Sample seeded Certificate ID: `GZI-2026-1001`
