# HostelHub: Student Hostel Finder

**Course:** CS4032 Web Programming, Semester Project (Full-Stack Next.js)
**Group number:** G49
**Topic:** 54, Student hostel finder

## Team

| Name | Roll number | Role |
|---|---|---|
| Talal Naeem | 24i-2053 | Member A |
| Hassam Ali | 24i-2115 | Member B |
| Ahsan Arshad | 24i-2049 | Member C |

## About the app

HostelHub helps students find accommodation near their campus. Users can browse, search, filter and sort hostels, view hostel details, save favourites and send visit requests. Assignment 3 was a frontend-only app with mock data. This version is a full-stack app: a MongoDB database through Prisma, API Route Handlers, Server Components and Server Actions, login with roles, and a proxy that protects pages.

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Prisma 6.19, MongoDB Atlas, Auth.js v5 (Credentials provider, JWT sessions), Zod and bcryptjs. Prisma is pinned to 6.19 because Prisma 7 does not support MongoDB yet.

## How to run

```bash
npm install
cp .env.example .env        # Windows: copy .env.example .env
# edit .env and fill in DATABASE_URL and AUTH_SECRET
npx prisma generate
npx prisma db push
npx prisma db seed
npm run dev
```

Then open http://localhost:3000. To check a production build, run `npm run build`.

MongoDB has no SQL migrations, so `prisma migrate dev` does not apply. The schema in `prisma/schema.prisma` is applied with `prisma db push`, which the TA confirmed is acceptable. The seed script is `prisma/seed.ts`. Running it again wipes and recreates the data.

### Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | MongoDB Atlas connection string, including the database name |
| `AUTH_SECRET` | Long random string used to sign sessions. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |

## Test logins

| Role | Email | Password |
|---|---|---|
| Admin | admin@test.com | Admin@123 |
| Owner | owner1@test.com | Owner@123 |
| Owner | owner2@test.com | Owner@123 |
| User | user@test.com | User@123 |

Owner 1 owns the first 10 seeded hostels and Owner 2 owns the other 10. To test ownership checks, log in as one owner and try to edit the other's hostel.

## Roles and permissions

| Role | Can do |
|---|---|
| Public (logged out) | Browse hostels and open hostel details |
| USER | Everything above, plus save favourites and create, edit and cancel their own visit requests |
| OWNER (bonus role) | Create, edit and delete only their own hostels (through the API) and see visit requests for them |
| ADMIN | Open `/admin`, manage every hostel, see all users and requests |

## Database design

ERD: [docs/erd.png](docs/erd.png) (editable source: `docs/erd.drawio`)

| Model | Purpose | Relations |
|---|---|---|
| User | Account with role USER, OWNER or ADMIN | has many Hostels (as owner), Favourites and VisitRequests |
| Hostel | A listed hostel | belongs to one owner (User), many-to-many with Amenity |
| Amenity | WiFi, Mess, AC and so on | many-to-many with Hostel |
| Favourite | A user's saved hostel | links User and Hostel, unique per pair |
| VisitRequest | A request to visit a hostel | belongs to a User and a Hostel, status PENDING, APPROVED or REJECTED |

## Routes

| Route | Access | What it shows |
|---|---|---|
| `/` | Public | Home page with hero, featured hostels and how it works |
| `/hostels` | Public | Hostel listing from the database with search, filter and sort |
| `/hostels/[id]` | Public | Detail page for one hostel (404 for unknown IDs) |
| `/about` | Public | About the app and the team |
| `/login`, `/register` | Public | Login and registration. Logged-in users are redirected to their dashboard |
| `/shortlist` | TODO (C) | Saved hostels |
| `/visit-request` | TODO (C) | Visit request form (`?hostel=<id>` prefills the hostel) |
| `/dashboard` | Logged in | User dashboard (own requests and favourites) |
| `/admin` | Admin only | Admin dashboard with totals and recent users |
| `/admin/hostels` | Admin only | Table of all hostels with edit and delete buttons |
| `/admin/hostels/new` | Admin only | Form to add a hostel (Server Action, validated with Zod) |
| `/admin/hostels/[id]/edit` | Admin only | Form to edit one hostel (404 for unknown ids) |
| `/403` | Public | Shown when a logged-in user opens a page they are not allowed to |
| any other URL | Public | Custom 404 page |

## API endpoints

All errors use one shape: `{ "error": "message" }`. Status codes used: 200, 201, 400, 401, 403, 404 and 500.

