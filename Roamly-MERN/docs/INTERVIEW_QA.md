# Roamly — Interview Questions and Suggested Answers

Use these as practice answers. Adjust them to match what you personally ran, changed and tested.

## Project overview

**Q1. Explain your project.**

Roamly is a full-stack stay discovery and booking-request application. Users can register and log in, browse and filter properties, save their favourites, and send booking requests for selected dates. Hosts can create and manage their own listings and confirm or decline requests. I added a clear trip-cost preview so guests can see the estimated amount before requesting a stay.

**Q2. Why did you choose this project?**

I wanted to build a project that connects frontend, backend, database and authentication in one complete flow. A rental marketplace gives me practical features to work on, such as user login, CRUD operations, image uploads, search, ownership checks and date-based booking logic.

**Q3. How is it different from Airbnb?**

Roamly is a learning project inspired by the general rental-listing idea, not a clone of Airbnb's full platform. It has its own name and interface. Its main differentiator is a simple, visible cost breakdown before the booking request, and a focused host confirmation flow. It is much smaller than Airbnb and does not have payments, reviews, maps or large-scale infrastructure.

**Q4. What did you learn?**

I learned how a React frontend sends requests to an Express API, how Node runs the backend, and how Mongoose stores and retrieves MongoDB documents. I also practised JWT-based login, password hashing, protected routes, file uploads, listing ownership checks and booking-date validation.

**Q5. Which technologies did you use and why?**

React for the user interface, Node.js to run JavaScript on the server, Express to create API routes, MongoDB to store users/listings/bookings, Mongoose to model and query data, Axios for frontend HTTP calls, bcryptjs for password hashing, JWT and HTTP-only cookies for login sessions, and Multer for image uploads.

## MERN and API basics

**Q6. What is MERN?**

MERN stands for MongoDB, Express, React and Node.js. MongoDB stores the data, Express and Node handle backend requests and logic, and React builds the frontend.

**Q7. What is an API?**

An API is a defined way for two pieces of software to communicate. In this app, React calls backend URLs to ask for listings, register a user or create a booking. The backend returns data, usually as JSON.

**Q8. What is REST?**

REST is a style for designing web APIs around resources and standard HTTP methods. This project uses routes such as GET /api/listings to read properties and POST /api/bookings to create a booking request.

**Q9. Difference between GET, POST, PUT, PATCH and DELETE?**

GET reads data; POST creates a resource or starts an action; PUT replaces or updates a resource; PATCH changes part of a resource; DELETE removes a resource.

**Q10. What is JSON?**

JSON is a text format used to represent structured data as key-value pairs and arrays. The frontend and backend use JSON to exchange information such as listing details and error messages.

## React and frontend

**Q11. What is React?**

React is a JavaScript library for building user interfaces using reusable components. In Roamly, pages and pieces such as the navbar and listing card are React components.

**Q12. What is state?**

State is data a component remembers. When state changes, React updates the displayed interface. For example, the Home page stores the selected filters and property results in state.

**Q13. What is useEffect used for?**

useEffect runs side-effect code after rendering, such as loading listings when a page opens or checking the current login session.

**Q14. What is React Router?**

It lets a React application show different pages for different URL paths without doing a full page reload for every navigation. Roamly uses it for Home, Login, Listing Details, Host Dashboard and My trips.

**Q15. Why use Axios?**

Axios is a library for making HTTP requests from the browser. I created one shared Axios instance with `/api` as the base URL and credentials enabled, so pages can call backend routes consistently and use the login cookie.

## Node, Express and backend

**Q16. What is Node.js?**

Node.js lets JavaScript run outside the browser. Roamly uses it to run the backend process that receives requests, performs application logic and communicates with MongoDB.

**Q17. What is Express?**

Express is a framework for Node.js that makes it easier to create routes and middleware. For example, it defines GET /api/listings and POST /api/bookings.

**Q18. What is middleware?**

Middleware is a function that runs while a request is moving through the server. It can read or change the request, check login status, parse data or handle errors. Roamly uses authentication middleware and Multer upload middleware.

**Q19. What does requireAuth do?**

It reads the JWT from the HTTP-only cookie, verifies the token, finds the matching user in MongoDB and attaches that user to `req.user`. If verification fails, it returns a 401 response and stops the protected route.

**Q20. What is dotenv?**

dotenv loads configuration values from a `.env` file into the Node process. Roamly uses it for the MongoDB connection string, JWT secret, port and frontend URL. Secrets should not be committed to Git.

## MongoDB and Mongoose

**Q21. What is MongoDB?**

MongoDB is a NoSQL document database. It stores records as BSON documents, which look similar to JSON objects. Roamly stores users, property listings and bookings in separate collections.

**Q22. What is Mongoose?**

Mongoose is an object-document mapper for MongoDB. It lets us define schemas, validate fields and query documents using JavaScript models.

**Q23. What are schema and model?**

A schema describes the fields and rules for a document. A model is the object we use in code to create, find, update and delete documents using that schema.

**Q24. What is populate()?**

A document may store another document's ID. `populate()` replaces that reference with selected information from the related document. Roamly populates the host name when returning a listing.

**Q25. Why are there User, Listing and Booking models?**

