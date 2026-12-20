import 'package:flutter/material.dart';

class AppConstants {
  static const String appName = 'EcosHR';
  static const String appVersion = 'v2.4 Enterprise';
  
  // Standart API Manzillari
  static const String defaultApiUrl = 'https://api.ecoshr.uz/api';
  static const String localApiUrl = 'http://10.0.2.2:8080/api';
  static const String defaultDomain = 'orient-tech';

  // Face ID Terminal sozlamalari (EcosHR mustaqil ISUP 5.0)
  static const String defaultTerminalIp = '192.168.1.100';
  static const String defaultServerIp = '62.169.27.106';
  static const int defaultIsupPort = 7670;
  static const String defaultIsupKey = 'Ecos2026';

  // Ranglar palitrasi
  static const Color primaryBlue = Color(0xFF2563EB); // Royal Blue
  static const Color secondaryBlue = Color(0xFF1D4ED8);
  static const Color accentIndigo = Color(0xFF4F46E5);
  static const Color accentCyan = Color(0xFF06B6D4);
  static const Color successGreen = Color(0xFF10B981);
  static const Color warningOrange = Color(0xFFF59E0B);
  static const Color dangerRed = Color(0xFFEF4444);

  // Kunduzgi va tungi ranglar
  static const Color lightBg = Color(0xFFF8FAFC);
  static const Color lightCard = Colors.white;
  static const Color lightText = Color(0xFF0F172A);
  static const Color lightTextSecondary = Color(0xFF64748B);

  static const Color darkBg = Color(0xFF0F172A);
  static const Color darkCard = Color(0xFF1E293B);
  static const Color darkCardElevated = Color(0xFF334155);
  static const Color darkText = Color(0xFFF8FAFC);
  static const Color darkTextSecondary = Color(0xFF94A3B8);
}
