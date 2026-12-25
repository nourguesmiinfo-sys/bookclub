@echo off
setlocal
cd /d "%~dp0"
echo ==============================================
echo   BOOK CLUB - Flutter Android project setup
echo ==============================================
where flutter >nul 2>nul
if errorlevel 1 (
  echo Flutter was not found. Install Flutter and add flutter\bin to PATH.
  pause
  exit /b 1
)
if not exist android\app\src\main\AndroidManifest.xml (
  echo Creating Android platform files...
  flutter create --platforms=android --org com.bookclub --project-name book_club_mobile .
  if errorlevel 1 (
    echo Flutter project generation failed.
    pause
    exit /b 1
  )
)
copy /Y tooling\AndroidManifest.xml android\app\src\main\AndroidManifest.xml >nul
if errorlevel 1 (
  echo Could not configure AndroidManifest.xml.
  pause
  exit /b 1
)
echo Installing Dart dependencies...
flutter pub get
if errorlevel 1 (
  echo Dependency installation failed.
  pause
  exit /b 1
)
echo.
echo Setup complete. Open this folder in Android Studio and run the app.
pause
