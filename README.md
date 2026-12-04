# BOOK CLUB — React + Spring Boot + PostgreSQL

A polished starter application for the Book Club project. It includes:
- React + Vite frontend with responsive editorial-style UI
- Spring Boot REST API
- PostgreSQL persistence (managed with pgAdmin)
- Registration/login using BCrypt + JWT
- Book catalogue, search, book details
- Authenticated favorites and reviews
- Demo books seeded automatically on first backend start


## Project structure
```text
BOOK-CLUB/
├── bookclub-frontend/
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Application screens (HomePage)
│   │   ├── layouts/      # Shared page layout
│   │   ├── services/     # API communication (Axios)
│   │   ├── context/      # Shared React state (authentication)
│   │   ├── assets/       # CSS and static assets
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── bookclub-backend/
└── database/
```

## Requirements
- Java 21
- Maven 3.9+ (or use the included Maven wrapper if you add one)
- Node.js 20+
- PostgreSQL 15+ and pgAdmin 4

## 1. Create the database
Open pgAdmin:
1. Connect to your PostgreSQL server.
2. Right-click **Databases** → **Create** → **Database**.
3. Name it `bookclub_db`.
4. Save.

The optional schema is provided in `database/bookclub.sql`. The backend is also configured to create/update tables automatically and seed demo books when it starts.

## 2. Configure the backend
Open `bookclub-backend/src/main/resources/application.properties`.
Provide `DB_USERNAME`, `DB_PASSWORD`, and `JWT_SECRET` as environment variables before starting the backend. See `bookclub-backend/.env.example` for the variable names. Do not commit real credentials or secrets.

## 3. Start the backend
Open a terminal in `BOOK-CLUB/bookclub-backend` and run:

Windows:
```powershell
mvnw.cmd spring-boot:run
```
If the Maven wrapper is not present, install Maven and run:
```powershell
mvn spring-boot:run
```

The API runs at http://localhost:8080.
Test: http://localhost:8080/api/books

## 4. Start the frontend
Open a second terminal in `BOOK-CLUB/bookclub-frontend`:
```powershell
npm install
npm run dev
```
Open the URL printed by Vite, usually http://localhost:5173.

## 5. Try the app
1. Register an account from **Join the club**.
2. Sign in.
3. Browse the catalogue.
4. Open a book to add it to favorites or post a review.
5. Your account, favorites and reviews are stored in PostgreSQL.

## API endpoints
- `POST /api/auth/register` `{ "name": "...", "email": "...", "password": "..." }`
- `POST /api/auth/login` `{ "email": "...", "password": "..." }`
- `GET /api/books?search=...`
- `GET /api/books/{id}`
- `GET /api/favorites` (JWT required)
- `POST /api/favorites/{bookId}` (JWT required)
- `DELETE /api/favorites/{bookId}` (JWT required)
- `GET /api/books/{bookId}/reviews`
- `POST /api/books/{bookId}/reviews` `{ "rating": 5, "comment": "..." }` (JWT required)

## Troubleshooting
- **Connection refused / database does not exist:** make sure PostgreSQL is running and `bookclub_db` exists.
- **password authentication failed:** update username/password in `application.properties`.
- **Port 8080 already in use:** stop the other app or change `server.port`.
- **npm is not recognized:** install Node.js LTS and reopen the terminal.
- **mvn is not recognized:** install Maven and reopen the terminal.

## Important
This is a functional academic-project starter, not a production deployment. Before public deployment, add email verification, password reset delivery, rate limiting, stronger validation, moderation workflows, tests, and secure production secrets.
