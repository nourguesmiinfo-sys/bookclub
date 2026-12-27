# 📚 BOOK CLUB
### Where Stories Bring People Together

**BOOK CLUB** is a full-stack application that brings readers together through a shared digital reading community. It provides both a web application and a mobile application connected to the same Spring Boot REST API and PostgreSQL database.

Users can discover books, view book details, publish books (for authorized authors), manage their personal library, share reviews, join reading clubs and communities, and communicate through the platform. Administrators have access to management features.

---

## ✨ Features

### 👤 Authentication and User Management
- User registration and login.
- Secure password hashing using BCrypt.
- JWT-based authentication.
- Role-based access control.
- Protected features for authenticated users.
- Account blocking and deactivation.

### 📖 Book Catalogue and Discovery
- Browse and discover available books.
- Search for books.
- View detailed book information.
- Display book covers and author information.
- Publish books with an authorized author account.

### ❤️ Personal Library and Favorites
- Add books to a personal library or favorites.
- Remove books from the library.
- View saved books associated with the authenticated user.

### ⭐ Reviews and Reading
- View reviews for books.
- Submit ratings and comments.
- Track reading-related information through the application.

### 👥 Clubs and Communities
- Browse book clubs and communities.
- View community content and posts.
- Participate in reading-related interactions.

### 💬 Communication and Notifications
- Access messaging features.
- View notifications.
- Manage the user's profile.

### 🛠️ Administration
- Dedicated administration interface.
- View and manage registered users.
- Search and filter users by role.
- Block and unblock user accounts.
- Activate and deactivate accounts.
- Delete user accounts.
- Manage administrative features available in the application.

Administrative operations are protected by role-based authorization.

---

## 🧰 Technologies Used

| Layer | Technologies |
|---|---|
| Web Frontend | React, Vite, JavaScript, CSS |
| Mobile Frontend | Flutter, Dart |
| Backend | Java, Spring Boot |
| API | REST API |
| Database | PostgreSQL |
| Database Management | pgAdmin 4 |
| Authentication | Spring Security, JWT |
| Password Security | BCrypt |
| Web HTTP Client | Axios |
| Mobile HTTP Client | Flutter API service |
| Development Tools | IntelliJ IDEA, VS Code, Postman |

---

## 🏗️ Project Architecture

The application follows a client-server architecture. The web and mobile applications communicate with the same Spring Boot backend through REST API endpoints. The backend manages business logic, authentication, authorization, and access to the PostgreSQL database.

```text
                       BOOK CLUB
                           |
              +------------+------------+
              |                         |
          WEB CLIENT                MOBILE CLIENT
        React + Vite              Flutter + Dart
              |                         |
              +------------+------------+
                           |
                        REST API
                      Spring Boot
                           |
                  Spring Security + JWT
                           |
                       PostgreSQL
                           |
                        pgAdmin
```


## 🌐 Live Deployment

BOOK CLUB is deployed online using the following services:

| Component | Hosting Platform | Description |
|---|---|---|
| Web Frontend | Vercel | React + Vite application |
| Backend | Render | Spring Boot REST API |
| Database | Render PostgreSQL | Production database shared by the web and mobile clients |

### Access the Live Application

- **Web Application:** https://bookclub-sigma-beige.vercel.app
- **Backend API:** https://bookclub-glhs.onrender.com

### First-Time Access

The production database is separate from the local development database. Therefore, local development accounts are not automatically available online.

New users should register through the live website before logging in.

### Deployment Notes

- The frontend communicates with the backend through the production API URL.
- The backend connects to the production PostgreSQL database.
- Both web and mobile applications use the same backend API.
- Production credentials and environment variables are configured on the hosting platforms and must never be committed to GitHub.
- Render free services may take some time to respond after periods of inactivity.
- The free PostgreSQL database is temporary and should be backed up before its expiration date.


### Project Structure

```text
BOOK-CLUB/
│
├── bookclub-frontend/             # React web application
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
│   └── package.json
│
├── bookclub-mobile/               # Flutter mobile application
│   ├── lib/
│   │   ├── config/
│   │   │   └── app_config.dart
│   │   ├── models/
│   │   │   └── book.dart
│   │   ├── screens/
│   │   │   ├── admin_screen.dart
│   │   │   ├── auth_screen.dart
│   │   │   ├── book_detail_screen.dart
│   │   │   ├── clubs_screen.dart
│   │   │   ├── communities_screen.dart
│   │   │   ├── community_posts_screen.dart
│   │   │   ├── discover_screen.dart
│   │   │   ├── home_shell.dart
│   │   │   ├── library_screen.dart
│   │   │   ├── messages_screen.dart
│   │   │   ├── notifications_screen.dart
│   │   │   ├── profile_screen.dart
│   │   │   └── publish_book_screen.dart
│   │   ├── services/
│   │   │   └── api_service.dart
│   │   ├── widgets/
│   │   │   └── app_widgets.dart
│   │   └── main.dart
│   └── pubspec.yaml
│
├── bookclub-backend/               # Spring Boot REST API
│   └── src/
│       └── main/
│           ├── java/com/bookclub/
│           │   ├── config/
│           │   ├── controller/
│           │   ├── entity/
│           │   ├── repository/
│           │   ├── security/
│           │   └── service/
│           └── resources/
│               └── application.properties
│
├── database/
│   └── bookclub.sql
│
├── START-BACKEND.bat
├── START-FRONTEND.bat
└── README.md
```

---

## ⚙️ Requirements

Install the following tools before running the project:

