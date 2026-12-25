import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import '../config/app_config.dart';

class ApiException implements Exception {
  final String message;
  final int? statusCode;
  ApiException(this.message, [this.statusCode]);
  @override
  String toString() => message;
}

class ApiService {
  ApiService._();
  static final ApiService instance = ApiService._();

  static const _tokenKey = 'bc_mobile_token';
  static const _userKey = 'bc_mobile_user';
  static const _baseUrlKey = 'bc_mobile_api_base_url';

  String? _token;
  Map<String, dynamic>? currentUser;
  String _baseUrl = AppConfig.defaultApiBaseUrl;

  String get baseUrl => _baseUrl;
  bool get isLoggedIn => _token != null && currentUser != null;
  String get role => '${currentUser?['role'] ?? 'READER'}';

  Future<void> initialize() async {
    final prefs = await SharedPreferences.getInstance();
    _token = prefs.getString(_tokenKey);
    _baseUrl = prefs.getString(_baseUrlKey) ?? AppConfig.defaultApiBaseUrl;
    final rawUser = prefs.getString(_userKey);
    if (rawUser != null) {
      try {
        currentUser = Map<String, dynamic>.from(jsonDecode(rawUser));
      } catch (_) {
        currentUser = null;
      }
    }
  }

  Future<void> saveBaseUrl(String value) async {
    final cleaned = value.trim().replaceAll(RegExp(r'/+$'), '');
    if (cleaned.isEmpty) throw ApiException('Enter a valid API address.');
    _baseUrl = cleaned.endsWith('/api') ? cleaned : '$cleaned/api';
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_baseUrlKey, _baseUrl);
  }

  Future<void> saveSession(Map<String, dynamic> response) async {
    _token = '${response['token']}';
    currentUser = {
      'id': response['id'],
      'name': response['name'],
      'email': response['email'],
      'role': response['role'],
      'avatarUrl': response['avatarUrl'],
    };
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_tokenKey, _token!);
    await prefs.setString(_userKey, jsonEncode(currentUser));
  }

  Future<void> logout() async {
    _token = null;
    currentUser = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_tokenKey);
    await prefs.remove(_userKey);
  }

  Uri _uri(String path, [Map<String, String>? query]) {
    final root = _baseUrl.replaceAll(RegExp(r'/+$'), '');
    final cleanPath = path.startsWith('/') ? path : '/$path';
    return Uri.parse('$root$cleanPath').replace(queryParameters: query);
  }

  Map<String, String> _headers({bool jsonBody = false}) => {
        'Accept': 'application/json',
        if (jsonBody) 'Content-Type': 'application/json',
        if (_token != null) 'Authorization': 'Bearer $_token',
      };

  dynamic _decode(http.Response response) {
    dynamic data;
    if (response.body.isNotEmpty) {
      try {
        data = jsonDecode(response.body);
      } catch (_) {
        data = response.body;
      }
    }
    if (response.statusCode < 200 || response.statusCode >= 300) {
      String message = 'Request failed (${response.statusCode}).';
      if (data is Map) {
        message = '${data['message'] ?? data['error'] ?? message}';
      } else if (data is String && data.isNotEmpty) {
        message = data;
      }
      throw ApiException(message, response.statusCode);
    }
    return data;
  }

  Future<dynamic> get(String path, {Map<String, String>? query}) async {
    try {
      final response = await http.get(_uri(path, query), headers: _headers()).timeout(const Duration(seconds: 20));
      return _decode(response);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException('Cannot reach the server. Check that Spring Boot is running and the API address is correct.');
    }
  }

  Future<dynamic> post(String path, [Map<String, dynamic>? body]) async {
    try {
      final response = await http.post(_uri(path), headers: _headers(jsonBody: true), body: jsonEncode(body ?? {})).timeout(const Duration(seconds: 20));
      return _decode(response);
    } on ApiException {
      rethrow;
    } catch (_) {
      throw ApiException('Cannot reach the server. Check your connection and API address.');
    }
  }

  Future<dynamic> put(String path, [Map<String, dynamic>? body]) async {
    try {
      final response = await http.put(_uri(path), headers: _headers(jsonBody: true), body: jsonEncode(body ?? {})).timeout(const Duration(seconds: 20));
      return _decode(response);
    } on ApiException {
      rethrow;
    } catch (_) {
      throw ApiException('Cannot reach the server. Check your connection and API address.');
    }
  }

  Future<dynamic> delete(String path) async {
    try {
      final response = await http.delete(_uri(path), headers: _headers()).timeout(const Duration(seconds: 20));
      return _decode(response);
    } on ApiException {
      rethrow;
    } catch (_) {
      throw ApiException('Cannot reach the server. Check your connection and API address.');
    }
  }
}
