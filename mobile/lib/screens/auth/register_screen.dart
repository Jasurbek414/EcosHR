import 'package:flutter/material.dart';
import '../../config/app_constants.dart';
import '../../services/api_service.dart';
import '../../services/notification_service.dart';
import '../../utils/url_launcher_util.dart';
import '../main_shell.dart';

class RegisterScreen extends StatefulWidget {
  const RegisterScreen({Key? key}) : super(key: key);

  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  final _compNameController = TextEditingController();
  final _usernameController = TextEditingController();
  final _passController = TextEditingController();
  final _phoneController = TextEditingController(text: '+998 ');

  String _generatedDomain = '';
  bool _obscurePass = true;
  bool _isLoading = false;

  @override
  void dispose() {
    _compNameController.dispose();
    _usernameController.dispose();
    _passController.dispose();
    _phoneController.dispose();
    super.dispose();
  }

  void _onCompanyNameChanged(String val) {
    setState(() {
      final clean = val.toLowerCase().replaceAll(RegExp(r'[^a-z0-9]'), '-').replaceAll(RegExp(r'-+'), '-').trim();
      _generatedDomain = clean.isNotEmpty ? clean : 'kompaniya';
      if (_usernameController.text.isEmpty && clean.isNotEmpty) {
        _usernameController.text = 'admin';
      }
    });
  }

  void _submitTrial() async {
    final comp = _compNameController.text.trim();
    final user = _usernameController.text.trim().toLowerCase();
    final pass = _passController.text.trim();
    final phone = _phoneController.text.trim();

    if (comp.isEmpty || user.isEmpty || pass.isEmpty) {
      _showToast("Iltimos, barcha majburiy maydonlarni to‘ldiring!");
      return;
    }

    setState(() => _isLoading = true);

    final res = await ApiService.registerTrial(
      companyName: comp,
      username: user,
      password: pass,
      phone: phone,
    );

    setState(() => _isLoading = false);

    if (res['success'] == true && mounted) {
      final domain = res['domain'] ?? _generatedDomain;
      final expires = res['trial_expires'] ?? '7 kun';

      _showSuccessDialog(
        company: comp,
        domain: domain,
        username: user,
        password: pass,
        expires: expires,
      );
    } else if (mounted) {
      _showToast(res['error']?.toString() ?? "Ro‘yxatdan o‘tishda xatolik");
    }
  }

