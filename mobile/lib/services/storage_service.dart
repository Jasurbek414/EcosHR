import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/user_model.dart';

class StorageService {
  static const String _tokenKey = 'ecoshr_token';
  static const String _userKey = 'ecoshr_user';
  static const String _langKey = 'ecoshr_lang';
  static const String _themeKey = 'ecoshr_theme_dark';
  static const String _apiUrlKey = 'ecoshr_api_url';

  // In-memory kesh (Platform channel / SharedPreferences xatoliklarida zaxira)
  static String? _memToken;
  static UserModel? _memUser;
  static String? _memLang;
  static bool? _memDark;
  static String? _memApiUrl;

  static Future<void> saveSession(String token, UserModel user) async {
    _memToken = token;
    _memUser = user;
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_tokenKey, token);
      await prefs.setString(_userKey, jsonEncode(user.toJson()));
    } catch (e) {
      debugPrint('SharedPreferences saveSession ogohlantirish: $e');
    }
  }

  static Future<UserModel?> getUser() async {
    if (_memUser != null) return _memUser;
    try {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString(_userKey);
      if (raw == null) return null;
      _memUser = UserModel.fromJson(jsonDecode(raw));
      return _memUser;
    } catch (e) {
      debugPrint('SharedPreferences getUser ogohlantirish: $e');
      return _memUser;
    }
  }

  static Future<String?> getToken() async {
    if (_memToken != null) return _memToken;
    try {
      final prefs = await SharedPreferences.getInstance();
      _memToken = prefs.getString(_tokenKey);
      return _memToken;
    } catch (e) {
      return _memToken;
    }
  }

  static Future<void> clearSession() async {
    _memToken = null;
    _memUser = null;
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.remove(_tokenKey);
      await prefs.remove(_userKey);
    } catch (e) {
      debugPrint('SharedPreferences clearSession ogohlantirish: $e');
    }
  }

  static Future<void> saveLanguage(String langCode) async {
    _memLang = langCode;
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_langKey, langCode);
    } catch (_) {}
  }

  static Future<String> getLanguage() async {
    if (_memLang != null) return _memLang!;
    try {
      final prefs = await SharedPreferences.getInstance();
      _memLang = prefs.getString(_langKey) ?? 'uz';
      return _memLang!;
    } catch (_) {
      return 'uz';
    }
  }

  static Future<void> saveThemeMode(bool isDark) async {
    _memDark = isDark;
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setBool(_themeKey, isDark);
    } catch (_) {}
  }

  static Future<bool> isDarkMode() async {
    if (_memDark != null) return _memDark!;
    try {
      final prefs = await SharedPreferences.getInstance();
      _memDark = prefs.getBool(_themeKey) ?? false;
      return _memDark!;
    } catch (_) {
      return false;
    }
  }

  static Future<void> saveApiUrl(String url) async {
    _memApiUrl = url;
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_apiUrlKey, url);
    } catch (_) {}
  }

  static Future<String?> getCustomApiUrl() async {
    if (_memApiUrl != null) return _memApiUrl;
    try {
      final prefs = await SharedPreferences.getInstance();
      _memApiUrl = prefs.getString(_apiUrlKey);
      return _memApiUrl;
    } catch (_) {
      return _memApiUrl;
    }
  }
}
