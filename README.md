# Vistar Cabs

Vistar Cabs is a cab enquiry website focused on Nashik and journeys across Maharashtra. Visitors can explore city, airport, destination and route information, then send a trip enquiry. The project includes a Next.js website, an Express API, MongoDB storage, and a role-based admin area.

## What is included

- Responsive homepage with trip enquiry form, services, Kumbh Mela information, cities, airports, destinations, customer feedback, popular routes and FAQs.
- Information pages for cities, airports, destinations, services, blogs and routes.
- Enquiry form for Outstation, Airport, Hourly and Corporate trips. It collects trip and callback details, saves the enquiry to MongoDB, and then opens a prefilled WhatsApp message for the customer to send.
- Admin area at `/vistar-console` for enquiries, website pages, SEO, media, reviews, settings and other role-appropriate tools.
- SEO editor account for website content and search metadata.

## Technologies and dependencies

- **Website:** Next.js 15, React 19, TypeScript and Tailwind CSS 4.
- **Icons:** lucide-react.
- **API:** Node.js, Express, TypeScript and Zod validation.
- **Database:** MongoDB through Mongoose.
- **Security and requests:** Helmet, CORS and express-rate-limit.
- **Code checks:** ESLint, TypeScript and Prettier; Playwright is included for browser checks.

Dependencies are listed in `frontend/package.json` and `backend/package.json`. Their matching lock files keep installs consistent. Install them with `npm install` in each folder.

## Run locally

You need Node.js 20 or later and npm, plus a reachable MongoDB database. Open two terminals in the project folder.

### 1. Configure the API

Copy `backend/.env.example` to `backend/.env`. Replace the `CHANGE_ME` values and use a MongoDB user restricted to a separate local test database, such as `vistar_cabs_local_test`. The backend needs `MONGODB_URI` to connect; keep the real URI only in the private `.env` file. Git ignores `backend/.env`; never share it or include it in a ZIP.

```bash
cd backend
npm install
npm run dev
```

The API listens on port 5000. Check `http://localhost:5000/api/health`; a healthy response says `"ok":true` and `"storage":"mongodb"`.

### 2. Configure and run the website

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`. To check on a phone connected to the same Wi-Fi, start Next.js with `npm run dev -- --hostname 0.0.0.0`, then open the computer's local network address with `:3000` on the phone. Keep both terminals running.

## Environment files

- `backend/.env.example` is a placeholder template; it contains no real connection string or passwords. Copy it to `backend/.env` and fill in private values. If an Atlas database password is rotated, update `MONGODB_URI` in both the local `.env` and Hostinger's private API environment, then restart the backend. Localhost development can show test recovery codes only when `ADMIN_RECOVERY_LOCAL_CODES=true` and it is connected to a separate database named with `dev`, `development`, `test` or `local`. Production password recovery always requires SMTP and Twilio credentials to deliver the two codes.
- `frontend/.env.example` lists public website settings such as the website address and contact links. Copy it to `frontend/.env.local` when you need to change them.
- Never put MongoDB credentials or admin passwords in the frontend environment.
- For a split frontend/API deployment, set `NEXT_PUBLIC_API_URL` in the frontend build environment to the API origin (for example, `https://api.example.com`, without `/api`) and set the API's `FRONTEND_ORIGIN` to the deployed website origin. Production browser requests use the Next.js `/api` rewrite so admin session cookies stay first-party. Redeploy the frontend after changing `NEXT_PUBLIC_API_URL`.

## Hostinger Node.js deployment

- Deploy the website from the `frontend` directory with build command `npm run build` and production start command `npm run start`. The start command runs `next start`; do not use the development command `npm run dev` for the live site.
- Deploy the API separately from the `backend` directory with build command `npm run build` and start command `npm start`. Set `NODE_ENV=production`, MongoDB, admin session, CORS and recovery-provider values in the API's private environment.
- The admin API URL is compiled into the frontend through `NEXT_PUBLIC_API_URL`. Set it before the frontend build when the API is not at the default `https://api.vistarcabs.com`, then redeploy the frontend.

## Useful pages

- Homepage: `/`
- Admin sign-in: `/vistar-console`
- Health check: `http://localhost:5000/api/health`
- Visitor instructions: [Website visitor guide](docs/WEBSITE_USER_GUIDE.md)
- Project and admin guide: [Admin panel guide](docs/ADMIN_PANEL_GUIDE.md)
- SEO editor instructions: [SEO editor guide](docs/SEO_EDITOR_GUIDE.md)

## Checks before a demo

Start both services, check the health page, open the homepage and a few city/airport pages, test the enquiry form with a clearly labelled test entry, and confirm it appears in Admin → Inquiries. A successful enquiry is saved in MongoDB before WhatsApp opens. The customer still needs to tap Send in WhatsApp. Review the site on a phone as well as a laptop.

Run code checks from `frontend` with `npm run lint` and `npx tsc --noEmit --incremental false`. The Playwright suite can be run with `npm run test:e2e`. Build the API from `backend` with `npm run build`.

## Project folders

```text
backend/   Express API, MongoDB models, authentication and admin/public APIs
frontend/  Next.js pages, components, styles, images and browser checks
docs/      Website, owner admin and SEO editor guides
```

## Important

Do not publish real customer records, database credentials or admin passwords in the ZIP. Customer reviews must be genuine and approved for display. Confirm contact details, policies and business claims with the owner before public launch.