| Method | Path | Auth | Role | Request body | Response |
|---|---|---|---|---|---|
| POST | `/api/auth/register` | No | Public | `{ name, email, password }` | 201 `{ user }` without the password hash, 400 on invalid input or duplicate email |
| GET, POST | `/api/auth/[...nextauth]` | Handled by Auth.js | | login, logout and session requests | |
| GET | `/api/hostels?q=&area=&gender=&roomType=&maxRent=&page=&limit=` | No | Public | none (query parameters) | 200 `{ data, page, limit, total, totalPages }`, 400 on invalid query |
| POST | `/api/hostels` | Yes | ADMIN, OWNER | `{ name, area, city, rent, gender, roomType, distanceKm, description, rating?, image?, amenities? }` | 201 `{ hostel }`, 400, 401, 403. The owner is always the logged-in user |
| GET | `/api/hostels/[id]` | No | Public | none | 200 `{ hostel }`, 404 |
| PATCH | `/api/hostels/[id]` | Yes | ADMIN, or the OWNER of that hostel | any hostel fields | 200 `{ hostel }`, 400, 401, 403, 404 |
| DELETE | `/api/hostels/[id]` | Yes | ADMIN, or the OWNER of that hostel | none | 200 `{ message }`, 401, 403, 404. Its favourites and visit requests are deleted too |
| GET, POST | `/api/visit-requests` | TODO (C) | | | |
| PATCH, DELETE | `/api/visit-requests/[id]` | TODO (C) | | | |
| POST, DELETE | `/api/favourites` | TODO (C) | | | |

## Security

- Passwords are hashed with bcrypt (10 rounds). Queries and API responses use Prisma `select` and never return `passwordHash`.
- `proxy.ts` is the first check. Logged-out users on `/dashboard/*` or `/admin/*` are redirected to `/login?callbackUrl=...`, logged-in users on `/login` or `/register` go to their dashboard, and non-admins on `/admin/*` go to `/403`.
- Every protected Route Handler, Server Action and page checks the session and role again on the server (`requireApiUser`, `requireUser`, `requireRole`) and checks ownership (`canManageHostel`, `canAccessOwn`).
- All input is validated with Zod. The role is never taken from user input.
- Secrets live in `.env`, which is git-ignored. `.env.example` holds placeholders.
- Users never see stack traces. `error.tsx` shows a friendly message and API errors return a generic 500.

## Contributions

| Member | Pages and files | Components |
|---|---|---|
| **A: Talal Naeem** | Authentication (register, login, logout, bcrypt), session and role helpers (`lib/session.ts`, `lib/api.ts`, `lib/permissions.ts`), `proxy.ts`, `/login`, `/register`, `/admin`, `/403`, `/`, `/about`, `app/layout.tsx`, `not-found.tsx`, `prisma/schema.prisma`, `lib/prisma.ts`, `prisma/seed.ts`, `.env.example`, ERD, README, Vercel deployment | Navbar (with shortlist count badge and auth slot), Footer, Button, Hero, SectionHeading, LoginForm, RegisterForm, AuthNav |
| **B: Hassam Ali** | Hostel API (`app/api/hostels`, 5 endpoints with search, filter and pagination), database queries (`lib/hostels.ts`), Zod validation (`lib/hostel-validation.ts`), Server Actions (`app/actions/hostels.ts`: create, update, delete), `/hostels`, `/hostels/[id]` with `generateMetadata`, `loading.tsx` and `error.tsx`, admin hostel management (`/admin/hostels`, `/new`, `/[id]/edit`), seed data (20 hostels) | HostelCard, SearchBar, FilterPanel, HostelGallery, AmenityList, RatingBadge, HostelsExplorer, HostelForm, DeleteHostelButton |
| **C: Ahsan Arshad** | TODO: favourites and visit requests (Server Actions and endpoints), `/dashboard`, `/visit-request`, `/shortlist`, form feedback, `error.tsx` | VisitRequestForm, FormField, ConfirmationModal, FavouriteButton, ShortlistProvider, ShortlistView |

## Client Components

| Component | Owner | Why it is a Client Component |
|---|---|---|
| Navbar | A | Mobile menu toggle (`useState`), click handlers and active link (`usePathname`) |
| LoginForm, RegisterForm | A | `useActionState` for pending state and field errors from the Server Actions |
| HostelsExplorer | B | Holds the search, filter and sort state |
| HostelForm | B | `useActionState` for pending state and field errors from the hostel Server Actions |
| DeleteHostelButton | B | Browser `confirm()` before the delete Server Action runs |
| VisitRequestForm | C | Form state, validation errors and submit state |
| ShortlistProvider, FavouriteButton, ShortlistView | C | Shared shortlist state through React context, plus click handlers |

Pages stay Server Components and read directly from the database. `AuthNav` is a Server Component passed into the Navbar as a prop, so the Navbar can stay a Client Component.

## Links

- **Repository:** https://github.com/talalnaeem14/hostel-finder
- **Video demo:** TODO (Google Drive link, sharing set to Anyone with the link, Viewer)
- **Live site (Vercel, bonus):** https://hostel-finder-eosin.vercel.app/

## AI tools used

- **Claude (Anthropic):** used for planning the work split, help with project setup and Git, and code assistance for the Prisma schema, seed script, authentication, proxy, hostel API and README. All members reviewed and can explain the code they present.
- TODO: add any other tools used (Copilot, ChatGPT and so on), if any.