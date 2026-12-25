
import 'package:flutter/foundation.dart';

class AppConfig {
  AppConfig._();

  static String get defaultApiBaseUrl {
    if (kIsWeb) {
      // Chrome and Edge
      return 'http://localhost:8080/api';
    }

    // Android emulator
    return 'http://10.0.2.2:8080/api';
  }

  static const String appName = 'Book Club';
}
