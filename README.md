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

HostelHub helps students find accommodation near their campus. Users can browse, search, filter and sort hostels, view hostel details, save favourites and send visit requests. Assignment 3 was a frontend-only app with mock data. This version is a full-stack app: a MongoDB database through Prisma, API Route Handlers, Server Components and Server Actions, login with three roles (user, owner, admin), and a proxy that protects pages.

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

Owner 1 owns the first 10 seeded hostels and Owner 2 owns the other 10. To test ownership checks, log in as one owner and try to open the other's hostel on `/owner/hostels/<id>/edit` (it returns the 404 page).

## Roles and permissions

| Role | Can do |
|---|---|
| Public (logged out) | Browse hostels and open hostel details. Saving a hostel or sending a visit request needs an account |
| USER | Everything above, plus save favourites and create, edit and cancel their own visit requests |
| OWNER (bonus role) | Has its own pages under `/owner/hostels`: create, edit and delete only their own hostels. Also sees, approves or rejects visit requests for their hostels on `/dashboard` |
| ADMIN | Open `/admin`, manage every hostel on `/admin/hostels`, see all users and requests, approve or reject any request |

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
| `/shortlist` | Logged in | The user's saved hostels, read from the database, each with a "Request a visit" button |
| `/visit-request` | Logged in | Visit request form (`?hostel=<id>` prefills the hostel). Shows a confirmation modal on success |
| `/dashboard` | Logged in | Own visit requests (edit or cancel while PENDING) and a shortlist preview. OWNER and ADMIN also see the requests received, with Approve and Reject buttons |
| `/dashboard/requests/[id]/edit` | Logged in | Edit one of your own PENDING visit requests (404 for someone else's request) |
| `/owner/hostels` | Owner only | The owner's own hostels with visit request counts, edit and delete buttons |
| `/owner/hostels/new` | Owner only | Form to add a hostel owned by the logged-in owner |
| `/owner/hostels/[id]/edit` | Owner only | Edit one of the owner's hostels (404 for someone else's hostel) |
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
| GET | `/api/visit-requests?status=&page=&limit=` | Yes | Any role | none (query parameters) | 200 `{ data, page, limit, total, totalPages }`, 400, 401. USER sees own, OWNER sees own and requests for their hostels, ADMIN sees all |
| POST | `/api/visit-requests` | Yes | Any role | `{ name, phone, email, hostelId, date, message? }` | 201 `{ visitRequest }`, 400, 401, 404. The user is always the session user |
| GET | `/api/visit-requests/[id]` | Yes | The requester, the hostel's OWNER or ADMIN | none | 200 `{ visitRequest }`, 401, 403, 404 |
| PATCH | `/api/visit-requests/[id]` | Yes | The requester edits their own PENDING request. The hostel's OWNER or ADMIN sets `status` | any editable field, or `{ status }` | 200 `{ visitRequest }`, 400, 401, 403, 404 |
| DELETE | `/api/visit-requests/[id]` | Yes | The requester (PENDING only) or ADMIN | none | 200 `{ message }`, 400, 401, 403, 404 |
| GET | `/api/favourites` | Yes | Any role | none | 200 `{ data }` (own favourites only), 401 |
| POST | `/api/favourites` | Yes | Any role | `{ hostelId }` | 201 `{ favourite }`, 400 (invalid id or already saved), 401, 404 |
| DELETE | `/api/favourites` | Yes | Any role | `{ hostelId }` | 200 `{ message }`, 400, 401, 404. Only your own favourites can be removed |

## Security

- Passwords are hashed with bcrypt (10 rounds). Queries and API responses use Prisma `select` and never return `passwordHash`.
- `proxy.ts` is the first check. Logged-out users on `/dashboard/*`, `/admin/*`, `/owner/*`, `/shortlist` or `/visit-request` are redirected to `/login?callbackUrl=...`, logged-in users on `/login` or `/register` go to their dashboard, non-admins on `/admin/*` go to `/403`, and anyone who is not an OWNER on `/owner/*` goes to `/403`.
- Every protected Route Handler, Server Action and page checks the session and role again on the server (`requireApiUser`, `requireUser`, `requireRole`) and checks ownership (`canManageHostel`, `canAccessOwn`).
- The owner of a favourite, visit request or hostel always comes from the session, never from the request body. Changing an id in the URL does not expose another user's record: the API returns 403, and the edit pages (`/dashboard/requests/[id]/edit`, `/owner/hostels/[id]/edit`) return 404.
- Only the hostel's OWNER or an ADMIN can change a request's status, and a requester can only edit or cancel a request while it is PENDING.
- All input is validated with Zod. The role is never taken from user input.
- Secrets live in `.env`, which is git-ignored. `.env.example` holds placeholders.
- Users never see stack traces. `error.tsx` shows a friendly message and API errors return a generic 500.

