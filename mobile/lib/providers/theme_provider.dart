import 'package:flutter/material.dart';
import '../services/storage_service.dart';

class ThemeProvider with ChangeNotifier {
  bool _isDarkMode = false;
  String _localeCode = 'uz'; // 'uz', 'oz', 'ru', 'en'
  Color _accentColor = const Color(0xFF2563EB); // Royal Blue

  bool get isDarkMode => _isDarkMode;
  Locale get currentLocale => _localeCode == 'oz' ? const Locale('uz', 'Cyrl') : Locale(_localeCode);
  String get localeCode => _localeCode;
  Color get accentColor => _accentColor;

  ThemeProvider() {
    _loadPreferences();
  }

  Future<void> _loadPreferences() async {
    _isDarkMode = await StorageService.isDarkMode();
    _localeCode = await StorageService.getLanguage();
    notifyListeners();
  }

  Future<void> toggleTheme(bool isDark) async {
    _isDarkMode = isDark;
    await StorageService.saveThemeMode(isDark);
    notifyListeners();
  }

  Future<void> setLocale(String code) async {
    _localeCode = code;
    await StorageService.saveLanguage(code);
    notifyListeners();
  }

  void setAccentColor(Color color) {
    _accentColor = color;
    notifyListeners();
  }
}
