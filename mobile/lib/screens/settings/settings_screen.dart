import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../config/app_constants.dart';
import '../../providers/theme_provider.dart';
import '../faceid/faceid_status_screen.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({Key? key}) : super(key: key);

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  bool _notifyLate = true;
  bool _notifyNewEmp = true;
  bool _autoSyncFaceId = true;

  void _clearCache() {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Row(
          children: [
            Icon(Icons.cleaning_services_rounded, color: Colors.white),
            SizedBox(width: 10),
            Text('Ilova keshi tozalandi va qayta yuklandi'),
          ],
        ),
        backgroundColor: AppConstants.primaryBlue,
        behavior: SnackBarBehavior.floating,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Provider.of<ThemeProvider>(context);
    final isDark = Theme.of(context).brightness == Brightness.dark;

    final colorOptions = [
      {'color': const Color(0xFF2563EB), 'name': 'Moviy'},
      {'color': const Color(0xFF4F46E5), 'name': 'Indigo'},
      {'color': const Color(0xFF10B981), 'name': 'Zumrad'},
      {'color': const Color(0xFF8B5CF6), 'name': 'Binafsha'},
      {'color': const Color(0xFFF59E0B), 'name': 'Qahrabo'},
    ];

    final languages = [
      {'code': 'uz', 'name': 'O‘zbekcha', 'sub': 'Lotin alifbosi', 'flag': '🇺🇿'},
      {'code': 'oz', 'name': 'Ўзбекча', 'sub': 'Кирилл ёзуви', 'flag': '🇺🇿'},
      {'code': 'ru', 'name': 'Русский', 'sub': 'Русский язык', 'flag': '🇷🇺'},
      {'code': 'en', 'name': 'English', 'sub': 'Global language', 'flag': '🇬🇧'},
    ];

    return Scaffold(
      appBar: AppBar(
        title: const Text(
          'Sozlamalar',
          style: TextStyle(fontWeight: FontWeight.w800),
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 40),
        children: [
          // 1. TASHQI KO'RINISH VA MAVZU KARTASI
          _buildCardSection(
            title: 'Tashqi ko‘rinish va Mavzu',
            icon: Icons.palette_rounded,
            iconColor: const Color(0xFF3B82F6),
            isDark: isDark,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Tungi / Kunduzgi rejim (Segmented Switch Cards)
                Row(
                  children: [
                    Expanded(
                      child: InkWell(
                        onTap: () => theme.toggleTheme(false),
                        borderRadius: BorderRadius.circular(14),
                        child: Container(
                          padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 10),
                          decoration: BoxDecoration(
                            color: !theme.isDarkMode
                                ? AppConstants.primaryBlue.withOpacity(0.12)
                                : (isDark ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC)),
                            borderRadius: BorderRadius.circular(14),
                            border: Border.all(
                              color: !theme.isDarkMode
                                  ? AppConstants.primaryBlue
                                  : (isDark ? Colors.white12 : Colors.grey.shade300),
                              width: !theme.isDarkMode ? 1.8 : 1,
                            ),
                          ),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(
                                Icons.wb_sunny_rounded,
                                size: 18,
                                color: !theme.isDarkMode ? AppConstants.primaryBlue : Colors.grey,
                              ),
                              const SizedBox(width: 8),
                              Text(
                                'Kunduzgi',
                                style: TextStyle(
                                  fontWeight: !theme.isDarkMode ? FontWeight.w800 : FontWeight.w600,
                                  fontSize: 13,
                                  color: !theme.isDarkMode ? AppConstants.primaryBlue : Colors.grey,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: InkWell(
                        onTap: () => theme.toggleTheme(true),
                        borderRadius: BorderRadius.circular(14),
                        child: Container(
                          padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 10),
                          decoration: BoxDecoration(
                            color: theme.isDarkMode
                                ? AppConstants.primaryBlue.withOpacity(0.15)
                                : (isDark ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC)),
                            borderRadius: BorderRadius.circular(14),
                            border: Border.all(
                              color: theme.isDarkMode
                                  ? AppConstants.primaryBlue
                                  : (isDark ? Colors.white12 : Colors.grey.shade300),
                              width: theme.isDarkMode ? 1.8 : 1,
                            ),
                          ),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(
                                Icons.nightlight_round,
                                size: 18,
                                color: theme.isDarkMode ? AppConstants.primaryBlue : Colors.grey,
                              ),
                              const SizedBox(width: 8),
                              Text(
                                'Tungi qora',
                                style: TextStyle(
                                  fontWeight: theme.isDarkMode ? FontWeight.w800 : FontWeight.w600,
                                  fontSize: 13,
                                  color: theme.isDarkMode ? AppConstants.primaryBlue : Colors.grey,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                const Text(
                  'Asosiy aksent rangi:',
                  style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700),
                ),
                const SizedBox(height: 10),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: colorOptions.map((opt) {
                    final color = opt['color'] as Color;
                    final isSelected = theme.accentColor.value == color.value;

                    return GestureDetector(
                      onTap: () => theme.setAccentColor(color),
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 200),
                        width: 44,
                        height: 44,
                        decoration: BoxDecoration(
                          color: color,
                          shape: BoxShape.circle,
                          border: Border.all(
                            color: isSelected ? Colors.white : Colors.transparent,
                            width: 3,
                          ),
                          boxShadow: isSelected
                              ? [
                                  BoxShadow(
                                    color: color.withOpacity(0.5),
                                    blurRadius: 10,
                                    spreadRadius: 2,
                                  ),
                                ]
                              : [],
                        ),
                        child: isSelected
                            ? const Icon(Icons.check_rounded, color: Colors.white, size: 22)
                            : null,
                      ),
                    );
                  }).toList(),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),

          // 2. TILLAR VA LOKALIZATSIYA KARTASI
          _buildCardSection(
            title: 'Til sozlamalari',
            icon: Icons.language_rounded,
            iconColor: const Color(0xFF8B5CF6),
            isDark: isDark,
            child: GridView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                childAspectRatio: 2.3,
                crossAxisSpacing: 10,
                mainAxisSpacing: 10,
              ),
              itemCount: languages.length,
              itemBuilder: (ctx, idx) {
                final lang = languages[idx];
                final code = lang['code']!;
                final isSelected = theme.localeCode == code;

                return InkWell(
                  onTap: () => theme.setLocale(code),
                  borderRadius: BorderRadius.circular(12),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                    decoration: BoxDecoration(
                      color: isSelected
                          ? AppConstants.primaryBlue.withOpacity(0.12)
                          : (isDark ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC)),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: isSelected
                            ? AppConstants.primaryBlue
                            : (isDark ? Colors.white12 : Colors.grey.shade300),
                        width: isSelected ? 1.8 : 1,
                      ),
                    ),
                    child: Row(
                      children: [
                        Text(lang['flag']!, style: const TextStyle(fontSize: 22)),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Text(
                                lang['name']!,
                                style: TextStyle(
                                  fontWeight: isSelected ? FontWeight.w800 : FontWeight.w600,
                                  fontSize: 12.5,
                                  color: isSelected ? AppConstants.primaryBlue : null,
                                ),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                              Text(
                                lang['sub']!,
                                style: TextStyle(fontSize: 9.5, color: Colors.grey.shade500),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ],
                          ),
                        ),
                        if (isSelected)
                          const Icon(Icons.check_circle_rounded, color: AppConstants.primaryBlue, size: 16),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
          const SizedBox(height: 14),

          // 3. FACE ID VA QURILMA SOZLAMALARI
          _buildCardSection(
            title: 'Face ID & Terminal',
            icon: Icons.fingerprint_rounded,
            iconColor: const Color(0xFF10B981),
            isDark: isDark,
            child: Column(
              children: [
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  dense: true,
                  title: const Text('Avtomatik sinxronizatsiya', style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13.5)),
                  subtitle: const Text('Har 30 soniyada Face ID yozuvlarini yangilash', style: TextStyle(fontSize: 11, color: Colors.grey)),
                  value: _autoSyncFaceId,
                  activeColor: const Color(0xFF10B981),
                  onChanged: (v) => setState(() => _autoSyncFaceId = v),
                ),
                const SizedBox(height: 8),
                SizedBox(
                  width: double.infinity,
                  child: OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(
                      foregroundColor: const Color(0xFF10B981),
                      side: const BorderSide(color: Color(0xFF10B981), width: 1.2),
                      padding: const EdgeInsets.symmetric(vertical: 10),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    ),
                    icon: const Icon(Icons.camera_front_rounded, size: 18),
                    label: const Text('Face ID sozlamalari va qo‘llanmasi', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5)),
                    onPressed: () {
                      Navigator.push(context, MaterialPageRoute(builder: (_) => const FaceIdStatusScreen()));
                    },
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),

          // 4. BILDIRISHNOMALAR VA OGOHLANTIRISHLAR
          _buildCardSection(
            title: 'Bildirishnomalar',
            icon: Icons.notifications_active_rounded,
            iconColor: const Color(0xFFEC4899),
            isDark: isDark,
            child: Column(
              children: [
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  dense: true,
                  title: const Text('Kechikishlar haqida xabar', style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13.5)),
                  subtitle: const Text('Xodim ish vaqtidan kech qolganda bildirishnoma berish', style: TextStyle(fontSize: 11, color: Colors.grey)),
                  value: _notifyLate,
                  activeColor: AppConstants.primaryBlue,
                  onChanged: (v) => setState(() => _notifyLate = v),
                ),
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  dense: true,
                  title: const Text('Yangi xodim qo‘shilganda', style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13.5)),
                  subtitle: const Text('Kompaniyaga yangi xodim biriktirilganda xabardor qilish', style: TextStyle(fontSize: 11, color: Colors.grey)),
                  value: _notifyNewEmp,
                  activeColor: AppConstants.primaryBlue,
                  onChanged: (v) => setState(() => _notifyNewEmp = v),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),

          // 5. ILOVA XOTIRASI VA KESH
          _buildCardSection(
            title: 'Ilova xotirasi va kesh',
            icon: Icons.cleaning_services_rounded,
            iconColor: const Color(0xFF06B6D4),
            isDark: isDark,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Vaqtinchalik yuklangan fayllar va oflayn ma‘lumotlar keshini tozalash:',
                  style: TextStyle(fontSize: 11.5, color: isDark ? Colors.grey.shade400 : Colors.grey.shade600),
                ),
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(
                      foregroundColor: isDark ? Colors.white : AppConstants.primaryBlue,
                      padding: const EdgeInsets.symmetric(vertical: 12),
                      side: BorderSide(color: isDark ? Colors.white24 : AppConstants.primaryBlue.withOpacity(0.5)),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                    icon: const Icon(Icons.refresh_rounded, size: 18),
                    label: const Text('Keshni tozalash va yangilash', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                    onPressed: _clearCache,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildCardSection({
    required String title,
    required IconData icon,
    required Color iconColor,
    required bool isDark,
    required Widget child,
  }) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1E293B) : Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(
          color: isDark ? Colors.white.withOpacity(0.06) : Colors.grey.withOpacity(0.14),
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.02),
            blurRadius: 10,
            offset: const Offset(0, 3),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(6),
                decoration: BoxDecoration(
                  color: iconColor.withOpacity(0.12),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Icon(icon, color: iconColor, size: 16),
              ),
              const SizedBox(width: 10),
              Text(
                title,
                style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14),
              ),
            ],
          ),
          const SizedBox(height: 14),
          child,
        ],
      ),
    );
  }
}
