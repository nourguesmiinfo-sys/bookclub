
# 📚 BOOK CLUB
### Where Stories Bring People Together

**BOOK CLUB** is a full-stack web application designed to connect readers, help them discover books, and create an interactive reading community.

Users can explore a book catalogue, manage their favorite books, share reviews, and interact with the platform through a secure account. Administrators have access to a dedicated dashboard to manage users and monitor the platform.

---

## ✨ Features

### 👤 Authentication and User Management
- User registration and login.
- Secure password hashing using BCrypt.
- JWT-based authentication.
- Role-based access control.
- Protected routes for authenticated users.
- Account blocking and deactivation.

### 📖 Book Catalogue
- Browse available books.
- Search for books.
- View detailed book information.
- Explore the book collection.

### ❤️ Favorites
- Add books to favorites.
- Remove books from favorites.
- View a personal favorites list.
- Favorites are associated with the authenticated user.

### ⭐ Reviews
- View reviews for books.
- Submit ratings and comments.
- Associate reviews with user accounts.

### 🛠️ Administration Dashboard
- Dedicated dashboard for administrators.
- View registered users.
- Search and filter users by role.
- Block and unblock user accounts.
- Activate and deactivate accounts.
- Delete user accounts.
- View account status.

Administrative operations are protected by role-based authorization. Administrator accounts and the currently authenticated administrator are protected from account-management actions.

---

## 🧰 Technologies Used

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Java, Spring Boot |
| API | REST API |
| Database | PostgreSQL |
| Database Management | pgAdmin 4 |
| Authentication | Spring Security, JWT |
| Password Security | BCrypt |
| HTTP Client | Axios |
| Development Tools | IntelliJ IDEA, VS Code, Postman |

---

## 🏗️ Project Architecture

The application follows a client-server architecture.

```text
                 BOOK CLUB APPLICATION
                          |
             +------------+------------+
             |                         |
        FRONTEND                    BACKEND
       React + Vite               Spring Boot
             |                         |
        React Router              REST API
             |                         |
        Axios Requests          Spring Security
             |                         |
             +------------+------------+
                          |
                       DATABASE
                      PostgreSQL
                          |
                       pgAdmin
```

### Project Structure

```text
BOOK-CLUB/
│
├── bookclub-frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   └── package.json
│
├── bookclub-backend/
│   └── src/
│       └── main/
│           ├── java/com/bookclub/
│           │   ├── config/
│           │   ├── controller/
│           │   ├── entity/
│           │   ├── repository/
│           │   ├── security/
│           │   └── service/
│           │
│           └── resources/
│               └── application.properties
│
└── database/
    └── bookclub.sql
```

---

## ⚙️ Requirements

Before running the application, make sure you have installed:

- **Java 21 or a compatible version** 
- **Maven 3.9+** (or the included Maven Wrapper)
- **Node.js 20+**
- **npm**
- **PostgreSQL 15+**
- **pgAdmin 4**
- **Git** (optional, for repository management)

---

## 🚀 Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/nourguesmiinfo-sys/bookclub.git
```

Navigate to the project directory:

```bash
cd bookclub
```

### 2. Configure the Database

1. Open pgAdmin 4.
2. Connect to your PostgreSQL server.
3. Right-click **Databases**.
4. Select **Create → Database**.
5. Enter the database name configured in the backend.
6. Save the database.

The optional SQL script is available at:

```text
database/bookclub.sql
```

The backend can also create or update database tables automatically, depending on its configuration.

### 3. Configure the Backend

Open:

```text
bookclub-backend/src/main/resources/application.properties
```

Configure the database connection and JWT settings.

Example environment variables:

```env
DB_USERNAME=your_postgresql_username
DB_PASSWORD=your_postgresql_password
JWT_SECRET=your_secure_jwt_secret
```

The actual values must match your local PostgreSQL configuration.

**Important:** Never publish real database credentials or JWT secrets to GitHub.

### 4. Start the Backend

Open a terminal inside:

```text
bookclub-backend/
```

If the Maven Wrapper is available, run:

**Windows:**
```powershell
.\mvnw.cmd spring-boot:run
```

Otherwise:

```bash
mvn spring-boot:run
```

The backend API will be available at:

```text
http://localhost:8080
```

Test the books endpoint:

```text
http://localhost:8080/api/books
```

### 5. Start the Frontend

Open a second terminal inside:

```text
bookclub-frontend/
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the URL provided by Vite, usually:

