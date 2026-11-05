import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../config/app_constants.dart';
import '../../providers/auth_provider.dart';
import '../../providers/theme_provider.dart';
import '../../services/api_service.dart';
import '../../services/notification_service.dart';
import '../../utils/url_launcher_util.dart';
import '../settings/settings_screen.dart';
import '../plan/my_plan_screen.dart';
import '../faceid/faceid_status_screen.dart';
import '../notifications/notifications_screen.dart';
import '../auth/login_screen.dart';
import '../main_shell.dart';
import 'edit_profile_screen.dart';
import 'company_info_screen.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  Map<String, dynamic>? _appInfo;
  Map<String, dynamic>? _companyInfo;

  @override
  void initState() {
    super.initState();
    _loadExtraData();
  }

  Future<void> _loadExtraData() async {
    try {
      final appInfoFuture = ApiService.getSystemAppInfo();
      final compInfoFuture = ApiService.getCompanyInfo();
      final results = await Future.wait([appInfoFuture, compInfoFuture]);

      if (mounted) {
        setState(() {
          _appInfo = results[0];
          final compRes = results[1];
          if (compRes != null && compRes['success'] == true && compRes['company'] != null) {
            _companyInfo = compRes['company'] as Map<String, dynamic>;
          }
        });
      }
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    final auth = Provider.of<AuthProvider>(context);
    final theme = Provider.of<ThemeProvider>(context);
    final user = auth.currentUser;
    final isDark = Theme.of(context).brightness == Brightness.dark;

    final companyName = _companyInfo?['name'] ?? '${user?.domain.toUpperCase() ?? "ORIENT-TECH"} MCHJ';
    final companyInn = _companyInfo?['inn'] ?? '308761245';
    final companyPhone = _companyInfo?['phone'] ?? '+998 90 123-45-67';
    final companyAddress = _companyInfo?['address'] ?? 'Toshkent sh., Yunusobod t.';
    final workHours = '${_companyInfo?['work_start'] ?? "09:00"} - ${_companyInfo?['work_end'] ?? "18:00"}';

    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.menu_rounded),
          tooltip: 'Menyu',
          onPressed: () => MainShell.scaffoldKey.currentState?.openDrawer(),
        ),
        title: const Text(
          'Profil',
          style: TextStyle(fontWeight: FontWeight.w800),
        ),
        actions: [
          IconButton(
            tooltip: 'Bildirishnomalar',
            icon: const Icon(Icons.notifications_outlined),
            onPressed: () {
              Navigator.push(context, MaterialPageRoute(builder: (_) => const NotificationsScreen()));
            },
          ),
          IconButton(
            tooltip: 'Sozlamalar',
            icon: const Icon(Icons.settings_outlined),
            onPressed: () {
              Navigator.push(context, MaterialPageRoute(builder: (_) => const SettingsScreen()));
            },
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _loadExtraData,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 95),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // 1. ASOSIY IDENTIFIKATSIYA KARTASI (Executive Card)
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: isDark ? const Color(0xFF1E293B) : Colors.white,
                  borderRadius: BorderRadius.circular(22),
                  border: Border.all(
                    color: isDark ? Colors.white.withOpacity(0.06) : Colors.grey.withOpacity(0.14),
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withOpacity(0.04),
                      blurRadius: 18,
                      offset: const Offset(0, 6),
                    ),
                  ],
                ),
                child: Column(
                  children: [
                    Row(
                      children: [
                        // Gradient ringli avatar va Online badge
                        GestureDetector(
                          onTap: () {
                            Navigator.push(context, MaterialPageRoute(builder: (_) => const EditProfileScreen()))
                                .then((_) => _loadExtraData());
                          },
                          child: Stack(
                            alignment: Alignment.bottomRight,
                            children: [
                              Container(
                                padding: const EdgeInsets.all(3),
                                decoration: const BoxDecoration(
                                  shape: BoxShape.circle,
                                  gradient: LinearGradient(
                                    colors: [Color(0xFF2563EB), Color(0xFF38BDF8)],
                                  ),
                                ),
                                child: CircleAvatar(
                                  radius: 34,
                                  backgroundColor: isDark ? const Color(0xFF0F172A) : Colors.white,
                                  child: CircleAvatar(
                                    radius: 31,
                                    backgroundColor: AppConstants.primaryBlue.withOpacity(0.12),
                                    backgroundImage: (user?.avatar != null && user!.avatar!.isNotEmpty)
                                        ? NetworkImage(user.avatar!)
                                        : null,
                                    child: (user?.avatar == null || user!.avatar!.isEmpty)
                                        ? const Icon(Icons.person_rounded, size: 36, color: AppConstants.primaryBlue)
                                        : null,
                                  ),
                                ),
                              ),
                              Positioned(
                                right: 2,
                                bottom: 2,
                                child: Container(
                                  padding: const EdgeInsets.all(3),
                                  decoration: BoxDecoration(
                                    color: AppConstants.primaryBlue,
                                    shape: BoxShape.circle,
                                    border: Border.all(
                                      color: isDark ? const Color(0xFF1E293B) : Colors.white,
                                      width: 2,
                                    ),
                                  ),
                                  child: const Icon(Icons.edit_rounded, color: Colors.white, size: 10),
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(width: 14),
                        // Ism, Familiya va Tashkilot
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                user?.fullName ?? 'Foydalanuvchi',
                                style: const TextStyle(
                                  fontSize: 17,
                                  fontWeight: FontWeight.w800,
                                  letterSpacing: -0.2,
                                ),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                              const SizedBox(height: 3),
                              Text(
                                user?.role ?? 'Boshqaruvchi / Admin',
                                style: TextStyle(
                                  fontSize: 12.5,
                                  fontWeight: FontWeight.w500,
                                  color: isDark ? Colors.grey.shade400 : Colors.grey.shade600,
                                ),
                              ),
                              const SizedBox(height: 6),
                              Wrap(
                                spacing: 6,
                                runSpacing: 4,
                                children: [
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: AppConstants.primaryBlue.withOpacity(0.12),
                                      borderRadius: BorderRadius.circular(6),
                                    ),
                                    child: Row(
                                      mainAxisSize: MainAxisSize.min,
                                      children: [
                                        const Icon(Icons.business_rounded, size: 12, color: AppConstants.primaryBlue),
                                        const SizedBox(width: 4),
                                        Text(
                                          user?.role ?? 'Xodim',
                                          style: const TextStyle(
                                            color: AppConstants.primaryBlue,
                                            fontWeight: FontWeight.w700,
                                            fontSize: 10,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: const Color(0xFF10B981).withOpacity(0.12),
                                      borderRadius: BorderRadius.circular(6),
                                    ),
                                    child: const Text(
                                      'ADMIN',
                                      style: TextStyle(
                                        color: Color(0xFF10B981),
                                        fontWeight: FontWeight.w800,
                                        fontSize: 10,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    // Tezkor amallar (Pill action tugmalari)
                    Row(
                      children: [
                        Expanded(
                          child: _buildActionPill(
                            icon: Icons.edit_outlined,
                            label: 'Tahrirlash',
                            color: AppConstants.primaryBlue,
                            isDark: isDark,
                            onTap: () {
                              Navigator.push(context, MaterialPageRoute(builder: (_) => const EditProfileScreen()))
                                  .then((_) => _loadExtraData());
                            },
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: _buildActionPill(
                            icon: Icons.camera_front_rounded,
                            label: 'Face ID',
                            color: const Color(0xFF10B981),
                            isDark: isDark,
                            onTap: () {
                              Navigator.push(context, MaterialPageRoute(builder: (_) => const FaceIdStatusScreen()));
                            },
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: _buildActionPill(
                            icon: Icons.workspace_premium_rounded,
                            label: 'Tarifim',
                            color: const Color(0xFF8B5CF6),
                            isDark: isDark,
                            onTap: () {
                              Navigator.push(context, MaterialPageRoute(builder: (_) => const MyPlanScreen()));
                            },
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 14),

              // 2. KOMPANIYA MA'LUMOTLARI (Yangi bo'lim)
              _buildSectionHeader('Kompaniya ma’lumotlari'),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: isDark ? const Color(0xFF1E293B) : Colors.white,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(
                    color: isDark ? Colors.white.withOpacity(0.06) : Colors.grey.withOpacity(0.14),
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withOpacity(0.03),
                      blurRadius: 10,
                      offset: const Offset(0, 3),
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Row(
                            children: [
                              Container(
                                padding: const EdgeInsets.all(8),
                                decoration: BoxDecoration(
                                  color: AppConstants.primaryBlue.withOpacity(0.12),
                                  borderRadius: BorderRadius.circular(10),
                                ),
                                child: const Icon(Icons.business_center_rounded, color: AppConstants.primaryBlue, size: 20),
                              ),
                              const SizedBox(width: 10),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      companyName,
                                      style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14),
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                    const Text(
                                      'Kompaniya profili & rekvizitlar',
                                      style: TextStyle(fontSize: 11, color: Colors.grey),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(width: 8),
                        ElevatedButton.icon(
                          onPressed: () {
                            Navigator.push(context, MaterialPageRoute(builder: (_) => const CompanyInfoScreen()))
                                .then((_) => _loadExtraData());
                          },
                          icon: const Icon(Icons.edit_note_rounded, size: 16),
                          label: const Text('To‘ldirish', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700)),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppConstants.primaryBlue.withOpacity(0.12),
                            foregroundColor: AppConstants.primaryBlue,
                            elevation: 0,
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Divider(height: 1, color: isDark ? Colors.white10 : Colors.grey.shade200),
                    const SizedBox(height: 12),
                    _buildCompanyDetailRow(Icons.badge_outlined, 'STIR / INN', companyInn, isDark),
                    const SizedBox(height: 8),
                    _buildCompanyDetailRow(Icons.schedule_rounded, 'Ish tartibi', workHours, isDark),
                    const SizedBox(height: 8),
                    _buildCompanyDetailRow(Icons.phone_rounded, 'Aloqa', companyPhone, isDark),
                    const SizedBox(height: 8),
                    _buildCompanyDetailRow(Icons.location_on_outlined, 'Manzil', companyAddress, isDark),
                  ],
                ),
              ),
              const SizedBox(height: 14),

              // 3. SHAXSIY MA'LUMOTLAR BO'LIMI
              _buildSectionHeader('Shaxsiy ma’lumotlar'),
              Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: isDark ? const Color(0xFF1E293B) : Colors.white,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(
                    color: isDark ? Colors.white.withOpacity(0.06) : Colors.grey.withOpacity(0.14),
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withOpacity(0.03),
                      blurRadius: 10,
                      offset: const Offset(0, 3),
                    ),
                  ],
                ),
                child: Column(
                  children: [
                    _buildInfoCardItem(
                      icon: Icons.account_circle_rounded,
                      title: 'Foydalanuvchi nomi (Login)',
                      value: user?.username ?? 'admin',
                      color: const Color(0xFF3B82F6),
                      isDark: isDark,
                    ),
                    const SizedBox(height: 8),
                    _buildInfoCardItem(
                      icon: Icons.phone_rounded,
                      title: 'Telefon raqam',
                      value: user?.phone ?? '+998 90 123-45-67',
                      color: const Color(0xFF10B981),
                      isDark: isDark,
                    ),
                    const SizedBox(height: 8),
                    _buildInfoCardItem(
                      icon: Icons.mail_rounded,
                      title: 'Rasmiy email pochta',
                      value: user?.email ?? 'info@orient-tech.uz',
                      color: const Color(0xFF8B5CF6),
                      isDark: isDark,
                    ),
                    const SizedBox(height: 8),
                    _buildInfoCardItem(
                      icon: Icons.shield_rounded,
                      title: 'Huquq va Ruxsatlar',
                      value: 'Bosh Administrator (Cheksiz kirish)',
                      color: const Color(0xFFF59E0B),
                      isDark: isDark,
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 14),

              // 4. KORPORATIV OBUNA VA TARIF KARTASI
              _buildSectionHeader('Korporativ Tarif'),
              InkWell(
                onTap: () {
                  Navigator.push(context, MaterialPageRoute(builder: (_) => const MyPlanScreen()));
                },
                borderRadius: BorderRadius.circular(20),
                child: Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(
                      colors: [Color(0xFF1E3A8A), Color(0xFF2563EB), Color(0xFF4F46E5)],
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                    ),
                    borderRadius: BorderRadius.circular(20),
                    boxShadow: [
                      BoxShadow(
                        color: AppConstants.primaryBlue.withOpacity(0.3),
                        blurRadius: 14,
                        offset: const Offset(0, 5),
                      ),
                    ],
                  ),
                  child: Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: Colors.white.withOpacity(0.2),
                          borderRadius: BorderRadius.circular(14),
                        ),
                        child: const Icon(Icons.workspace_premium_rounded, color: Colors.amber, size: 28),
                      ),
                      const SizedBox(width: 14),
                      const Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Text(
                                  'PRO Korporativ Tarif',
                                  style: TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 15),
                                ),
                                SizedBox(width: 6),
                                Icon(Icons.verified_rounded, color: Colors.amber, size: 16),
                              ],
                            ),
                            SizedBox(height: 3),
                            Text(
                              '50 ta xodim limiti • 31-Dekabr, 2026 gacha faol',
                              style: TextStyle(color: Colors.white70, fontSize: 11.5),
                            ),
                          ],
                        ),
                      ),
                      const Icon(Icons.arrow_forward_ios_rounded, color: Colors.white, size: 16),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 14),

              // 5. ILOVA VA TIZIM SOZLAMALARI BO'LIMI
              _buildSectionHeader('Ilova sozlamalari'),
              Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: isDark ? const Color(0xFF1E293B) : Colors.white,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(
                    color: isDark ? Colors.white.withOpacity(0.06) : Colors.grey.withOpacity(0.14),
                  ),
                ),
                child: Column(
                  children: [
                    // Tungi rejim card
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      decoration: BoxDecoration(
                        color: isDark ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(
                          color: isDark ? Colors.white12 : Colors.grey.shade200,
                        ),
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Row(
                            children: [
                              Container(
                                padding: const EdgeInsets.all(6),
                                decoration: BoxDecoration(
                                  color: Colors.amber.withOpacity(0.12),
                                  borderRadius: BorderRadius.circular(8),
                                ),
                                child: Icon(
                                  theme.isDarkMode ? Icons.dark_mode_rounded : Icons.light_mode_rounded,
                                  color: Colors.amber.shade700,
                                  size: 18,
                                ),
                              ),
                              const SizedBox(width: 10),
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text('Tungi qora rejim', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                                  Text(
                                    theme.isDarkMode ? 'Qorong‘i mavzu yoqilgan' : 'Yorug‘ mavzu yoqilgan',
                                    style: const TextStyle(fontSize: 11, color: Colors.grey),
                                  ),
                                ],
                              ),
                            ],
                          ),
                          Switch(
                            value: theme.isDarkMode,
                            activeColor: AppConstants.primaryBlue,
                            onChanged: (val) => theme.toggleTheme(val),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 8),

                    // Til sozlamalari card
                    InkWell(
                      onTap: () {
                        Navigator.push(context, MaterialPageRoute(builder: (_) => const SettingsScreen()));
                      },
                      borderRadius: BorderRadius.circular(14),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                        decoration: BoxDecoration(
                          color: isDark ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(
                            color: isDark ? Colors.white12 : Colors.grey.shade200,
                          ),
                        ),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Row(
                              children: [
                                Container(
                                  padding: const EdgeInsets.all(6),
                                  decoration: BoxDecoration(
                                    color: const Color(0xFF8B5CF6).withOpacity(0.12),
                                    borderRadius: BorderRadius.circular(8),
                                  ),
                                  child: const Icon(Icons.translate_rounded, color: Color(0xFF8B5CF6), size: 18),
                                ),
                                const SizedBox(width: 10),
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    const Text('Tilni almashtirish', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                                    Text(
                                      'Joriy til: ${theme.currentLocale.languageCode.toUpperCase()}',
                                      style: const TextStyle(fontSize: 11, color: Colors.grey),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                            const Icon(Icons.arrow_forward_ios_rounded, size: 14, color: Colors.grey),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 8),

                    // Yordam va Qo'llab-quvvatlash card (Yangi)
                    InkWell(
                      onTap: () => _showHelpSupportDialog(context),
                      borderRadius: BorderRadius.circular(14),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                        decoration: BoxDecoration(
                          color: isDark ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(
                            color: isDark ? Colors.white12 : Colors.grey.shade200,
                          ),
                        ),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Row(
                              children: [
                                Container(
                                  padding: const EdgeInsets.all(6),
                                  decoration: BoxDecoration(
                                    color: const Color(0xFF10B981).withOpacity(0.12),
                                    borderRadius: BorderRadius.circular(8),
                                  ),
                                  child: const Icon(Icons.help_outline_rounded, color: Color(0xFF10B981), size: 18),
                                ),
                                const SizedBox(width: 10),
                                const Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text('Yordam va Qo‘llab-quvvatlash', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                                    Text(
                                      'FAQ va 24/7 aloqa markazi',
                                      style: TextStyle(fontSize: 11, color: Colors.grey),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                            const Icon(Icons.arrow_forward_ios_rounded, size: 14, color: Colors.grey),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 8),

                    // Ilova haqida card
                    InkWell(
                      onTap: () => _showAboutAppDialog(context),
                      borderRadius: BorderRadius.circular(14),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                        decoration: BoxDecoration(
                          color: isDark ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(
                            color: isDark ? Colors.white12 : Colors.grey.shade200,
                          ),
                        ),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Row(
                              children: [
                                Container(
                                  padding: const EdgeInsets.all(6),
                                  decoration: BoxDecoration(
                                    color: const Color(0xFF0D9488).withOpacity(0.12),
                                    borderRadius: BorderRadius.circular(8),
                                  ),
                                  child: const Icon(Icons.info_outline_rounded, color: Color(0xFF0D9488), size: 18),
                                ),
                                const SizedBox(width: 10),
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    const Text('Ilova haqida', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                                    Text(
                                      _appInfo?['about']?['version'] ?? 'Versiya v2.8.5, litsenziya',
                                      style: const TextStyle(fontSize: 11, color: Colors.grey),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                            const Icon(Icons.arrow_forward_ios_rounded, size: 14, color: Colors.grey),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // 6. CHIQISH KARTASI (Logout Card)
              InkWell(
                onTap: () async {
                  await auth.logout();
                  NotificationService().stopAutoSync();
                  if (context.mounted) {
                    Navigator.of(context, rootNavigator: true).pushAndRemoveUntil(
                      MaterialPageRoute(builder: (_) => const LoginScreen()),
                      (route) => false,
                    );
                  }
                },
                borderRadius: BorderRadius.circular(16),
                child: Container(
                  width: double.infinity,
                  padding: const EdgeInsets.symmetric(vertical: 14),
                  decoration: BoxDecoration(
                    color: AppConstants.dangerRed.withOpacity(0.08),
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: AppConstants.dangerRed.withOpacity(0.3), width: 1.2),
                  ),
                  child: const Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.logout_rounded, color: AppConstants.dangerRed, size: 20),
                      SizedBox(width: 8),
                      Text(
                        'Tizimdan xavfsiz chiqish',
                        style: TextStyle(
                          color: AppConstants.dangerRed,
                          fontWeight: FontWeight.w800,
                          fontSize: 14.5,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildSectionHeader(String title) {
    return Padding(
      padding: const EdgeInsets.only(left: 4, bottom: 8),
      child: Text(
        title,
        style: const TextStyle(
          fontSize: 13,
          fontWeight: FontWeight.w800,
          letterSpacing: -0.2,
        ),
      ),
    );
  }

  Widget _buildCompanyDetailRow(IconData icon, String label, String value, bool isDark) {
    return Row(
      children: [
        Icon(icon, size: 16, color: Colors.grey.shade500),
        const SizedBox(width: 8),
        Text(
          '$label: ',
          style: TextStyle(fontSize: 12, color: Colors.grey.shade600, fontWeight: FontWeight.w500),
        ),
        Expanded(
          child: Text(
            value,
            style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
        ),
      ],
    );
  }

  Widget _buildActionPill({
    required IconData icon,
    required String label,
    required Color color,
    required bool isDark,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 8),
        decoration: BoxDecoration(
          color: color.withOpacity(0.08),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: color.withOpacity(0.2)),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, size: 15, color: color),
            const SizedBox(width: 6),
            Text(
              label,
              style: TextStyle(
                color: color,
                fontWeight: FontWeight.w700,
                fontSize: 12,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildInfoCardItem({
    required IconData icon,
    required String title,
    required String value,
    required Color color,
    required bool isDark,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(
          color: isDark ? Colors.white12 : Colors.grey.shade200,
        ),
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: color.withOpacity(0.12),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(icon, size: 18, color: color),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(fontSize: 10.5, color: Colors.grey, fontWeight: FontWeight.w600),
                ),
                const SizedBox(height: 2),
                Text(
                  value,
                  style: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // ─────────────────────────────────────────
  // ILOVA HAQIDA MODALI (SUPERADMIN MA'LUMOTLARI ASOSIDA)
  // ─────────────────────────────────────────
  void _showAboutAppDialog(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final about = _appInfo?['about'] as Map<String, dynamic>?;

    final appTitle = about?['title'] ?? 'EcosHR Platformasi';
    final appVersion = about?['version'] ?? 'Versiya v2.8.5 Enterprise';
    final appDesc = about?['description'] ??
        'EcosHR — korxona xodimlarini boshqarish, Hikvision biometrik Face ID terminallari orqali real-vaqt davomati, oylik tabel va vedomostlar tizimi.';
    final appWebsite = about?['website'] ?? 'https://hr.ecos.uz';
    final appTelegram = about?['telegram'] ?? '@ecosHR_bot';
    final appPhone = about?['phone'] ?? '+998 90 123-45-67';

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: isDark ? const Color(0xFF0F172A) : Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) {
        return Padding(
          padding: const EdgeInsets.fromLTRB(20, 16, 20, 32),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: Colors.grey.withOpacity(0.3),
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
              const SizedBox(height: 18),
              ClipRRect(
                borderRadius: BorderRadius.circular(18),
                child: Image.asset(
                  'assets/logo.png',
                  width: 60,
                  height: 60,
                  fit: BoxFit.cover,
                ),
              ),
              const SizedBox(height: 12),
              Text(
                appTitle,
                style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 20),
              ),
              const SizedBox(height: 4),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: AppConstants.primaryBlue.withOpacity(0.12),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  appVersion,
                  style: const TextStyle(color: AppConstants.primaryBlue, fontWeight: FontWeight.w700, fontSize: 12),
                ),
              ),
              const SizedBox(height: 14),
              Text(
                appDesc,
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 12.5,
                  height: 1.4,
                  color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF475569),
                ),
              ),
              const SizedBox(height: 18),
              Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: isDark ? Colors.white.withOpacity(0.04) : const Color(0xFFF8FAFC),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: isDark ? Colors.white10 : Colors.grey.shade200),
                ),
                child: Column(
                  children: [
                    _buildAboutRow(
                      Icons.language_rounded,
                      'Rasmiy sayt',
                      appWebsite,
                      () => UrlLauncherUtil.openUrl(appWebsite),
                    ),
                    const Divider(height: 16),
                    _buildAboutRow(
                      Icons.send_rounded,
                      'Telegram Bot',
                      appTelegram,
                      () => UrlLauncherUtil.openUrl('https://t.me/${appTelegram.replaceAll("@", "")}'),
                    ),
                    const Divider(height: 16),
                    _buildAboutRow(
                      Icons.phone_rounded,
                      'Aloqa markazi',
                      appPhone,
                      () => UrlLauncherUtil.openUrl('tel:${appPhone.replaceAll(RegExp(r"[^0-9+]"), "")}'),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 18),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: () => Navigator.pop(ctx),
                  style: ElevatedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 12),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  ),
                  child: const Text('Tushunarli', style: TextStyle(fontWeight: FontWeight.w700)),
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  // ─────────────────────────────────────────
  // YORDAM VA QO'LLAB-QUVVATLASH MODALI
  // ─────────────────────────────────────────
  void _showHelpSupportDialog(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final help = _appInfo?['help'] as Map<String, dynamic>?;

    final supportTitle = help?['support_title'] ?? 'Mijozlarni qo‘llab-quvvatlash xizmati';
    final supportPhone = help?['support_phone'] ?? '+998 71 200-00-00';
    final supportTg = help?['support_telegram'] ?? 'https://t.me/ecoshr_support';
    final workHours = help?['work_hours'] ?? 'Dushanba - Shanba, 09:00 - 18:00';
    final faqs = (help?['faqs'] as List<dynamic>?) ?? [
      {
        'q': 'Face ID terminalini qanday ulash mumkin?',
        'a': 'Terminal sozlamalariga kirib, ISUP 5.0 bo‘limida server IP manzilini (hr.ecos.uz) va berilgan terminal ID hamda kalitni kiriting.'
      },
      {
        'q': 'Davomat vaqtida hisoblanmay qolsa nima qilish kerak?',
        'a': 'Terminal tarmoqqa ulanganini tekshiring va Mobil ilovadagi "Check Terminal" tugmasini bosing.'
      },
      {
        'q': 'Yangi xodim qanday qo‘shiladi?',
        'a': 'Bosh ekrandagi "+ Xodim qo‘shish" tugmasini bosib, xodim ma’lumotlarini to‘ldiring va yuz fotosuratini biriktiring.'
      }
    ];

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: isDark ? const Color(0xFF0F172A) : Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) {
        return DraggableScrollableSheet(
          initialChildSize: 0.75,
          minChildSize: 0.5,
          maxChildSize: 0.95,
          expand: false,
          builder: (_, scrollController) {
            return Padding(
              padding: const EdgeInsets.fromLTRB(20, 16, 20, 24),
              child: ListView(
                controller: scrollController,
                children: [
                  Center(
                    child: Container(
                      width: 40,
                      height: 4,
                      decoration: BoxDecoration(
                        color: Colors.grey.withOpacity(0.3),
                        borderRadius: BorderRadius.circular(2),
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: const Color(0xFF10B981).withOpacity(0.12),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: const Icon(Icons.support_agent_rounded, color: Color(0xFF10B981), size: 24),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              supportTitle,
                              style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16),
                            ),
                            Text(
                              'Ish vaqti: $workHours',
                              style: const TextStyle(fontSize: 11.5, color: Colors.grey),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 18),

                  // Tezkor aloqa tugmalari
                  Row(
                    children: [
                      Expanded(
                        child: ElevatedButton.icon(
                          onPressed: () => UrlLauncherUtil.openUrl('tel:${supportPhone.replaceAll(RegExp(r"[^0-9+]"), "")}'),
                          icon: const Icon(Icons.phone_rounded, size: 18),
                          label: const Text('Qo‘ng‘iroq', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: const Color(0xFF10B981),
                            foregroundColor: Colors.white,
                            padding: const EdgeInsets.symmetric(vertical: 12),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                          ),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: ElevatedButton.icon(
                          onPressed: () => UrlLauncherUtil.openUrl(supportTg),
                          icon: const Icon(Icons.send_rounded, size: 18),
                          label: const Text('Telegram', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: const Color(0xFF0284C7),
                            foregroundColor: Colors.white,
                            padding: const EdgeInsets.symmetric(vertical: 12),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 24),

                  // Ko'p so'raladigan savollar (FAQ)
                  const Text(
                    'Ko‘p so‘raladigan savollar (FAQ)',
                    style: TextStyle(fontWeight: FontWeight.w800, fontSize: 14),
                  ),
                  const SizedBox(height: 10),

                  ...faqs.map((f) {
                    final item = f as Map<String, dynamic>;
                    final q = item['q']?.toString() ?? '';
                    final a = item['a']?.toString() ?? '';
                    return Container(
                      margin: const EdgeInsets.only(bottom: 8),
                      decoration: BoxDecoration(
                        color: isDark ? const Color(0xFF1E293B) : const Color(0xFFF8FAFC),
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(color: isDark ? Colors.white10 : Colors.grey.shade200),
                      ),
                      child: ExpansionTile(
                        shape: const Border(),
                        leading: const Icon(Icons.help_outline_rounded, size: 18, color: AppConstants.primaryBlue),
                        title: Text(
                          q,
                          style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5),
                        ),
                        children: [
                          Padding(
                            padding: const EdgeInsets.fromLTRB(16, 0, 16, 14),
                            child: Text(
                              a,
                              style: TextStyle(
                                fontSize: 12,
                                height: 1.4,
                                color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF475569),
                              ),
                            ),
                          ),
                        ],
                      ),
                    );
                  }),
                ],
              ),
            );
          },
        );
      },
    );
  }

  Widget _buildAboutRow(IconData icon, String label, String value, VoidCallback onTap) {
    return InkWell(
      onTap: onTap,
      child: Row(
        children: [
          Icon(icon, size: 18, color: AppConstants.primaryBlue),
          const SizedBox(width: 10),
          Text(label, style: const TextStyle(fontSize: 12, color: Colors.grey)),
          const Spacer(),
          Text(
            value,
            style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: AppConstants.primaryBlue),
          ),
          const SizedBox(width: 4),
          const Icon(Icons.arrow_forward_ios_rounded, size: 11, color: AppConstants.primaryBlue),
        ],
      ),
    );
  }
}
