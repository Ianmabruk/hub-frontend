# Self-hosted edge cache

This is a single-node Docker configuration intended to be installed identically on each of eight servers. It is a reverse-proxy cache, not a complete global CDN control plane: DNS, server provisioning, TLS issuance, origin deployment, monitoring, and edge health-based routing remain operator responsibilities.

## Cache and privacy rules

- Fingerprinted frontend assets (CSS, JS, fonts, and images) are cached for one year. HTML is never cached, preventing stale application entry points.
- `/media/` is cached for up to one hour only when the request has no query string, authorization header, or cookies and the origin does not set a cookie.
- `/api/` always bypasses the cache. Login, tokens, account data, and other API responses are forwarded to the API origin.
- Site HTML and all other paths are proxied uncached to the site origin.

The current backend upload route does not store or serve real media yet; it returns a placeholder URL when Cloudinary settings are present. Configure `PUBLIC_MEDIA_ORIGIN_HOST` only after a real public media origin exists, and update the app's media URLs to use `https://CDN_DOMAIN/media/...`. Do not put private files on this public cache route.

## Prepare each of the eight edge hosts

1. Point `app.example.com` (or your application domain) at the edge tier. For basic DNS round-robin, publish A/AAAA records for all eight public server addresses. This does not provide health checks or geographic routing; configure your own GeoDNS/Anycast and health checks if you need those capabilities.
2. Ensure the site origin and API origin are reachable by HTTPS using separate origin hostnames. They must not point back to the CDN domain, or the proxy will loop.
3. Install Docker Engine and Docker Compose on each edge host. Copy this `deploy/cdn` directory to each host, then make a local `.env` from `.env.example`.
4. Use the same `CDN_DOMAIN`, `SITE_ORIGIN_HOST`, `API_ORIGIN_HOST`, and `PUBLIC_MEDIA_ORIGIN_HOST` on all nodes. Set `CDN_NODE_ID` uniquely to `edge-1` through `edge-8`.
5. Set the backend `.env` values `FRONTEND_URL` and `ALLOWED_ORIGINS` to the HTTPS application domain.
6. Install a valid certificate for `CDN_DOMAIN` on each host at `certs/fullchain.pem` and `certs/privkey.pem`. Keep private keys out of Git and use a secure per-host provisioning method.
7. Start and verify each edge:

   ```bash
   docker compose up --build -d
   docker compose ps
   curl -fsS https://app.example.com/healthz
   curl -I https://app.example.com/assets/<fingerprinted-file>
   ```

   The asset response includes `X-CDN-Cache: MISS` on first fetch and `HIT` when served from that node's cache. Each node has its own cache volume.

Keep the example `.env` and TLS files local to each host. Do not commit secrets or certificates. The eight node addresses, domains, certificates, and origin services must be supplied before this template can serve production traffic.
