# Book Club Mobile (Flutter + Dart)

A native Android frontend for the existing Book Club project. It reuses the **same Spring Boot REST API and the same PostgreSQL database** as the React web application. It does not create a second database and it does not connect directly to PostgreSQL.

## Included mobile features

- Login and registration (Reader / Author)
- Browse and search books
- Book details, reviews and ratings
- Add/remove books from the personal library
- Reading progress: Not started / Reading / Completed
- Browse and join/leave communities
- Community discussions and publishing posts
- Member-to-member messaging
- Notifications and mark-as-read actions
- Author-only book publishing
- Browse and join/leave book clubs
- Profile and sign out
- Admin tools for ADMIN accounts: user block/unblock, activate/deactivate, promote/revoke admin access, report moderation, and platform settings
- Configurable backend URL from the login screen or Profile

## 1. Requirements on Windows

Install:

1. Flutter SDK (stable channel)
2. Android Studio
3. Android SDK and one Android emulator (or a physical Android phone)

Check installation in Command Prompt:

```bash
flutter doctor
```

Resolve the Android toolchain issues shown by `flutter doctor` before continuing.

## 2. Prepare the Android project (one time)

1. Extract this folder to a simple path, for example `C:\Projects\book_club_mobile`.
2. Double-click `setup_windows.bat`.
3. Wait until it says `Setup complete`.

The script generates the standard Android Gradle project files, installs Dart dependencies, adds Internet permission, and allows HTTP requests to your local development backend.

If you prefer the terminal, open this folder and run:

```bash
flutter create --platforms=android --org com.bookclub --project-name book_club_mobile .
copy tooling\AndroidManifest.xml android\app\src\main\AndroidManifest.xml
flutter pub get
```

## 3. Start the existing backend and database

Do not create another PostgreSQL database.

1. Start PostgreSQL using the same database configuration as the web project.
2. Start the existing Spring Boot `BookclubApplication` from IntelliJ (normally port `8080`).
3. Check that the API is running before opening the mobile app.

The mobile application calls endpoints such as `/api/auth/login`, `/api/books`, `/api/favorites`, `/api/communities`, and `/api/book-clubs` on this same backend.

## 4. Choose the correct API address

### Android Emulator (recommended for presentation)

The default address is already configured:

```text
http://10.0.2.2:8080/api
```

`10.0.2.2` is the Android emulator's special address for the computer running the backend. Keep the backend running on the computer.

### Physical Android phone

1. Connect the phone and computer to the same Wi-Fi network.
2. On Windows, open Command Prompt and run `ipconfig`.
3. Find the computer's active Wi-Fi IPv4 address, for example `192.168.1.12`.
4. In the mobile app, tap the settings/network icon on the login page.
5. Enter `http://192.168.1.12:8080/api` (replace the example IP with the real one).
6. Allow the computer's port `8080` through Windows Firewall on the private network if prompted.

Do not use `localhost` from a physical phone: it would point to the phone itself.

## 5. Run the app

Open the extracted `book_club_mobile` folder in Android Studio. Start an emulator, then click Run, or use:

```bash
flutter run
```

For a release APK:

```bash
flutter build apk --release
```

The APK is created at `build\app\outputs\flutter-apk\app-release.apk`.

## 6. Suggested presentation flow

1. Start PostgreSQL and Spring Boot first.
2. Start the Android emulator and launch Book Club Mobile.
3. Sign in with an existing Reader account.
4. Show Discover, search for a book, open its details, add it to My Library, and update reading progress.
5. Open Communities, join a community, open Discussions and publish a post.
6. Open Book Clubs and join a club.
7. Sign out and sign in with an existing Author account if you want to demonstrate role-based access.
8. Sign in with an existing ADMIN account to show the Admin tools (user status, administrator access and platform settings).

The mobile app reads and writes the same records as the web app. For example, a book saved from mobile will also be saved in the same PostgreSQL database and can be seen by the web frontend.

## API / backend notes

- API base URL is saved locally in SharedPreferences.
- JWT is saved locally after successful login and sent as `Authorization: Bearer <token>` on authenticated calls.
- Registration does not allow selecting ADMIN, matching the backend's existing security rule.
- Admin tools appear only when the logged-in user's role is `ADMIN`.
- Flutter native HTTP requests do not use browser CORS rules. The Android manifest includes Internet permission and cleartext HTTP for local development. For a production deployment, use HTTPS and configure Android networking accordingly.

## Troubleshooting

**Cannot reach the server**
- Confirm Spring Boot is running on port 8080.
- Emulator: use `10.0.2.2`, not `localhost`.
- Physical phone: use the computer's Wi-Fi IPv4 address and the same Wi-Fi network.
- Check Windows Firewall for port 8080.

**401 Unauthorized**
- Sign out and sign in again to obtain a current JWT.

**403 Forbidden**
- The account may be blocked/deactivated, or the requested action may require another role. Use the correct existing Reader, Author or Admin account.

**Android toolchain / Gradle error**
- Run `flutter doctor` and install the Android SDK components requested by Android Studio.
- Then run `flutter clean` and `flutter pub get`.
