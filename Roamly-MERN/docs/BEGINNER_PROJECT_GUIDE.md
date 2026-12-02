# Roamly — Beginner Project Walkthrough

This guide explains the app in everyday language first, then gives the technical name. It describes the actual source in this ZIP.

## 1. What are we building?

Roamly is a website where people can find places to stay. A person can create an account and act as a guest or a host:

- A **guest** searches for a place, saves it, chooses dates and sends a booking request.
- A **host** publishes a place, uploads photos, edits or deletes their own listing, and confirms or declines requests.

The special feature is a cost preview. Before a guest sends a request, Roamly calculates the number of nights, nightly subtotal, cleaning fee, demo service fee and estimated total.

It is inspired by the broad idea of rental marketplaces, but uses its own name, design and flow.

## 2. What does MERN mean?

MERN is four technologies working together:

1. **MongoDB** — the place where the app saves information, like users, properties and booking requests.
2. **Express** — the backend tool that defines URLs and decides what to do when a request arrives.
3. **React** — the frontend tool that creates the visible website: pages, forms, buttons, cards and menus.
4. **Node.js** — the environment that runs JavaScript on the backend/server instead of only in the browser.

A simple analogy: React is the front desk the user interacts with; Express/Node is the staff that handles requests and rules; MongoDB is the filing room where information is stored.

## 3. How a request travels through the app

Imagine a guest opens a property page:

1. The guest clicks a property card in React.
2. React uses Axios to send `GET /api/listings/<id>`.
3. Vite forwards that request to the backend in development.
4. Express matches the URL to the listing route.
5. Mongoose asks MongoDB to find that listing.
6. MongoDB returns the saved property document.
7. Express sends the result back as JSON.
8. React receives the JSON and shows the property page.

The technical terms are **frontend**, **HTTP request**, **API route**, **database query**, **JSON response** and **rendering**.

## 4. What is an API?

API means Application Programming Interface. It is a defined way for one program to ask another program to do something.

In this app, React asks the backend for data using URLs such as:

- `GET /api/listings` — give me properties.
- `POST /api/auth/login` — check my login details.
- `POST /api/listings` — create a new property.
- `POST /api/bookings` — send a booking request.

The backend usually replies with JSON, which is a text format for structured data. For example:

```json
{
  "message": "Booking request sent to the host."
}
```

## 5. What do GET, POST, PUT, PATCH and DELETE mean?

| Method | Simple meaning | Example in Roamly |
|---|---|---|
| GET | Read or fetch information | Get all properties |
| POST | Create something or start an action | Register a user or create a booking |
| PUT | Replace/update a resource | Edit a full property listing |
| PATCH | Change part of a resource | Change booking status |
| DELETE | Remove something | Delete a property |

## 6. Database: what gets saved?

MongoDB stores information as documents. A document is similar to one record in a table, but its fields can be flexible. Mongoose is a library that helps Node/Express describe the expected shape of documents and work with MongoDB.

Roamly has three main models:

### User

Stores the user's name, email, password hash and saved listing IDs. It does not store the plain password.

### Listing

Stores the property title, description, city, country, property type, price per night, cleaning fee, guest capacity, rooms, amenities, photos and host ID.

### Booking

Stores which listing is requested, which guest requested it, the host, check-in/check-out dates, guest count, number of nights, cost breakdown and status.

The `host`, `guest` and `listing` fields connect documents using MongoDB ObjectIds. Mongoose `populate()` can replace an ID with selected details from the related document.

## 7. Authentication and authorization

These sound similar but mean different things:

- **Authentication:** checking who you are. Logging in is authentication.
- **Authorization:** checking what you are allowed to do. Only the host who owns a listing can edit or delete it.

### Signup

1. The user submits name, email and password.
2. The backend validates the values.
3. `bcryptjs` hashes the password. Hashing changes it into a one-way value; the app does not save the original password.
4. MongoDB stores the user document.
5. The backend creates a signed JWT and sends it in an HTTP-only cookie.

### Login

1. The backend finds the user by email.
2. `bcrypt.compare()` checks the entered password against the saved hash.
3. If correct, the backend creates a JWT and sets the cookie.
4. Later protected requests send the cookie automatically in the browser.
5. `requireAuth` verifies the JWT and loads the user. The route can then use `req.user`.

A JWT is a signed token containing information such as the user ID and expiry. A signed JWT is not automatically encrypted. Do not put passwords or other secrets inside it.

An HTTP-only cookie cannot be read by ordinary frontend JavaScript, which helps reduce the risk of token theft through some script-injection attacks. It is not a complete security system by itself.

## 8. How listing photos are uploaded