  void _showSuccessDialog({
    required String company,
    required String domain,
    required String username,
    required String password,
    required String expires,
  }) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) {
        return AlertDialog(
          backgroundColor: isDark ? const Color(0xFF0F172A) : Colors.white,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
          title: const Row(
            children: [
              Text('🎉', style: TextStyle(fontSize: 24)),
              SizedBox(width: 8),
              Expanded(
                child: Text(
                  '7 Kunlik Sinov Faollashdi!',
                  style: TextStyle(fontWeight: FontWeight.w800, fontSize: 18),
                ),
              ),
            ],
          ),
          content: SingleChildScrollView(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  'Sizning korporativ hisobingiz muvaffaqiyatli ochildi. Web va Mobil ilovadan ushbu ma’lumotlar bilan kirishingiz mumkin:',
                  style: TextStyle(fontSize: 12.5, color: isDark ? Colors.white70 : Colors.black87),
                ),
                const SizedBox(height: 14),
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: isDark ? Colors.white.withOpacity(0.05) : const Color(0xFFF1F5F9),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: AppConstants.primaryBlue.withOpacity(0.3)),
                  ),
                  child: Column(
                    children: [
                      _buildCredRow('Kompaniya kodi (domen)', domain, isHighlight: true),
                      const Divider(height: 12),
                      _buildCredRow('Login', username),
                      const Divider(height: 12),
                      _buildCredRow('Parol', password),
                      const Divider(height: 12),
                      _buildCredRow('Sinov muddati', expires),
                    ],
                  ),
                ),
                const SizedBox(height: 14),
                Container(
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: const Color(0xFF10B981).withOpacity(0.1),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: const Row(
                    children: [
                      Icon(Icons.check_circle_rounded, color: Color(0xFF10B981), size: 18),
                      SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          'Web: https://hr.ecos.uz orqali ham to‘liq boshqarishingiz mumkin.',
                          style: TextStyle(fontSize: 11.5, color: Color(0xFF047857), fontWeight: FontWeight.w600),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          actions: [
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () {
                  Navigator.pop(ctx);
                  // Push main shell
                  NotificationService().showSystemNotification(
                    title: "EcosHR — Sinov hisobi faol!",
                    body: "$company uchun 7 kunlik bepul monitoring boshlandi.",
                  );
                  Navigator.of(context).pushAndRemoveUntil(
                    MaterialPageRoute(builder: (_) => const MainShell()),
                    (route) => false,
                  );
                },
                style: ElevatedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(vertical: 12),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                ),
                child: const Text('Tizimga kirish', style: TextStyle(fontWeight: FontWeight.w800)),
              ),
            ),
          ],
        );
      },
    );
  }

  Widget _buildCredRow(String label, String value, {bool isHighlight = false}) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(label, style: const TextStyle(fontSize: 11.5, color: Colors.grey)),
        SelectableText(
          value,
          style: TextStyle(
            fontSize: 12.5,
            fontWeight: FontWeight.w800,
            color: isHighlight ? AppConstants.primaryBlue : null,
          ),
        ),
      ],
    );
  }

  void _showToast(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message, style: const TextStyle(fontWeight: FontWeight.w600)),
        backgroundColor: AppConstants.dangerRed,
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        margin: const EdgeInsets.all(16),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return Scaffold(
      appBar: AppBar(
        title: const Text('7 Kunlik Bepul Sinov', style: TextStyle(fontWeight: FontWeight.w800)),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(20, 12, 20, 40),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // TELEGRAM BOT TUGMASI (Banner)
              InkWell(
                onTap: () => UrlLauncherUtil.openTelegramBot('trial'),
                borderRadius: BorderRadius.circular(18),
                child: Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(
                      colors: [Color(0xFF0284C7), Color(0xFF0369A1)],
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                    ),
                    borderRadius: BorderRadius.circular(18),
                    boxShadow: [
                      BoxShadow(
                        color: const Color(0xFF0284C7).withOpacity(0.3),
                        blurRadius: 14,
                        offset: const Offset(0, 4),
                      ),
                    ],
                  ),
                  child: Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(10),
                        decoration: const BoxDecoration(
                          color: Colors.white24,
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(Icons.send_rounded, color: Colors.white, size: 24),
                      ),
                      const SizedBox(width: 14),
                      const Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Telegram Bot orqali ochish',
                              style: TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 15),
                            ),
                            SizedBox(height: 2),
                            Text(
                              '@ecosHR_bot orqali 30 soniyada hisob oling',
                              style: TextStyle(color: Colors.white70, fontSize: 11.5),
                            ),
                          ],
                        ),
                      ),
                      const Icon(Icons.arrow_forward_ios_rounded, color: Colors.white, size: 14),
                    ],
                  ),
                ),
              ),

              const SizedBox(height: 20),
              Row(
                children: [
                  const Expanded(child: Divider()),
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 12),
                    child: Text('yoki ilovada ochish', style: TextStyle(fontSize: 12, color: Colors.grey.shade500)),
                  ),
                  const Expanded(child: Divider()),
                ],
              ),
              const SizedBox(height: 18),

              // Form: Kompaniya nomi
              const Text('Kompaniya nomi *', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
              const SizedBox(height: 6),
              TextField(
                controller: _compNameController,
                onChanged: _onCompanyNameChanged,
                decoration: InputDecoration(
                  prefixIcon: const Icon(Icons.business_rounded, size: 20),
                  hintText: 'Masalan: Akfa Medline yoki Orient Group',
                  filled: true,
                  fillColor: isDark ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                ),
              ),
              const SizedBox(height: 10),

              // Domen ko'rinishi (Avtomatik yasaladi)
              if (_generatedDomain.isNotEmpty)
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                  decoration: BoxDecoration(
                    color: AppConstants.primaryBlue.withOpacity(0.08),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: AppConstants.primaryBlue.withOpacity(0.3)),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.link_rounded, color: AppConstants.primaryBlue, size: 18),
                      const SizedBox(width: 8),
                      const Text('Kompaniya kodi (domen): ', style: TextStyle(fontSize: 12, color: Colors.grey)),
                      Text(
                        _generatedDomain,
                        style: const TextStyle(
                          color: AppConstants.primaryBlue,
                          fontWeight: FontWeight.w800,
                          fontSize: 13,
                        ),
                      ),
                    ],
                  ),
                ),
              const SizedBox(height: 16),

              // Admin login
              const Text('Administrator logini *', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
              const SizedBox(height: 6),
              TextField(
                controller: _usernameController,
                decoration: InputDecoration(
                  prefixIcon: const Icon(Icons.person_rounded, size: 20),
                  hintText: 'admin',
                  filled: true,
                  fillColor: isDark ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                ),
              ),
              const SizedBox(height: 16),

              // Parol
              const Text('Maxfiy parol *', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
              const SizedBox(height: 6),
              TextField(
                controller: _passController,
                obscureText: _obscurePass,
                decoration: InputDecoration(
                  prefixIcon: const Icon(Icons.lock_rounded, size: 20),
                  hintText: 'Kamida 4 ta belgi',
                  filled: true,
                  fillColor: isDark ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                  suffixIcon: IconButton(
                    icon: Icon(_obscurePass ? Icons.visibility_off_rounded : Icons.visibility_rounded, size: 20),
                    onPressed: () => setState(() => _obscurePass = !_obscurePass),
                  ),
                ),
              ),
              const SizedBox(height: 16),

              // Telefon raqam
              const Text('Telefon raqami (ixtiyoriy)', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
              const SizedBox(height: 6),
              TextField(
                controller: _phoneController,
                keyboardType: TextInputType.phone,
                decoration: InputDecoration(
                  prefixIcon: const Icon(Icons.phone_rounded, size: 20),
                  hintText: '+998 90 123-45-67',
                  filled: true,
                  fillColor: isDark ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                ),
              ),
              const SizedBox(height: 24),

              // Sinovni boshlash tugmasi
              _isLoading
                  ? const Center(child: CircularProgressIndicator())
                  : ElevatedButton(
                      onPressed: _submitTrial,
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(vertical: 14),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                        backgroundColor: AppConstants.primaryBlue,
                      ),
                      child: const Text(
                        '🚀 7 Kunlik Bepul Sinovni Boshlash',
                        style: TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 15),
                      ),
                    ),
            ],
          ),
        ),
      ),
    );
  }
}
