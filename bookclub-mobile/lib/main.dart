import 'package:flutter/material.dart';
import 'screens/auth_screen.dart';
import 'screens/home_shell.dart';
import 'services/api_service.dart';
import 'widgets/app_widgets.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await ApiService.instance.initialize();
  runApp(const BookClubApp());
}

class BookClubApp extends StatefulWidget {
  const BookClubApp({super.key});
  @override
  State<BookClubApp> createState() => _BookClubAppState();
}

class _BookClubAppState extends State<BookClubApp> {
  void _refresh() => setState(() {});

  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'Book Club',
    debugShowCheckedModeBanner: false,
    theme: ThemeData(
      useMaterial3: true,
      scaffoldBackgroundColor: paper,
      colorScheme: ColorScheme.fromSeed(seedColor: rust, primary: ink, secondary: rust, surface: paper),
      appBarTheme: const AppBarTheme(backgroundColor: paper, foregroundColor: ink, elevation: 0, centerTitle: false),
      inputDecorationTheme: InputDecorationTheme(filled: true, fillColor: const Color(0xFFF7F4EF), border: OutlineInputBorder(borderRadius: BorderRadius.circular(13), borderSide: BorderSide.none), enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(13), borderSide: const BorderSide(color: Color(0xFFEAE4DC))), focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(13), borderSide: const BorderSide(color: rust, width: 1.4))),
      filledButtonTheme: FilledButtonThemeData(style: FilledButton.styleFrom(backgroundColor: ink, foregroundColor: Colors.white, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)), padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 13))),
      navigationBarTheme: const NavigationBarThemeData(backgroundColor: Colors.white, indicatorColor: Color(0xFFF1E5DC), labelTextStyle: WidgetStatePropertyAll(TextStyle(fontSize: 11, fontWeight: FontWeight.w600))),
    ),
    home: ApiService.instance.isLoggedIn ? HomeShell(onLogout: _refresh) : AuthScreen(onAuthenticated: _refresh),
  );
}