The listing form sends a `FormData` object rather than normal JSON because it contains image files.

1. The user selects JPG, PNG or WEBP files.
2. The browser sends them with the `multipart/form-data` format.
3. Multer, an Express upload middleware, receives the files.
4. The backend checks the declared file type and size and saves the files into `server/uploads`.
5. The listing document saves file paths such as `/uploads/example.jpg`.
6. Express serves those files through the `/uploads` static route.

This local file method is convenient for learning. A deployed production app should store images in a cloud object-storage service.

## 9. How search and filters work

The Home page reads search filters from React state and sends them as URL query parameters. For example:

`GET /api/listings?location=Jaipur&guests=2&maxPrice=4000&type=Villa`

Express reads `req.query`, builds a MongoDB filter and asks Mongoose for matching listings. The result is sorted and returned as JSON.

## 10. How booking works

1. The guest opens a property and chooses check-in/check-out dates and guest count.
2. React calculates a preview so the guest can see an estimate.
3. The guest clicks Request to book.
4. The backend checks that the listing exists, that the user is not the host, that dates are valid and future-facing, and that guest count is within capacity.
5. The backend checks for an overlapping pending or confirmed booking.
6. It calculates the price again on the backend. The backend calculation is the trusted one; the frontend preview is only for display.
7. A Booking document is saved with status `pending`.
8. The host sees the request in the Host dashboard and can confirm or decline it.
9. The guest sees the updated status in My trips.

### How does date overlap work?

Two stays overlap if:

`existing check-in < requested check-out` AND `existing check-out > requested check-in`.

For example, a guest staying from 10 June to 13 June overlaps a request from 12 June to 15 June. A stay ending on 13 June does not overlap a new stay beginning on 13 June; one guest checks out as the next checks in.

### Cost breakdown

The demo currently uses:

- Subtotal = price per night × number of nights.
- Cleaning fee = the amount entered by the host.
- Service fee = 8% of (subtotal + cleaning fee), rounded to the nearest rupee.
- Estimated total = subtotal + cleaning fee + service fee.

There is no payment gateway, no actual charge and no tax calculation in this project.

## 11. How the folders are arranged

### Client folder

- `src/pages` — the larger pages (Home, Login, Register, Listing Details, Listing Form, Trips, Host Dashboard, Saved Stays).
- `src/components` — smaller reusable pieces (Navbar, ListingCard, protected route, message notice).
- `src/context/AuthContext.jsx` — holds the current logged-in user and login/logout functions.
- `src/api.js` — one Axios setup used to call backend routes.
- `src/App.jsx` — connects URLs to the correct page.
- `src/styles.css` — the app's look and responsive layout.

### Server folder

- `src/server.js` — starts Express, connects middleware and routes, connects to MongoDB.
- `src/config/db.js` — opens the MongoDB connection.
- `src/models` — describes User, Listing and Booking documents.
- `src/routes` — URL handlers for login, listings and bookings.
- `src/middleware/auth.js` — protects routes that need a logged-in user.
- `src/middleware/upload.js` — handles listing photo uploads.

## 12. Why Roamly is different from a plain listing demo

The project includes a complete simple guest-to-host request flow. A guest can select dates, see the estimated cost, send a request, and then the host can confirm or decline it. It also includes saved stays and a dashboard for managing listings and booking requests.

The cost breakdown is the differentiating user-facing feature. It is not a complex machine-learning feature; it is a small, understandable improvement that makes the total price clearer before the guest submits a request.

## 13. Known limitations — be honest about these

- Local uploaded files are not suitable for multi-server production deployment.
- Room/listing/booking concurrency is not protected with a transaction; simultaneous requests could race in edge cases.
- No payment gateway, reviews, maps, email verification, notifications, chat, or admin dashboard.
- Authentication needs extra production hardening (HTTPS, CSRF review, secret rotation, monitoring and account recovery).
- File type checking is basic and should be strengthened for production.
- The project has not been deployed or load-tested as part of this source package.

## 14. Your own learning/build checklist

Before you say you have built and understand the project, do these tasks yourself:

1. Run MongoDB and start both server and client.
2. Register a host account.
3. Create a property and upload two photos.
4. Edit the title and remove one photo.
5. Register a separate guest account in another browser profile.
6. Save the property.
7. Send a booking request with valid dates.
8. Try an invalid date range and confirm that the backend rejects it.
9. Log in as the host and confirm the request.
10. Log in as the guest and verify the status in My trips.
11. Change the service fee from 8% to another value in both the backend and frontend preview, then test it. This is a small code change you can explain.
12. Explain why the server recalculates the total instead of trusting a total sent by the browser.