They represent three different kinds of information. User stores account details, Listing stores property details and Booking stores the request, dates, people, price calculation and status. Separate models keep the data organized.

## Authentication and security

**Q26. What is authentication?**

Authentication checks who a user is, usually by verifying login credentials.

**Q27. What is authorization?**

Authorization checks what an authenticated user is allowed to do. Roamly checks that the logged-in user is the host of a listing before allowing an edit or delete.

**Q28. Why hash passwords?**

A password should not be stored as plain text. Roamly uses bcryptjs to create a salted password hash. During login, bcrypt compares the entered password with the saved hash.

**Q29. What is JWT?**

JWT stands for JSON Web Token. It is a signed token that carries claims such as a user's ID and expiry. The backend verifies the signature before trusting it. A signed JWT is not automatically encrypted.

**Q30. Why use an HTTP-only cookie?**

The browser sends it with requests, but frontend JavaScript cannot read it directly. This reduces exposure of the token to some client-side script attacks. It still requires HTTPS and other production security controls.

**Q31. How do you ensure one host cannot edit another host's listing?**

The backend reads the verified user from `req.user`, loads the listing and compares its `host` ID with the logged-in user's ID. If they do not match, it returns 403 Forbidden. Hiding the edit button in React is not enough; the server must enforce the rule.

**Q32. What is CORS?**

CORS is a browser security mechanism. The backend sends headers that tell browsers which website origin is allowed to read its response. It is not a login or authorization system.

## Image upload

**Q33. What is Multer?**

Multer is Express middleware for handling uploaded files, usually sent as `multipart/form-data`. Roamly uses it to receive property photos and save them in a local uploads folder.

**Q34. Why not send images as JSON?**

Image files are binary data. A browser form using `FormData` sends them as multipart form data, which is a standard way to upload files. JSON is better for ordinary text and structured values.

**Q35. Where are photos stored?**

In this learning version, Multer saves photos in `server/uploads`, and Express serves that folder at `/uploads`. For a real deployed service I would use cloud object storage rather than local disk.

## Booking and differentiating feature

**Q36. How does the booking process work?**

The guest selects dates and guest count. The backend validates the listing, dates and guest capacity, checks for overlapping pending or confirmed bookings, calculates the amount again and saves a booking with pending status. The host can then confirm or decline it.

**Q37. How do you check whether dates overlap?**

Two date ranges overlap when the existing check-in is earlier than the new check-out, and the existing check-out is later than the new check-in. In code: `existing.checkIn < requested.checkOut && existing.checkOut > requested.checkIn`.

**Q38. What is the cost breakdown feature?**

It shows the nightly subtotal, cleaning fee, demo service fee and estimated total before a request is sent. The browser shows a preview, but the backend recalculates the amount so it does not trust a total sent by the client.

**Q39. Is the service fee real?**

No. It is a demonstration calculation in this project, set to 8% of the subtotal plus cleaning fee. No payment is collected and no tax is calculated.

**Q40. What happens if two guests request the same dates at nearly the same time?**

The current code checks for overlapping pending or confirmed requests before saving. However, two requests arriving simultaneously could race because the operation is not protected by a transaction or lock. A production system needs stronger concurrency controls and database-level booking guarantees.

## Scenarios and code changes

**Q41. What if we remove the requireAuth middleware from create listing?**

Anyone could call the create-listing API without logging in. The backend would no longer have a verified user to set as the host. That would break ownership and create a security problem.

**Q42. What if we remove the host ownership check from edit listing?**

A logged-in user might edit a property belonging to somebody else. This is an authorization vulnerability.

**Q43. What if we remove the backend validation and rely only on React form validation?**

A user can bypass the React page and call the API directly. Therefore the backend must validate important input even if the frontend also validates it for convenience.

**Q44. What if MongoDB is disconnected?**

The server cannot read or save users, listings or bookings. The API should return an error rather than pretending that data was saved. This starter logs a startup connection error and exits if the initial database connection fails.

**Q45. What if a listing has no photo?**

The backend validation rejects it. This keeps the app from publishing a listing without at least one image.

**Q46. How would you improve this project?**

I would add cloud image storage, email verification, password reset, reviews, maps, notifications, a payment sandbox, pagination, automated tests, and stronger booking concurrency handling. I would also add HTTPS, CSRF review, rate limits for more sensitive endpoints and production logging.

**Q47. What was challenging?**

Choose a real part you personally understood or worked through. A suitable example is understanding the full booking flow: the frontend previews a cost, but the backend validates the dates, checks overlapping bookings and calculates the trusted total before saving. Do not claim a debugging story that did not happen.

## Questions to practise in your own words

1. Explain how a listing is created from the browser form until it appears on the Home page.
2. Explain login from password entry to the protected Host Dashboard.
3. Explain how the backend knows who owns a property.
4. Explain how an uploaded image is stored and displayed.
5. Explain how a booking total is calculated.
6. Explain what the app does when a guest cancels a request.
7. Explain why the backend recalculates the total instead of trusting the browser.
8. Explain which data is stored in User, Listing and Booking.
9. Explain why a database is needed here.
10. Explain which features are not production-ready yet.