```text
http://localhost:5173
```

---

## 🔌 API Endpoints

The backend exposes REST endpoints for authentication, books, favorites, reviews, and administration.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new account |
| POST | `/api/auth/login` | Authenticate a user |

Registration example:

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "password123"
}
```

Login example:

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Books

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/books` | Retrieve books |
| GET | `/api/books?search=...` | Search books |
| GET | `/api/books/{id}` | Retrieve book details |

### Favorites

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/favorites` | Retrieve user favorites |
| POST | `/api/favorites/{bookId}` | Add a favorite |
| DELETE | `/api/favorites/{bookId}` | Remove a favorite |

### Reviews

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/books/{bookId}/reviews` | Retrieve book reviews |
| POST | `/api/books/{bookId}/reviews` | Submit a review |

Review example:

```json
{
  "rating": 5,
  "comment": "An excellent book!"
}
```

### Administration — User Management

These endpoints require administrator authorization.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users` | Retrieve registered users |
| PUT | `/api/users/{id}/block` | Block a user |
| PUT | `/api/users/{id}/unblock` | Unblock a user |
| PUT | `/api/users/{id}/deactivate` | Deactivate an account |
| PUT | `/api/users/{id}/activate` | Activate an account |
| DELETE | `/api/users/{id}` | Delete a user account |

**Security:** Protected endpoints require a valid JWT and the appropriate role. Blocked or deactivated users cannot authenticate.

---

## 🔐 Security

BOOK CLUB uses several security mechanisms:

- **BCrypt:** Passwords are hashed before being stored.
- **JWT:** Tokens are used to authenticate requests.
- **Spring Security:** Controls access to protected API endpoints.
- **Role-based authorization:** Separates regular user permissions from administrator permissions.
- **Account status management:** Blocked and deactivated accounts cannot log in or access protected resources.
- **Environment variables:** Sensitive configuration values are kept outside the public repository.

---

## 🧪 Testing

The application can be tested using:

- **Postman:** Test REST API endpoints, authentication, and authorization.
- **Browser:** Test the React user interface.
- **pgAdmin 4:** Inspect database tables and stored information.

Recommended tests include:

1. Register a new user.
2. Log in with valid credentials.
3. Verify that invalid credentials are rejected.
4. Browse and search for books.
5. Add and remove favorites.
6. Submit a book review.
7. Access the Admin Dashboard with an administrator account.
8. Block and unblock a test user.
9. Activate and deactivate a test account.
10. Delete a disposable test account.
11. Verify that regular users cannot access administrator endpoints.

---

## 🛠️ Troubleshooting

| Problem | Possible Solution |
|---|---|
| Database connection refused | Verify that PostgreSQL is running. |
| Database does not exist | Create the configured database in pgAdmin. |
| Password authentication failed | Check the database username and password. |
| Port 8080 already in use | Stop the other application or change the backend port. |
| Port 5173 already in use | Use the alternative URL provided by Vite. |
| `npm` is not recognized | Install Node.js and reopen the terminal. |
| `mvn` is not recognized | Use the Maven Wrapper or install Maven. |
| Login returns 401 or 403 | Check credentials, account status, and authorization. |
| Frontend cannot reach backend | Verify that the Spring Boot server is running. |

---

## 🔮 Future Improvements

Possible improvements for future versions include:

- Email verification.
- Password reset functionality.
- Book recommendation system.
- Reading progress tracking.
- User profile customization.
- Advanced review moderation.
- Automated backend and frontend tests.
- Production deployment and monitoring.

---

## 👥 Project Team

**BOOK CLUB — Academic Project**

Developed as part of an academic software development project.

---

## 📄 License

This project was developed for educational purposes.

It is a functional academic application and is not intended to be considered a production-ready platform without further security testing, validation, and deployment configuration.

