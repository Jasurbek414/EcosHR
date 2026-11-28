import 'package:flutter/material.dart';
import '../../config/app_constants.dart';
import '../../l10n/app_localizations.dart';

class FaceIdGuideScreen extends StatelessWidget {
  const FaceIdGuideScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return Scaffold(
      appBar: AppBar(
        title: Text(
          l10n.text('drawer_faceid_guide'),
          style: const TextStyle(fontWeight: FontWeight.w800),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 40),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Kirish qismi
            Text(
              'Hikvision MinMoe Face ID Terminalini Sozlash',
              style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
            ),
            const SizedBox(height: 6),
            Text(
              'Terminal ecosHR bulutli platformasiga to‘g‘ridan-to‘g‘ri ISUP 5.0 protokoli orqali ulanadi va real-time davomatni uzatadi.',
              style: TextStyle(fontSize: 13, color: isDark ? Colors.grey.shade400 : Colors.grey.shade600),
            ),
            const SizedBox(height: 20),

            // Kiritilishi shart bo'lgan ma'lumotlar bloki (Cheat Sheet)
            Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: isDark ? const Color(0xFF1E293B) : Colors.white,
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: AppConstants.primaryBlue.withOpacity(0.3)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const Icon(Icons.vpn_key_rounded, color: AppConstants.primaryBlue, size: 22),
                      const SizedBox(width: 8),
                      const Text(
                        'Terminalga yoziladigan parametrlar:',
                        style: TextStyle(fontWeight: FontWeight.w800, fontSize: 14),
                      ),
                    ],
                  ),
                  const Divider(height: 20),
                  _buildCopyRow(context, 'Platforma protokoli', 'ISUP 5.0 (EHome 5.0)'),
                  const SizedBox(height: 10),
                  _buildCopyRow(context, 'Server manzili (IP/URL)', 'ecoshr.uz'),
                  const SizedBox(height: 10),
                  _buildCopyRow(context, 'Server Porti (CMS)', '7660'),
                  const SizedBox(height: 10),
                  _buildCopyRow(context, 'Maxfiy kalit (ISUP Key)', 'Ecos2026'),
                  const SizedBox(height: 10),
                  _buildCopyRow(context, 'Qurilma ID (Device ID)', 'DS-K1T673DX'),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Qadamma-qadam ko'rsatmalar
            Text(
              'Bosqichma-bosqich sozlash tartibi',
              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
            ),
            const SizedBox(height: 14),

            _buildStepCard(
              stepNumber: 1,
              title: 'Terminal menyusiga kirish',
              desc: 'Face ID terminal ekranida barmoqni uzoq bosib turing yoki menyu tugmasini bosing. Administrator paroli bilan tizimga kiring.',
              icon: Icons.touch_app_rounded,
              isDark: isDark,
            ),
            const SizedBox(height: 12),

            _buildStepCard(
              stepNumber: 2,
              title: 'Aloqa (Communication) bo‘limi',
              desc: 'Menyudan "Communication" (Aloqa) -> "Platform Access" (Platformaga ulanish) menyusiga o‘ting.',
              icon: Icons.settings_ethernet_rounded,
              isDark: isDark,
            ),
            const SizedBox(height: 12),

            _buildStepCard(
              stepNumber: 3,
              title: 'Protokol va Server parametrlarini kiritish',
              desc: 'Platform Access Type: "ISUP" (yoki EHome 5.0) ni tanlang.\nServer Address (Domain Name): ecoshr.uz (https:// siz faqat sof domen yoziladi!).\nServer Port: 7660 kiriting.',
              icon: Icons.dns_rounded,
              isDark: isDark,
            ),
            const SizedBox(height: 12),

            _buildStepCard(
              stepNumber: 4,
              title: 'Maxfiy kalit (Key) va saqlash',
              desc: 'ISUP Key maydoniga "Ecos2026" parolini kiriting. "Save" (Saqlash) tugmasini bosing va terminalni qayta yuklang.',
              icon: Icons.check_circle_rounded,
              isDark: isDark,
            ),
            const SizedBox(height: 24),

            // Muhim eslatma
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppConstants.warningOrange.withOpacity(0.1),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AppConstants.warningOrange.withOpacity(0.3)),
              ),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Icon(Icons.lightbulb_outline_rounded, color: AppConstants.warningOrange, size: 24),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      'Internet tarmog‘i: Terminal kabel (Ethernet) yoki Wi-Fi orqali internetga ulangan bo‘lishi zarur. DNS server sifatida 8.8.8.8 yoki 1.1.1.1 ko‘rsatilishi tavsiya etiladi.',
                      style: TextStyle(
                        fontSize: 12,
                        color: isDark ? Colors.grey.shade300 : Colors.grey.shade800,
                        height: 1.4,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCopyRow(BuildContext context, String label, String value) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(label, style: const TextStyle(fontSize: 12, color: Colors.grey)),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
          decoration: BoxDecoration(
            color: AppConstants.primaryBlue.withOpacity(0.1),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Text(
            value,
            style: const TextStyle(
              fontWeight: FontWeight.w800,
              color: AppConstants.primaryBlue,
              fontSize: 12,
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildStepCard({
    required int stepNumber,
    required String title,
    required String desc,
    required IconData icon,
    required bool isDark,
  }) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1E293B) : Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: isDark ? Colors.white.withOpacity(0.06) : Colors.grey.withOpacity(0.12),
        ),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 36,
            height: 36,
            decoration: const BoxDecoration(
              color: AppConstants.primaryBlue,
              shape: BoxShape.circle,
            ),
            child: Center(
              child: Text(
                '$stepNumber',
                style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 16),
              ),
            ),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14),
                ),
                const SizedBox(height: 4),
                Text(
                  desc,
                  style: TextStyle(
                    fontSize: 12,
                    color: isDark ? Colors.grey.shade400 : Colors.grey.shade600,
                    height: 1.4,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
