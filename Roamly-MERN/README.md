# Roamly — MERN Travel & Listing App

Roamly is an original, Airbnb-inspired property discovery and booking-request project built with MongoDB, Express, React and Node.js. It is designed as a learning project for understanding a complete full-stack application.

## What makes Roamly its own project?

Rather than copying Airbnb's branding or claiming to reproduce its production platform, Roamly focuses on a simple differentiator: **a clear trip-cost breakdown before a guest sends a booking request**. Guests see nightly cost, cleaning fee, an 8% demo service fee and the estimated total. Hosts then confirm or decline the request from their dashboard.

## Features

- Register, log in and log out.
- Passwords are hashed with `bcryptjs` before saving.
- Login is maintained with a signed JWT in an HTTP-only cookie.
- Browse stays and filter by location, property type, guest count and maximum nightly price.
- Sort by newest, price low-to-high or price high-to-low.
- Hosts can create, edit and delete their own property listings.
- Upload up to five JPG, PNG or WEBP photos per listing (5 MB each).
- Save and unsave favourite stays.
- Send booking requests with check-in/check-out dates and guest count.
- Check for overlapping pending or confirmed bookings.
- Guests can see their trips and cancel requests/bookings.
- Hosts can see requests and confirm or decline pending requests.
- Trip-cost preview with nightly subtotal, cleaning fee, service fee and estimated total.

## Technology

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React + Vite | Pages and interactive UI |
| Routing | React Router | Navigation between pages |
| HTTP requests | Axios | Calls the backend API |
| Backend | Node.js + Express | API routes and business logic |
| Database | MongoDB + Mongoose | Users, listings and bookings |
| Authentication | bcryptjs + JWT + HTTP-only cookie | Password hashing and login session |
| Image uploads | Multer | Receives and stores listing images locally |

## Requirements

- Node.js 20 or newer is recommended (Node 22 LTS is suitable).
- npm.
- MongoDB running locally, or a MongoDB Atlas connection string.
- VS Code or another code editor.

## Setup (Windows / VS Code)

### 1. Open the project

Extract the ZIP and open the `Roamly-MERN` folder in VS Code.

### 2. Configure MongoDB and environment variables

Open `server/.env.example`, copy it and rename the copy to `.env` inside the `server` folder.

Example local configuration:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/roamly
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

If you use MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string. Make sure the database user's password and network access are configured in Atlas. Do not share the connection string or JWT secret.

### 3. Install backend dependencies

Open Terminal 1 in VS Code:

```powershell
cd server
npm install
```

### 4. Start the backend

Keep Terminal 1 open:

```powershell
npm run dev
```

Expected message:

```text
MongoDB connected
Roamly API running at http://localhost:5000
```

Check the backend at `http://localhost:5000/api/health`. It should show JSON with `status: "ok"`.

### 5. Install frontend dependencies

Open Terminal 2 in VS Code:

```powershell
cd client
npm install
```

### 6. Start the frontend

Keep Terminal 2 open:

```powershell
npm run dev
```

Open `http://localhost:5173` in your browser.

## First-time test flow

1. Register a new account.
2. Click **List your place** or open the Host dashboard.
3. Create a property with a title, description, city, price and at least one photo.
4. Log out, then register a second test account (or use another browser profile).
5. Browse the listing and open its detail page.
6. Choose check-in and check-out dates and guest count. Review the cost breakdown and send a booking request.
7. Log back in as the host and open Host dashboard.
8. Confirm or decline the request.
9. Log in as the guest and check **My trips**.

Use different browser profiles or an incognito window to test a guest and host at the same time.

## Important API routes

### Authentication

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create an account |
| POST | `/api/auth/login` | Public | Log in and set session cookie |
| POST | `/api/auth/logout` | Public | Clear session cookie |
| GET | `/api/auth/me` | Logged in | Return current user |

### Listings

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/api/listings` | Public | Browse/filter/sort |
| GET | `/api/listings/:id` | Public | Get one stay |
| GET | `/api/listings/mine` | Logged in | Get my hosted stays |
| GET | `/api/listings/saved` | Logged in | Get saved stays |
| POST | `/api/listings` | Logged in | Create a stay with images |
| PUT | `/api/listings/:id` | Owner only | Edit a stay |
| DELETE | `/api/listings/:id` | Owner only | Delete a stay |
| POST | `/api/listings/:id/favorite` | Logged in | Toggle saved state |

### Bookings

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/api/bookings` | Logged in | Send a booking request |
| GET | `/api/bookings/mine` | Logged in | Guest's trips |
| GET | `/api/bookings/host` | Logged in | Requests for my stays |
| PATCH | `/api/bookings/:id/status` | Guest or host involved | Cancel, confirm or decline (role-dependent) |

## How the frontend reaches the backend

The browser calls paths beginning with `/api`. Vite's development proxy in `client/vite.config.js` forwards `/api` and `/uploads` requests to `http://localhost:5000`. This keeps local browser requests on the frontend origin and allows the HTTP-only login cookie to be used in development.

## Notes and limitations

- Uploaded photos are saved in `server/uploads`. This is suitable for local development, not a scalable production image-storage system. Use cloud object storage for deployment.
- The service fee is a demonstration calculation, not a real payment or tax charge. There is no payment gateway in this project.
- Booking overlap checks are application-level checks. For a production booking platform, concurrent booking requests need stronger transactional/locking protections.
- JWT cookies are HTTP-only and `SameSite=Lax`; production deployment also needs HTTPS, careful CORS/CSRF review, secret rotation and secure deployment configuration.
- Uploaded image MIME type checks are basic. A production service should inspect actual file content, scan uploads and enforce storage policies.
- There are no reviews, maps, notifications, email verification or admin dashboard yet.
- No real-world property availability, identity checks, payment processing or cancellation/refund system is provided.

## Project structure

```text
Roamly-MERN/
  client/
    src/
      components/       # Navbar, protected route, listing card, notices
      context/          # Authentication state
      pages/            # Home, auth, listing detail/form, saved, trips, host
      App.jsx
      api.js
      styles.css
  server/
    src/
      config/           # MongoDB connection
      middleware/       # Login protection and image upload
      models/           # User, Listing and Booking schemas
      routes/           # Authentication, listing and booking APIs
      server.js
    uploads/            # Local uploaded listing photos
  docs/
    BEGINNER_PROJECT_GUIDE.md
    INTERVIEW_QA.md
```

## Before presenting it in an interview

Run the app, create two accounts, publish a listing, submit a booking request, confirm it as the host, and test saved stays. Make at least one meaningful improvement yourself. Be able to explain the actual code and limitations. Do not claim you independently implemented features that you have not personally understood, changed or tested.
