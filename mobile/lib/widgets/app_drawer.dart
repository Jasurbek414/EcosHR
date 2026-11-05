import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../config/app_constants.dart';
import '../providers/auth_provider.dart';
import '../screens/departments/departments_screen.dart';
import '../screens/payroll/payroll_screen.dart';
import '../screens/payroll/excel_payroll_screen.dart';
import '../screens/faceid/faceid_status_screen.dart';
import '../screens/faceid/faceid_guide_screen.dart';
import '../screens/attendance/excel_timesheet_screen.dart';
import '../screens/settings/settings_screen.dart';
import '../screens/notifications/notifications_screen.dart';
import '../screens/plan/my_plan_screen.dart';
import '../screens/auth/login_screen.dart';
import '../services/notification_service.dart';
import '../utils/url_launcher_util.dart';

class AppDrawer extends StatelessWidget {
  const AppDrawer({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final auth = Provider.of<AuthProvider>(context);
    final user = auth.currentUser;
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return Drawer(
      backgroundColor: isDark ? const Color(0xFF0F172A) : Colors.white,
      child: Column(
        children: [
          // Yilnomali ixcham Gradient Header
          Container(
            padding: const EdgeInsets.only(top: 44, bottom: 16, left: 16, right: 16),
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                colors: [Color(0xFF1E3A8A), Color(0xFF2563EB), Color(0xFF3B82F6)],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
            ),
            child: Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(2),
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    border: Border.all(color: Colors.white.withOpacity(0.5), width: 1.5),
                  ),
                  child: CircleAvatar(
                    radius: 22,
                    backgroundColor: Colors.white.withOpacity(0.2),
                    backgroundImage: (user?.avatar != null && user!.avatar!.isNotEmpty)
                        ? NetworkImage(user.avatar!)
                        : null,
                    child: (user?.avatar == null || user!.avatar!.isEmpty)
                        ? const Icon(Icons.person_rounded, color: Colors.white, size: 24)
                        : null,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        user?.fullName ?? 'Foydalanuvchi',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 15,
                          fontWeight: FontWeight.w800,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: 2),
                      Row(
                        children: [
                          Text(
                            user?.role ?? 'Xodim',
                            style: TextStyle(
                              color: Colors.white.withOpacity(0.85),
                              fontSize: 11.5,
                            ),
                          ),
                          const SizedBox(width: 6),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1.5),
                            decoration: BoxDecoration(
                              color: Colors.white.withOpacity(0.2),
                              borderRadius: BorderRadius.circular(4),
                            ),
                            child: Text(
                              user?.domain.toUpperCase() ?? 'ORIENT-TECH',
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 9.5,
                                fontWeight: FontWeight.w700,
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
          ),

          // Menyular Ro'yxati (Ixcham va tartibli oraliqlar bilan)
          Expanded(
            child: ListView(
              padding: const EdgeInsets.symmetric(vertical: 4, horizontal: 8),
              children: [
                _buildSectionHeader('ASOSIY BOSHQARUV', isDark),

                _buildCompactItem(
                  context,
                  icon: Icons.apartment_rounded,
                  title: 'Bo‘limlar',
                  subtitle: 'Tashkiliy tuzilma va tarkib',
                  color: const Color(0xFF3B82F6),
                  onTap: () {
                    Navigator.pop(context);
                    Navigator.push(context, MaterialPageRoute(builder: (_) => const DepartmentsScreen()));
                  },
                ),

                _buildCompactItem(
                  context,
                  icon: Icons.camera_front_rounded,
                  title: 'Face ID sozlamalari',
                  subtitle: 'Qurilma holati, IP va integratsiya',
                  color: const Color(0xFFF59E0B),
                  onTap: () {
                    Navigator.pop(context);
                    Navigator.push(context, MaterialPageRoute(builder: (_) => const FaceIdStatusScreen()));
                  },
                ),

                _buildCompactItem(
                  context,
                  icon: Icons.notifications_active_rounded,
                  title: 'Bildirishnomalar',
                  subtitle: 'Kechikishlar, ogohlantirishlar',
                  color: const Color(0xFFEC4899),
                  badgeCount: '3',
                  onTap: () {
                    Navigator.pop(context);
                    Navigator.push(context, MaterialPageRoute(builder: (_) => const NotificationsScreen()));
                  },
                ),

                _buildSectionHeader('MOLIYA VA HISOBOTLAR', isDark),

                _buildCompactItem(
                  context,
                  icon: Icons.account_balance_wallet_rounded,
                  title: 'Buxgalteriya va Oylik',
                  subtitle: 'Maoshlar, KPI, bonus va jarimalar',
                  color: const Color(0xFF10B981),
                  onTap: () {
                    Navigator.pop(context);
                    Navigator.push(context, MaterialPageRoute(builder: (_) => const PayrollScreen()));
                  },
                ),

                _buildCompactItem(
                  context,
                  icon: Icons.table_chart_rounded,
                  title: 'Oylik maosh (Excel tabel)',
                  subtitle: 'Vedomost va to‘lovlar jadvali',
                  color: const Color(0xFF107C41),
                  badgeText: 'XLSX',
                  onTap: () {
                    Navigator.pop(context);
                    Navigator.push(context, MaterialPageRoute(builder: (_) => const ExcelPayrollScreen()));
                  },
                ),

                _buildCompactItem(
                  context,
                  icon: Icons.workspace_premium_rounded,
                  title: 'Tarifim',
                  subtitle: 'Reja holati, limitlar va to‘lov',
                  color: const Color(0xFF8B5CF6),
                  badgeText: 'PRO',
                  onTap: () {
                    Navigator.pop(context);
                    Navigator.push(context, MaterialPageRoute(builder: (_) => const MyPlanScreen()));
                  },
                ),

                _buildCompactItem(
                  context,
                  icon: Icons.table_view_rounded,
                  title: 'Excel Davomat tabeli',
                  subtitle: 'Oylik davomat (T-13 formati)',
                  color: const Color(0xFF06B6D4),
                  onTap: () {
                    Navigator.pop(context);
                    Navigator.push(context, MaterialPageRoute(builder: (_) => const ExcelTimesheetScreen()));
                  },
                ),

                _buildSectionHeader('TIZIM VA QO‘LLANMA', isDark),

                _buildCompactItem(
                  context,
                  icon: Icons.menu_book_rounded,
                  title: 'Face ID qo‘llanmasi',
                  subtitle: 'Sozlash va ma’lumotlar yozish',
                  color: const Color(0xFF64748B),
                  onTap: () {
                    Navigator.pop(context);
                    Navigator.push(context, MaterialPageRoute(builder: (_) => const FaceIdGuideScreen()));
                  },
                ),

                _buildCompactItem(
                  context,
                  icon: Icons.settings_rounded,
                  title: 'Sozlamalar',
                  subtitle: 'Mavzu, ranglar va til tanlash',
                  color: const Color(0xFF6366F1),
                  onTap: () {
                    Navigator.pop(context);
                    Navigator.push(context, MaterialPageRoute(builder: (_) => const SettingsScreen()));
                  },
                ),

                _buildCompactItem(
                  context,
                  icon: Icons.info_outline_rounded,
                  title: 'Ilova haqida',
                  subtitle: 'Versiya v2.8.4 Enterprise va rasmiy sayt',
                  color: const Color(0xFF0D9488),
                  onTap: () {
                    Navigator.pop(context);
                    _showDrawerAboutDialog(context);
                  },
                ),
              ],
            ),
          ),

          // Versiya va Chiqish bloki (Ixcham)
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            decoration: BoxDecoration(
              border: Border(
                top: BorderSide(
                  color: isDark ? Colors.white.withOpacity(0.06) : Colors.grey.withOpacity(0.12),
                ),
              ),
            ),
            child: Column(
              children: [
                Material(
                  color: AppConstants.dangerRed.withOpacity(0.08),
                  borderRadius: BorderRadius.circular(10),
                  child: InkWell(
                    borderRadius: BorderRadius.circular(10),
                    onTap: () async {
                      Navigator.pop(context);
                      await auth.logout();
                      NotificationService().stopAutoSync();
                      if (context.mounted) {
                        Navigator.of(context, rootNavigator: true).pushAndRemoveUntil(
                          MaterialPageRoute(builder: (_) => const LoginScreen()),
                          (route) => false,
                        );
                      }
                    },
                    child: const Padding(
                      padding: EdgeInsets.symmetric(horizontal: 12, vertical: 9),
                      child: Row(
                        children: [
                          Icon(Icons.logout_rounded, color: AppConstants.dangerRed, size: 18),
                          SizedBox(width: 10),
                          Expanded(
                            child: Text(
                              'Tizimdan chiqish',
                              style: TextStyle(
                                color: AppConstants.dangerRed,
                                fontWeight: FontWeight.w700,
                                fontSize: 13,
                              ),
                            ),
                          ),
                          Icon(Icons.arrow_forward_ios_rounded, size: 12, color: AppConstants.dangerRed),
                        ],
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 6),
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    ClipRRect(
                      borderRadius: BorderRadius.circular(6),
                      child: Image.asset(
                        'assets/logo.png',
                        width: 18,
                        height: 18,
                        errorBuilder: (_, __, ___) => const Icon(Icons.fingerprint_rounded, size: 18, color: AppConstants.primaryBlue),
                      ),
                    ),
                    const SizedBox(width: 6),
                    Text(
                      'ecosHR Platform v2.8 Enterprise',
                      style: TextStyle(
                        fontSize: 10.5,
                        color: isDark ? Colors.grey.shade500 : Colors.grey.shade500,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSectionHeader(String title, bool isDark) {
    return Padding(
      padding: const EdgeInsets.only(top: 8, bottom: 2, left: 8),
      child: Text(
        title,
        style: TextStyle(
          fontSize: 9.5,
          fontWeight: FontWeight.w800,
          color: isDark ? Colors.grey.shade500 : Colors.grey.shade500,
          letterSpacing: 0.8,
        ),
      ),
    );
  }

  Widget _buildCompactItem(
    BuildContext context, {
    required IconData icon,
    required String title,
    String? subtitle,
    required Color color,
    String? badgeCount,
    String? badgeText,
    required VoidCallback onTap,
  }) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 1),
      child: Material(
        color: Colors.transparent,
        borderRadius: BorderRadius.circular(10),
        child: InkWell(
          borderRadius: BorderRadius.circular(10),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
            child: Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(6),
                  decoration: BoxDecoration(
                    color: color.withOpacity(0.12),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Icon(icon, color: color, size: 18),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        title,
                        style: TextStyle(
                          fontWeight: FontWeight.w700,
                          fontSize: 13,
                          color: isDark ? Colors.white : const Color(0xFF1E293B),
                        ),
                      ),
                      if (subtitle != null) ...[
                        const SizedBox(height: 1),
                        Text(
                          subtitle,
                          style: TextStyle(
                            fontSize: 10.5,
                            color: isDark ? Colors.grey.shade400 : Colors.grey.shade500,
                          ),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ],
                    ],
                  ),
                ),
                if (badgeCount != null)
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1.5),
                    decoration: BoxDecoration(
                      color: AppConstants.dangerRed,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      badgeCount,
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 10,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ),
                if (badgeText != null)
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1.5),
                    decoration: BoxDecoration(
                      color: color.withOpacity(0.15),
                      borderRadius: BorderRadius.circular(4),
                    ),
                    child: Text(
                      badgeText,
                      style: TextStyle(
                        color: color,
                        fontSize: 9.5,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ),
                const SizedBox(width: 4),
                Icon(
                  Icons.chevron_right_rounded,
                  size: 16,
                  color: isDark ? Colors.grey.shade600 : Colors.grey.shade400,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  void _showDrawerAboutDialog(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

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
              const Text(
                'EcosHR Platformasi',
                style: TextStyle(fontWeight: FontWeight.w800, fontSize: 20),
              ),
              const SizedBox(height: 4),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: AppConstants.primaryBlue.withOpacity(0.12),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: const Text(
                  'Versiya v2.8.4 Enterprise Release',
                  style: TextStyle(color: AppConstants.primaryBlue, fontWeight: FontWeight.w700, fontSize: 12),
                ),
              ),
              const SizedBox(height: 14),
              Text(
                'EcosHR — korxona xodimlarini boshqarish, Hikvision biometrik Face ID terminallari orqali avtomatlashtirilgan davomat va oylik hisobotlar tizimi.',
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
                    InkWell(
                      onTap: () => UrlLauncherUtil.openWebPortal(),
                      child: const Row(
                        children: [
                          Icon(Icons.language_rounded, size: 18, color: AppConstants.primaryBlue),
                          SizedBox(width: 10),
                          Text('Rasmiy sayt', style: TextStyle(fontSize: 12, color: Colors.grey)),
                          Spacer(),
                          Text('https://hr.ecos.uz', style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: AppConstants.primaryBlue)),
                          SizedBox(width: 4),
                          Icon(Icons.arrow_forward_ios_rounded, size: 11, color: AppConstants.primaryBlue),
                        ],
                      ),
                    ),
                    const Divider(height: 16),
                    InkWell(
                      onTap: () => UrlLauncherUtil.openTelegramBot(),
                      child: const Row(
                        children: [
                          Icon(Icons.send_rounded, size: 18, color: AppConstants.primaryBlue),
                          SizedBox(width: 10),
                          Text('Telegram Bot', style: TextStyle(fontSize: 12, color: Colors.grey)),
                          Spacer(),
                          Text('@ecosHR_bot', style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: AppConstants.primaryBlue)),
                          SizedBox(width: 4),
                          Icon(Icons.arrow_forward_ios_rounded, size: 11, color: AppConstants.primaryBlue),
                        ],
                      ),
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
}