## Contributions

| Member | Pages and files | Components |
|---|---|---|
| **A: Talal Naeem** | Authentication (register, login, logout, bcrypt), session and role helpers (`lib/session.ts`, `lib/api.ts`, `lib/permissions.ts`), `proxy.ts` (including the `/owner/*` rule), `/login`, `/register`, `/admin`, `/403`, `/`, `/about`, `app/layout.tsx`, `not-found.tsx`, OWNER pages (`/owner/hostels`, `/new`, `/[id]/edit`, `app/owner/loading.tsx`) built on B's Server Actions, `prisma/schema.prisma`, `lib/prisma.ts`, `prisma/seed.ts`, `.env.example`, ERD, README, Vercel deployment | Navbar (with shortlist count badge and auth slot), Footer, Button, Hero, SectionHeading, LoginForm, RegisterForm, AuthNav (with a My hostels link for owners) |
| **B: Hassam Ali** | Hostel API (`app/api/hostels`, 5 endpoints with search, filter and pagination), database queries (`lib/hostels.ts`), Zod validation (`lib/hostel-validation.ts`), Server Actions (`app/actions/hostels.ts`: create, update, delete), `/hostels`, `/hostels/[id]` with `generateMetadata`, `loading.tsx` and `error.tsx`, admin hostel management (`/admin/hostels`, `/new`, `/[id]/edit`), seed data (20 hostels) | HostelCard, SearchBar, FilterPanel, HostelGallery, AmenityList, RatingBadge, HostelsExplorer, HostelForm, DeleteHostelButton |
| **C: Ahsan Arshad** | Favourites and visit requests: 5 endpoint files (`app/api/favourites/route.ts`, `app/api/visit-requests/route.ts` and `[id]/route.ts`) and 5 Server Actions (`app/actions/favourites.ts`, `app/actions/visit-requests.ts`: toggle favourite, create, update, cancel, approve or reject), Zod validation (`lib/visit-validation.ts`), helpers (`lib/visits.ts`, `lib/favourites.ts`), `/dashboard`, `/dashboard/requests/[id]/edit`, `/shortlist` and `/visit-request` read from the database, `loading.tsx` and `error.tsx` for `/dashboard` and `/shortlist`, small edits to `app/layout.tsx` and `proxy.ts` | VisitRequestForm, FormField, ConfirmationModal, FavouriteButton, ShortlistProvider, ShortlistView, StatusBadge, ConfirmActionButton |

## Client Components

| Component | Owner | Why it is a Client Component |
|---|---|---|
| Navbar | A | Mobile menu toggle (`useState`), click handlers and active link (`usePathname`) |
| LoginForm, RegisterForm | A | `useActionState` for pending state and field errors from the Server Actions |
| HostelsExplorer | B | Holds the search, filter and sort state |
| HostelForm | B | `useActionState` for pending state and field errors from the hostel Server Actions. Reused by the admin and owner pages |
| DeleteHostelButton | B | Browser `confirm()` before the delete Server Action runs. Reused by the admin and owner pages |
| VisitRequestForm | C | `useActionState` for pending state, Zod field errors and kept input, plus the confirmation modal |
| ShortlistProvider, FavouriteButton, ShortlistView | C | Shared shortlist state through React context. The provider saves each change through a Server Action and redirects logged-out users to `/login` |
| ConfirmActionButton | C | Browser `confirm()` before the cancel Server Action runs |

Pages stay Server Components and read directly from the database. `AuthNav` is a Server Component passed into the Navbar as a prop, so the Navbar can stay a Client Component. `StatusBadge` has no state, so it stays a Server Component.

## Links

- **Repository:** https://github.com/talalnaeem14/hostel-finder
- **Video demo:** TODO (Google Drive link, sharing set to Anyone with the link, Viewer)
- **Live site (Vercel, bonus):** https://hostel-finder-eosin.vercel.app/

## AI tools used

- **Claude (Anthropic):** used for planning the work split, help with project setup and Git, and code assistance for the Prisma schema, seed script, authentication, proxy, hostel API, favourites, visit requests, dashboard, owner pages and README. All members reviewed and can explain the code they present.
- TODO: add any other tools used (Copilot, ChatGPT and so on), if any.