- **Java 21** or a compatible version.
- **Maven 3.9+** (or the included Maven Wrapper, if available).
- **Node.js 20+** and npm.
- **Flutter SDK** (stable channel).
- **Dart SDK** (included with Flutter).
- **Android Studio** or another configured Flutter development environment.
- **PostgreSQL 15+**.
- **pgAdmin 4**.
- **Git**.

---

## 🚀 Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/nourguesmiinfo-sys/bookclub.git
cd bookclub
```

### 2. Configure the Database

1. Open pgAdmin 4.
2. Connect to your PostgreSQL server.
3. Create the database configured in the backend.
4. Open the `database/bookclub.sql` script if you need to initialize the database manually.
5. Execute the script when applicable.

The backend may create or update tables automatically, depending on its JPA configuration. Make sure the database name and credentials match the backend configuration.

### 3. Configure the Backend

Open:

```text
bookclub-backend/src/main/resources/application.properties
```

Configure the PostgreSQL connection and JWT settings for your local environment.

Example environment variables:

```env
DB_USERNAME=your_postgresql_username
DB_PASSWORD=your_postgresql_password
JWT_SECRET=your_secure_jwt_secret
```

The actual configuration depends on the properties used by the backend.

**Security:** Never commit real database passwords, JWT secrets, or other credentials to GitHub.

### 4. Start the Backend

Open a terminal in `bookclub-backend/`.

If the Maven Wrapper is available on Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

Otherwise, use Maven:

```powershell
mvn spring-boot:run
```

The backend API is usually available at:

```text
http://localhost:8080
```

Books endpoint:

```text
http://localhost:8080/api/books
```

Keep the backend running while using either client.

### 5. Start the Web Application

Open a second terminal in `bookclub-frontend/`:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually:

```text
http://localhost:5173
```

### 6. Start the Mobile Application

Open a terminal in `bookclub-mobile/`:

```bash
flutter pub get
flutter run
```

Make sure an Android emulator or a connected/configured device is available.

#### Mobile API Configuration

The mobile application uses the shared Spring Boot backend. Check:

```text
bookclub-mobile/lib/config/app_config.dart
```

Set the API base URL to an address reachable from the device:

- **Android emulator:** use the host-machine address `10.0.2.2` instead of `localhost` when connecting to a backend running on the development computer.
- **Physical Android device:** use the development computer's local network IP address. The phone and computer should be connected to the same network.
- **Web or desktop testing:** use the appropriate host address for the environment.

Keep the backend port and API paths consistent with the Spring Boot configuration.

---

## 🔌 API Endpoints

The backend provides REST endpoints shared by the web and mobile applications.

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
| POST | `/api/books` | Publish a book (AUTHOR role required) |
| PUT | `/api/books/{id}` | Update a published book (authorized role required) |
| DELETE | `/api/books/{id}` | Delete a published book (authorized role required) |

### Favorites

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/favorites` | Retrieve the authenticated user's favorites |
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

### Administration

Administrative endpoints are protected and require the appropriate authorization.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users` | Retrieve registered users |
| PUT | `/api/users/{id}/block` | Block a user |
| PUT | `/api/users/{id}/unblock` | Unblock a user |
| PUT | `/api/users/{id}/deactivate` | Deactivate an account |
| PUT | `/api/users/{id}/activate` | Activate an account |
| DELETE | `/api/users/{id}` | Delete a user account |

Other application modules, including clubs, communities, posts, messages, and notifications, are implemented through their corresponding backend endpoints.

---

## 🧪 Testing

The project can be tested using:

- **Postman:** test REST API requests, authentication, authorization, and responses.
- **Web browser:** test the React application.
- **Android emulator or physical device:** test the Flutter mobile application.
- **pgAdmin 4:** inspect database tables and stored information.

Recommended tests:

1. Register a user.
2. Log in with valid credentials.
3. Verify that invalid credentials are rejected.
4. Browse and search for books from the web application.
5. Browse and search for books from the mobile application.
6. Add and remove favorite books.
7. Submit a book review.
8. Test book publishing with an account that has the AUTHOR role.
9. Browse clubs and communities.
10. Test messaging and notifications.
11. Access administration features with an administrator account.
12. Verify that users without the required role cannot access protected operations.
13. Verify that data created through one client is available through the other client when supported by the shared backend.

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
| Flutter command is not recognized | Install Flutter and configure the PATH. |
| Mobile application cannot reach the backend | Check the API base URL in `app_config.dart`, device network, and backend status. |
| Login returns 401 or 403 | Check credentials, account status, JWT, and user role. |
| Frontend cannot reach backend | Verify that Spring Boot is running and the API URL is correct. |

---

## 🔐 Security

BOOK CLUB uses several security mechanisms:

- **BCrypt:** passwords are hashed before being stored.
- **JWT:** tokens authenticate requests to protected endpoints.
- **Spring Security:** controls access to backend resources.
- **Role-based authorization:** separates permissions according to user roles.
- **Account status management:** blocked or deactivated accounts cannot access protected functionality.
- **Environment-based configuration:** sensitive values should be kept outside the public repository.

---

## 🔮 Future Improvements

Possible improvements include:

- Email verification.
- Password reset functionality.
- Advanced book recommendation system.
- More detailed reading statistics.
- Additional profile customization.
- Advanced review and content moderation.
- Automated backend, web, and mobile tests.
- Production deployment and monitoring.

---

## 👥 Project Team

**BOOK CLUB — Academic Project**

Developed collaboratively as an academic software development project, including web and mobile application development.

---

## 📄 License

This project was developed for educational purposes.

It is a functional academic application and is not intended to be considered a production-ready platform without further security testing, validation, and deployment configuration.
