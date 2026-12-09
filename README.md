# Leamigo Developer Portal

Initial Next.js documentation foundation for the Flights API. The existing client reference is available at `/flights-reference.html` and was copied from `leamigo-api-v2/docs`.

```sh
npm install
npm run dev
```

Open http://localhost:3000. Run `npm run typecheck` and `npm run build` to verify.

Copy `.env.example` to `.env.local` and set `SESSION_SECRET` to a randomly generated secret of at least 32 characters. The reference page verifies a staging key and provides a test panel for each documented endpoint. The key is kept in an encrypted HTTP-only cookie and calls are forwarded server-side to the fixed staging host. Changing the secret invalidates existing sessions.

Flight request logging requires the corresponding API branch, database migration and staging environment settings described in `leamigo-api-v2/docs/flight-request-logging.md`. After deployment, clients can open `/requests` with their verified staging key. Allowed staff can open `/admin/logs` and authenticate with an existing staging admin bearer token. Logs use the API's staff authorization and agent scoping; no logs database credential is stored in the portal.

The portal is not yet the complete implementation guide. OpenAPI-generated reference, distributed rate limiting, alerts, and log retention are not implemented. Configure deployment security controls before exposing this portal publicly. Review and update the copied reference when the API changes.
