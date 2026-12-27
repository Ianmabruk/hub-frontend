# The Hub — Driver Frontend

The Hub driver app and admin dashboard, built with React, TypeScript, Vite, Tailwind CSS, and Framer Motion.

## Requirements

- Node.js 18+
- The Hub Flask API running locally at `http://localhost:5000` (or configure `VITE_API_BASE_URL`)

## Run locally

```bash
npm install
npm run dev
```

Vite serves the frontend at `http://localhost:5173` and proxies `/api` requests to the Flask API. For a different API host, set `VITE_API_BASE_URL` to its API prefix, such as `https://api.example.com/api`.

## Checks

```bash
npm run build
npm test
```

Private service credentials belong in the backend's `.env`, never in frontend environment variables or browser code. Browser-exposed values such as a Google Maps JavaScript API key must be restricted for their intended origins and APIs.
