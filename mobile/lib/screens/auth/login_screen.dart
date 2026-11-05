import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../config/app_constants.dart';
import '../../providers/auth_provider.dart';
import '../../providers/theme_provider.dart';
import '../../services/notification_service.dart';
import '../../utils/url_launcher_util.dart';
import '../main_shell.dart';
import 'register_screen.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({Key? key}) : super(key: key);

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _domainController = TextEditingController(text: 'orient-tech');
  final _userController = TextEditingController(text: 'jasurbek');
  final _passController = TextEditingController(text: 'admin123');

  bool _obscurePass = true;
  bool _rememberMe = true;

  @override
  void dispose() {
    _domainController.dispose();
    _userController.dispose();
    _passController.dispose();
    super.dispose();
  }

  void _submit() async {
    final auth = Provider.of<AuthProvider>(context, listen: false);
    final success = await auth.login(
      domain: _domainController.text.trim(),
      username: _userController.text.trim(),
      password: _passController.text.trim(),
    );

    if (success && mounted) {
      // Telefonning eng yuqori qismida (Status Bar / Heads-up) tizim bildirishnomasi chiqarish
      NotificationService().showSystemNotification(
        title: "EcosHR — Tizimga muvaffaqiyatli kirildi",
        body: "Xush kelibsiz, ${_userController.text}! Biometrik monitoring faol.",
      );

      Navigator.of(context).pushReplacement(
        PageRouteBuilder(
          pageBuilder: (_, __, ___) => const MainShell(),
          transitionsBuilder: (_, anim, __, child) => FadeTransition(opacity: anim, child: child),
          transitionDuration: const Duration(milliseconds: 300),
        ),
      );
    } else if (!success && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Row(
            children: [
              const Icon(Icons.error_outline_rounded, color: Colors.white, size: 20),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  auth.errorMessage ?? 'Kirishda xatolik yuz berdi',
                  style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
                ),
              ),
            ],
          ),
          backgroundColor: AppConstants.dangerRed,
          behavior: SnackBarBehavior.floating,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          margin: const EdgeInsets.all(16),
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Provider.of<ThemeProvider>(context);
    final auth = Provider.of<AuthProvider>(context);
    final isDark = Theme.of(context).brightness == Brightness.dark;

    final primaryColor = AppConstants.primaryBlue;
    final cardBg = isDark ? const Color(0xFF131B2E) : Colors.white;
    final borderColor = isDark ? Colors.white.withOpacity(0.08) : const Color(0xFFE2E8F0);

    return Scaffold(
      resizeToAvoidBottomInset: false, // Skroll bo'lmasligi va 1 ta sahifada sig'ishi uchun
      backgroundColor: isDark ? const Color(0xFF090D16) : const Color(0xFFF6F8FC),
      body: Stack(
        children: [
          // 1. Ambient Gradient yoritgichlar
          Positioned(
            top: -80,
            right: -60,
            child: Container(
              width: 260,
              height: 260,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: RadialGradient(
                  colors: [primaryColor.withOpacity(isDark ? 0.20 : 0.10), Colors.transparent],
                ),
              ),
            ),
          ),
          Positioned(
            bottom: -60,
            left: -60,
            child: Container(
              width: 240,
              height: 240,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: RadialGradient(
                  colors: [const Color(0xFF6366F1).withOpacity(isDark ? 0.16 : 0.08), Colors.transparent],
                ),
              ),
            ),
          ),

          // 2. Butunlay 1 ta ekranga sig'uvchi Non-Scrolling Layout
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // A. TOP BAR (Til va Rejim)
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      // Til tanlash Pill
                      Container(
                        height: 34,
                        padding: const EdgeInsets.symmetric(horizontal: 10),
                        decoration: BoxDecoration(
                          color: cardBg.withOpacity(0.9),
                          borderRadius: BorderRadius.circular(17),
                          border: Border.all(color: borderColor),
                        ),
                        child: DropdownButtonHideUnderline(
                          child: DropdownButton<String>(
                            value: theme.localeCode,
                            icon: const Icon(Icons.keyboard_arrow_down_rounded, size: 16),
                            items: const [
                              DropdownMenuItem(value: 'uz', child: Text("🇺🇿 O'zbekcha", style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600))),
                              DropdownMenuItem(value: 'oz', child: Text("🇺🇿 Ўзбекча", style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600))),
                              DropdownMenuItem(value: 'ru', child: Text("🇷🇺 Русский", style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600))),
                              DropdownMenuItem(value: 'en', child: Text("🇬🇧 English", style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600))),
                            ],
                            onChanged: (code) {
                              if (code != null) theme.setLocale(code);
                            },
                          ),
                        ),
                      ),

                      // Tungi rejim
                      InkWell(
                        onTap: () => theme.toggleTheme(!isDark),
                        borderRadius: BorderRadius.circular(17),
                        child: Container(
                          width: 34,
                          height: 34,
                          decoration: BoxDecoration(
                            color: cardBg.withOpacity(0.9),
                            shape: BoxShape.circle,
                            border: Border.all(color: borderColor),
                          ),
                          child: Icon(
                            isDark ? Icons.light_mode_rounded : Icons.dark_mode_rounded,
                            size: 17,
                            color: isDark ? const Color(0xFFFBBF24) : const Color(0xFF475569),
                          ),
                        ),
                      ),
                    ],
                  ),

                  // B. HEADER LOGO & BREND
                  Column(
                    children: [
                      Container(
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(20),
                          boxShadow: [
                            BoxShadow(
                              color: primaryColor.withOpacity(0.3),
                              blurRadius: 20,
                              offset: const Offset(0, 8),
                            ),
                          ],
                        ),
                        child: ClipRRect(
                          borderRadius: BorderRadius.circular(20),
                          child: Image.asset(
                            'assets/logo.png',
                            width: 62,
                            height: 62,
                            fit: BoxFit.cover,
                          ),
                        ),
                      ),
                      const SizedBox(height: 10),
                      Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text(
                            'Ecos',
                            style: TextStyle(
                              fontSize: 24,
                              fontWeight: FontWeight.w900,
                              letterSpacing: -0.6,
                              color: isDark ? Colors.white : const Color(0xFF0F172A),
                            ),
                          ),
                          ShaderMask(
                            shaderCallback: (bounds) => const LinearGradient(
                              colors: [Color(0xFF38BDF8), Color(0xFF6366F1)],
                            ).createShader(bounds),
                            child: const Text(
                              'HR',
                              style: TextStyle(
                                fontSize: 24,
                                fontWeight: FontWeight.w900,
                                letterSpacing: -0.6,
                                color: Colors.white,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 2),
                      Text(
                        'Smart Biometric & Attendance Suite',
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w600,
                          letterSpacing: 0.8,
                          color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
                        ),
                      ),
                    ],
                  ),

                  // C. ASOSIY KIRISH FORMASI (GLASS CARD)
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
                    decoration: BoxDecoration(
                      color: cardBg,
                      borderRadius: BorderRadius.circular(22),
                      border: Border.all(color: borderColor, width: 1.2),
                      boxShadow: [
                        BoxShadow(
                          color: isDark ? Colors.black.withOpacity(0.35) : const Color(0xFF64748B).withOpacity(0.08),
                          blurRadius: 24,
                          offset: const Offset(0, 8),
                        ),
                      ],
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        // Maydon 1: Kompaniya kodi
                        _buildInputField(
                          controller: _domainController,
                          hint: "Kompaniya kodi (masalan: orient-tech)",
                          icon: Icons.business_rounded,
                          isDark: isDark,
                          borderColor: borderColor,
                        ),
                        const SizedBox(height: 10),

                        // Maydon 2: Foydalanuvchi nomi
                        _buildInputField(
                          controller: _userController,
                          hint: "Foydalanuvchi logini",
                          icon: Icons.person_rounded,
                          isDark: isDark,
                          borderColor: borderColor,
                        ),
                        const SizedBox(height: 10),

                        // Maydon 3: Parol
                        _buildInputField(
                          controller: _passController,
                          hint: "Maxfiy parol",
                          icon: Icons.lock_rounded,
                          isDark: isDark,
                          borderColor: borderColor,
                          isPassword: true,
                          obscureText: _obscurePass,
                          onToggleVisibility: () => setState(() => _obscurePass = !_obscurePass),
                        ),
                        const SizedBox(height: 12),

                        // Eslab qolish
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Row(
                              children: [
                                SizedBox(
                                  width: 20,
                                  height: 20,
                                  child: Checkbox(
                                    value: _rememberMe,
                                    activeColor: primaryColor,
                                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(5)),
                                    onChanged: (val) => setState(() => _rememberMe = val ?? true),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Text(
                                  'Meni eslab qol',
                                  style: TextStyle(
                                    fontSize: 12.5,
                                    fontWeight: FontWeight.w600,
                                    color: isDark ? const Color(0xFFCBD5E1) : const Color(0xFF334155),
                                  ),
                                ),
                              ],
                            ),
                            Text(
                              'Yordam?',
                              style: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                                color: primaryColor,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 16),

                        // Tizimga kirish tugmasi
                        auth.isLoading
                            ? Container(
                                height: 48,
                                decoration: BoxDecoration(
                                  color: primaryColor.withOpacity(0.12),
                                  borderRadius: BorderRadius.circular(14),
                                  border: Border.all(color: primaryColor.withOpacity(0.3)),
                                ),
                                child: const Center(
                                  child: Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2.2)),
                                      SizedBox(width: 10),
                                      Text("Tekshirilmoqda...", style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13.5)),
                                    ],
                                  ),
                                ),
                              )
                            : Container(
                                height: 48,
                                decoration: BoxDecoration(
                                  gradient: const LinearGradient(
                                    colors: [Color(0xFF2563EB), Color(0xFF1D4ED8), Color(0xFF4F46E5)],
                                  ),
                                  borderRadius: BorderRadius.circular(14),
                                  boxShadow: [
                                    BoxShadow(
                                      color: primaryColor.withOpacity(0.35),
                                      blurRadius: 14,
                                      offset: const Offset(0, 6),
                                    ),
                                  ],
                                ),
                                child: Material(
                                  color: Colors.transparent,
                                  child: InkWell(
                                    onTap: _submit,
                                    borderRadius: BorderRadius.circular(14),
                                    child: const Center(
                                      child: Row(
                                        mainAxisSize: MainAxisSize.min,
                                        children: [
                                          Text(
                                            'Tizimga kirish',
                                            style: TextStyle(
                                              color: Colors.white,
                                              fontSize: 15,
                                              fontWeight: FontWeight.w800,
                                              letterSpacing: 0.3,
                                            ),
                                          ),
                                          SizedBox(width: 8),
                                          Icon(Icons.arrow_forward_rounded, color: Colors.white, size: 18),
                                        ],
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                      ],
                    ),
                  ),

                  // D. FOOTER: RO'YXATDAN O'TISH & VERSIYA
                  Column(
                    children: [
                      InkWell(
                        onTap: () => _showTrialOptionsDialog(context),
                        child: RichText(
                          text: TextSpan(
                            style: TextStyle(
                              fontSize: 12.5,
                              color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
                            ),
                            children: [
                              const TextSpan(text: "Kompaniyangiz bormi? "),
                              TextSpan(
                                text: "7 kunlik bepul sinov",
                                style: TextStyle(color: primaryColor, fontWeight: FontWeight.w800),
                              ),
                            ],
                          ),
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'EcosHR Enterprise • v2.8 (2026)',
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.w600,
                          color: isDark ? Colors.white24 : Colors.black26,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildInputField({
    required TextEditingController controller,
    required String hint,
    required IconData icon,
    required bool isDark,
    required Color borderColor,
    bool isPassword = false,
    bool obscureText = false,
    VoidCallback? onToggleVisibility,
  }) {
    final inputBg = isDark ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC);
    return Container(
      height: 46,
      decoration: BoxDecoration(
        color: inputBg,
        borderRadius: BorderRadius.circular(13),
        border: Border.all(color: borderColor),
      ),
      child: TextField(
        controller: controller,
        obscureText: isPassword ? obscureText : false,
        style: TextStyle(
          fontSize: 14,
          fontWeight: FontWeight.w600,
          color: isDark ? Colors.white : const Color(0xFF0F172A),
        ),
        decoration: InputDecoration(
          hintText: hint,
          hintStyle: TextStyle(
            color: isDark ? const Color(0xFF64748B) : const Color(0xFF94A3B8),
            fontSize: 13.5,
            fontWeight: FontWeight.w500,
          ),
          prefixIcon: Icon(icon, size: 19, color: const Color(0xFF64748B)),
          suffixIcon: isPassword
              ? IconButton(
                  icon: Icon(
                    obscureText ? Icons.visibility_off_rounded : Icons.visibility_rounded,
                    size: 19,
                    color: const Color(0xFF64748B),
                  ),
                  onPressed: onToggleVisibility,
                )
              : null,
          border: InputBorder.none,
          contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        ),
      ),
    );
  }

  void _showTrialOptionsDialog(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    showModalBottomSheet(
      context: context,
      backgroundColor: isDark ? const Color(0xFF0F172A) : Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) {
        return Padding(
          padding: const EdgeInsets.fromLTRB(20, 20, 20, 32),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    '7 Kunlik Bepul Sinov Hisobi',
                    style: TextStyle(fontWeight: FontWeight.w800, fontSize: 18),
                  ),
                  IconButton(
                    icon: const Icon(Icons.close_rounded),
                    onPressed: () => Navigator.pop(ctx),
                  ),
                ],
              ),
              const SizedBox(height: 6),
              Text(
                'Ro‘yxatdan o‘tish usulini tanlang. Ikkala holatda ham Web va Mobil ilovadan to‘liq foydalana olasiz:',
                style: TextStyle(fontSize: 12.5, color: isDark ? Colors.white70 : Colors.black87),
              ),
              const SizedBox(height: 18),

              // Variant 1: Telegram Bot
              InkWell(
                onTap: () {
                  Navigator.pop(ctx);
                  UrlLauncherUtil.openTelegramBot('trial');
                },
                borderRadius: BorderRadius.circular(16),
                child: Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: const Color(0xFF0284C7).withOpacity(isDark ? 0.2 : 0.1),
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: const Color(0xFF0284C7), width: 1.5),
                  ),
                  child: const Row(
                    children: [
                      Icon(Icons.send_rounded, color: Color(0xFF0284C7), size: 24),
                      SizedBox(width: 14),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Telegram Bot orqali ochish',
                              style: TextStyle(fontWeight: FontWeight.w800, fontSize: 14, color: Color(0xFF0284C7)),
                            ),
                            SizedBox(height: 2),
                            Text(
                              '@ecosHR_bot orqali 30 soniyada domen va ma’lumotlarni oling',
                              style: TextStyle(fontSize: 11.5, color: Colors.grey),
                            ),
                          ],
                        ),
                      ),
                      Icon(Icons.arrow_forward_ios_rounded, size: 14, color: Color(0xFF0284C7)),
                    ],
                  ),
                ),
              ),

              const SizedBox(height: 12),

              // Variant 2: Mobil ilovada ochish
              InkWell(
                onTap: () {
                  Navigator.pop(ctx);
                  Navigator.push(context, MaterialPageRoute(builder: (_) => const RegisterScreen()));
                },
                borderRadius: BorderRadius.circular(16),
                child: Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: isDark ? Colors.white.withOpacity(0.04) : const Color(0xFFF8FAFC),
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: isDark ? Colors.white12 : Colors.grey.shade200),
                  ),
                  child: const Row(
                    children: [
                      Icon(Icons.app_registration_rounded, color: AppConstants.primaryBlue, size: 24),
                      SizedBox(width: 14),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Mobil Ilovada ochish',
                              style: TextStyle(fontWeight: FontWeight.w800, fontSize: 14),
                            ),
                            SizedBox(height: 2),
                            Text(
                              'Kompaniya nomi, login va parolni kiritib darhol kiring',
                              style: TextStyle(fontSize: 11.5, color: Colors.grey),
                            ),
                          ],
                        ),
                      ),
                      Icon(Icons.arrow_forward_ios_rounded, size: 14, color: Colors.grey),
                    ],
                  ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}
