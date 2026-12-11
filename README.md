# Solenne Waterfront Residences

An interactive pre-sale experience for a fictional collection of waterfront homes in Vancouver. The Next.js frontend includes an orbitable Three.js building, floor selection, residence comparison, an illustrated apartment plan, a draggable two-room interior tour, and a viewing request form. The separate Bun + Elysia API sends viewing requests over SMTP.

## Requirements

- Node.js 20.9 or later and npm
- Bun 1.1 or later for the contact API
- A Gmail account with 2-Step Verification and a Google app password, or another SMTP provider

## Run locally

Install and start the frontend from the repository root:

```bash
npm install
npm run dev
```

Copy `backend/.env.example` to `backend/.env`, fill in the SMTP values, then start the API in a second terminal:

```bash
cd backend
bun install
bun run dev
```

Open http://localhost:3000. The API health check is at http://localhost:3001/api/health. The contact form submits to `NEXT_PUBLIC_API_URL` or defaults to `http://localhost:3001`.

## Environment variables

Backend configuration belongs in `backend/.env` (never commit it):

| Variable | Purpose |
| --- | --- |
| `PORT` | Elysia API port, default `3001` |
| `FRONTEND_ORIGIN` | Exact allowed browser origin for CORS |
| `SMTP_HOST` | SMTP server, for Gmail use `smtp.gmail.com` |
| `SMTP_PORT` | SMTP TLS port, normally `465` or `587` |
| `SMTP_USER` | Sender Gmail address |
| `SMTP_APP_PASSWORD` | Google app password, not the account password |
| `CONTACT_TO` | Inbox receiving enquiries |
| `SEND_CONFIRMATION_EMAIL` | Set to `true` to also confirm receipt to visitors |

For a deployed frontend, set `NEXT_PUBLIC_API_URL` to the public API origin in the frontend host. Set `FRONTEND_ORIGIN` to the exact deployed frontend origin on the API host. Configure all SMTP values as the API host's secret environment variables. Never add real credentials to source control or frontend environment variables.

## Deployment

Deploy the frontend to Vercel (root directory: repository root, build command: `npm run build`). Set `NEXT_PUBLIC_API_URL` to the deployed API URL. Deploy `backend/` as a separate Bun service on Railway, Render, Fly.io, or another Bun-compatible host; use `bun install --production` and `bun run start`, configure the backend environment variables above, and allow the deployed frontend origin. Verify `/api/health` and submit a test viewing request after deployment. SMTP delivery depends on the provider permitting outbound SMTP from the API host; use the host's supported SMTP relay if port 465/587 is restricted.

## 3D and visual assets

The building, landscaping, apartment plan, and two interior scenes are custom Three.js geometry and CSS illustrations created for this project. No third-party 3D models or panorama images are included. The interface uses DM Sans and Playfair Display, served by Google Fonts; both typefaces are distributed under the SIL Open Font License.

## Notes

The project name, site, residences, floor plans, areas, and availability are fictional. The 360° views are interactive low-poly room visualizations, not photographic panoramas. Add real unit data and confirm legal sales disclosures before using this as a live property listing.