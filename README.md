<div align="center">

<img src="public/homehero.svg" width="72" alt="HomeHero">

# HomeHero · Web app

Find home services in Bangladesh, compare prices in taka, and manage visits from one dashboard.

[Hosted app](https://hero-home-service.web.app/) · [Server repository](https://github.com/habib-web-dev1/home-hero-server) · [Local setup](#local-setup)

**React 19** · **Vite 7** · **React Router 7** · **TanStack Query 5** · **Tailwind CSS 4** · **Firebase Auth**

</div>

## Explore the demos

Open `/login` while signed out and choose a role. No password is needed. The demos use fictional records in the current tab. Refreshing keeps your changes. **Exit demo** clears them.

| Role | What to try |
| --- | --- |
| Demo user | Find a service, save a favorite, request a practice visit, then reschedule it under **My bookings**. |
| Demo provider | Edit a listing, confirm or decline a request, and mark a visit complete. A future visit can only start once its scheduled time arrives. |
| Demo admin | Inspect dashboard totals, filter user accounts, and browse open and resolved messages. This demo is read-only. |

Demo roles grant no Firebase credentials or administrative access to the live API. Use fictional addresses for practice bookings.

## Find and plan services

- **Browse** by category, keyword, price, availability, division, district, and area. Choose **Other area** to enter a neighborhood or village.
- **Compare** up to three services, estimate the cost of repeat visits, and keep a care calendar. Guest plans stay in the browser. Signed-in plans sync separately.
- **Book** a provider in Dhaka time, track the request, and review a completed visit. The app records booking values and does not process payments.

### Bangladesh catalog

Open `/services?example=1` to browse **64 examples across 13 categories** with local illustrations and 23 fictional provider profiles. Prices are estimates. See the [catalog notes](src/data/BANGLADESH.md) for pricing sources and the [dataset](src/data/bangladesh.json) for individual services.

The [location picker](src/components/LocationPicker.jsx) covers eight divisions and 64 districts. Its [area list](src/data/locations.json) combines upazilas and selected neighborhoods. It does not indicate provider availability. Geography is adapted from [Bangladesh Geo JSON](https://github.com/iqbalhasandev/bangladesh-geo-json) under its [MIT license](public/geography-license.txt).

New listings use **৳ BDT**. Older records without a currency display in USD. Price filters and sorting operate on one currency at a time.

## Local setup

Use Node.js 22.12 or newer, npm, and a Firebase web app. Run commands from the client repository root.

1. Install dependencies with `npm ci`.
2. Start the [companion API](https://github.com/habib-web-dev1/home-hero-server#local-setup) on port 5000.
3. In Firebase Authentication, enable Email/Password and Google. Add your development hostname to the authorized domains.
4. Create `.env.local` with the web app configuration from your Firebase project.

```dotenv
VITE_API_KEY=
VITE_AUTH_DOMAIN=
VITE_PROJECT_ID=
VITE_STORAGE_BUCKET=
VITE_MESSAGING_SENDER_ID=
VITE_APP_ID=
```

Set `VITE_PROJECT_ID` to the same project as the server's `FIREBASE_PROJECT_ID`. Vite exposes `VITE_` variables to the browser. Keep database credentials and Firebase Admin keys on the server.

Run `npm run dev` and open [localhost:5173](http://localhost:5173). Development reads `VITE_API_URL=http://localhost:5000` from `.env.development`. For a different development API, set `VITE_API_URL` in `.env.development.local` and restart Vite.

## Build and release

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the source with ESLint. |
| `npm run build` | Create the production bundle in `dist/`. |
| `npm run preview` | Serve the built files locally, normally on port 4173. |

The [API configuration](src/config/api.js) defaults production builds to `https://home-hero-server-kappa.vercel.app`. Set `VITE_API_URL` **before building** to target staging or another server. Preview uses the URL embedded in the build.

[Firebase Hosting](firebase.json) serves `dist/` and sends deep links to `index.html`. Confirm the target Firebase project, authorized domains, and API origin settings before deploying. Release the matching client and server together.

On staging, refresh a dashboard deep link, test a customer and provider booking with separate accounts, and verify planner persistence after signing out and back in. Check a contact submission in the admin inbox using its reference number.

---

[habib-web-dev1](https://github.com/habib-web-dev1) · Portfolio and demonstration project
