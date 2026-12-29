# Driver's Hub
The Driver's Hub web application and admin dashboard, built with React, TypeScript, Vite, Tailwind CSS, and Framer Motion.

## Requirements

- Node.js 18+
- The Driver's Hub Flask API running locally at `http://localhost:5000` (or configure `VITE_API_BASE_URL`)

## Run locally

```bash
npm install
npm run dev
```

Vite serves the frontend at `http://localhost:5173` and proxies `/api` requests to the Flask API. To use a different API host, set `VITE_API_BASE_URL` to its API prefix, such as `https://api.example.com/api`.

## Production

Build the static site with `npm run build`. The Netlify redirect proxies `/api/*` to the Flask API, so `VITE_API_BASE_URL` is not required for that deployment. Google Places, route quotes, and current-location lookup go through the backend; the frontend receives no Google API key and does not load the Maps JavaScript SDK. Parcel route previews use Leaflet and OpenStreetMap tiles with visible attribution. The Docker image serves it with Nginx, proxies `/api` to the `backend` service, and falls back to `index.html` for client-side routes. For a standalone deployment, configure the web server to serve `dist/` with SPA history fallback and set `VITE_API_BASE_URL` at build time if the API is hosted elsewhere.

```bash
docker build --build-arg VITE_API_BASE_URL=/api -t drivers-hub-frontend .
```

For an operator-managed, eight-node edge-cache template, see [`deploy/cdn/README.md`](./deploy/cdn/README.md). It caches versioned public assets and explicitly public media only; API/auth requests bypass cache.

The Netlify configuration proxies same-origin `/api/*` requests to the deployed Flask API and provides SPA history fallback. Update the API target in `netlify.toml` if the backend hostname changes.

## Checks

```bash
npm run build
npm test
```

Private service credentials belong in the backend's `.env`, never in frontend environment variables or browser code. The backend uses one server-only Google API key for Places, Routes, and Geocoding requests. The live road route and its geometry come from Routes API; OpenStreetMap provides the interactive map tiles. Parcel pricing is KSh 100 per started road mile, with actual distance, billable miles, duration, and the route geometry stored on the order.
