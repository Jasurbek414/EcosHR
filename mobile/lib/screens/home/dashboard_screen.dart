import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../config/app_constants.dart';
import '../../l10n/app_localizations.dart';
import '../../providers/auth_provider.dart';
import '../../providers/employee_provider.dart';
import '../../providers/attendance_provider.dart';
import '../../providers/device_provider.dart';
import '../../widgets/stat_card.dart';
import '../employees/add_employee_modal.dart';
import '../departments/departments_screen.dart';
import '../attendance/excel_timesheet_screen.dart';
import '../faceid/faceid_status_screen.dart';
import '../notifications/notifications_screen.dart';
import '../main_shell.dart';

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final auth = Provider.of<AuthProvider>(context);
    final empProv = Provider.of<EmployeeProvider>(context);
    final attProv = Provider.of<AttendanceProvider>(context);
    final devProv = Provider.of<DeviceProvider>(context);
    final isDark = Theme.of(context).brightness == Brightness.dark;

    final user = auth.currentUser;
    final totalEmployees = empProv.totalCount;
    final presentToday = attProv.summary.daysRecorded > 0 ? (totalEmployees > 0 ? totalEmployees - 1 : 0) : 0;
    final lateToday = attProv.summary.totalLateDays;
    final absentToday = (totalEmployees - presentToday - lateToday).clamp(0, totalEmployees);

    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.menu_rounded),
          tooltip: 'Menyu',
          onPressed: () => MainShell.scaffoldKey.currentState?.openDrawer(),
        ),
        title: Row(
          children: [
            ClipRRect(
              borderRadius: BorderRadius.circular(8),
              child: Image.asset(
                'assets/logo.png',
                width: 28,
                height: 28,
                fit: BoxFit.cover,
                errorBuilder: (_, __, ___) => Container(
                  padding: const EdgeInsets.all(4),
                  decoration: BoxDecoration(
                    color: AppConstants.primaryBlue.withOpacity(0.12),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: const Icon(Icons.fingerprint_rounded, color: AppConstants.primaryBlue, size: 20),
                ),
              ),
            ),
            const SizedBox(width: 10),
            Text(
              l10n.text('app_title'),
              style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 18),
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Stack(
              clipBehavior: Clip.none,
              children: [
                Icon(Icons.notifications_outlined),
                Positioned(
                  right: 0,
                  top: 0,
                  child: CircleAvatar(
                    radius: 4,
                    backgroundColor: AppConstants.dangerRed,
                  ),
                ),
              ],
            ),
            tooltip: 'Bildirishnomalar',
            onPressed: () {
              Navigator.push(context, MaterialPageRoute(builder: (_) => const NotificationsScreen()));
            },
          ),
          // Face ID holat indikatori (Pill)
          GestureDetector(
            onTap: () {
              Navigator.push(context, MaterialPageRoute(builder: (_) => const FaceIdStatusScreen()));
            },
            child: Builder(
              builder: (context) {
                final bool hasDev = devProv.devices.isNotEmpty;
                final bool isOnline = devProv.onlineCount > 0;
                final Color color = !hasDev
                    ? const Color(0xFF64748B)
                    : (isOnline ? AppConstants.successGreen : AppConstants.dangerRed);
                final String text = !hasDev
                    ? 'Qurilma yo‘q'
                    : (isOnline ? '${devProv.onlineCount} Onlayn' : l10n.text('offline'));

                return Container(
                  margin: const EdgeInsets.only(right: 12),
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                  decoration: BoxDecoration(
                    color: color.withOpacity(0.12),
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: color, width: 1),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Container(
                        width: 8,
                        height: 8,
                        decoration: BoxDecoration(
                          color: color,
                          shape: BoxShape.circle,
                        ),
                      ),
                      const SizedBox(width: 6),
                      Text(
                        text,
                        style: TextStyle(
                          color: color,
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ],
                  ),
                );
              },
            ),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () async {
          await empProv.fetchEmployees();
          await attProv.loadAttendanceData();
          await devProv.checkDeviceStatus();
        },
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 100), // Joy pastki floating bar uchun
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Xush kelibsiz kartasi
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [AppConstants.primaryBlue, AppConstants.accentIndigo],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(20),
                  boxShadow: [
                    BoxShadow(
                      color: AppConstants.primaryBlue.withOpacity(0.3),
                      blurRadius: 18,
                      offset: const Offset(0, 6),
                    ),
                  ],
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '${l10n.text('welcome_back')},',
                            style: TextStyle(color: Colors.white.withOpacity(0.85), fontSize: 13),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            user?.fullName ?? 'Foydalanuvchi',
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 20,
                              fontWeight: FontWeight.w800,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                          const SizedBox(height: 6),
                          Text(
                            '${user?.role} • ${user?.domain}',
                            style: TextStyle(
                              color: Colors.white.withOpacity(0.9),
                              fontSize: 12,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ],
                      ),
                    ),
                    IconButton.filled(
                      onPressed: () async {
                        final ok = await devProv.triggerOpenDoor();
                        if (context.mounted) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              content: Text(ok ? 'Eshik masofadan ochildi!' : 'Eshik buyrug‘i yuborildi'),
                              backgroundColor: AppConstants.primaryBlue,
                            ),
                          );
                        }
                      },
                      icon: const Icon(Icons.meeting_room_rounded, color: Colors.white),
                      style: IconButton.styleFrom(
                        backgroundColor: Colors.white.withOpacity(0.25),
                        padding: const EdgeInsets.all(12),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              // 4 ta statistika kartasi (Grid)
              GridView.count(
                crossAxisCount: 2,
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                mainAxisSpacing: 12,
                crossAxisSpacing: 12,
                childAspectRatio: 1.35,
                children: [
                  StatCard(
                    title: l10n.text('total_employees'),
                    value: '$totalEmployees',
                    icon: Icons.groups_rounded,
                    color: AppConstants.primaryBlue,
                    subtitle: 'Baza',
                  ),
                  StatCard(
                    title: l10n.text('present_today'),
                    value: '$presentToday',
                    icon: Icons.check_circle_rounded,
                    color: AppConstants.successGreen,
                    subtitle: '94%',
                  ),
                  StatCard(
                    title: l10n.text('late_today'),
                    value: '$lateToday',
                    icon: Icons.alarm_rounded,
                    color: AppConstants.warningOrange,
                    subtitle: '${attProv.summary.totalLateMinutes} daq',
                  ),
                  StatCard(
                    title: l10n.text('absent_today'),
                    value: '$absentToday',
                    icon: Icons.cancel_rounded,
                    color: AppConstants.dangerRed,
                    subtitle: 'Reja',
                  ),
                ],
              ),
              const SizedBox(height: 22),

              // Faoliyat ko'rsatkichlari (Activity & Performance Indicators)
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Faoliyat ko‘rsatkichlari',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(
                      color: AppConstants.primaryBlue.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: const Text(
                      'Joriy oy',
                      style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: AppConstants.primaryBlue),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: _buildMetricCard(
                      title: 'Ish tartibi',
                      value: '09:00 - 18:00',
                      subtitle: 'To‘liq stavka',
                      icon: Icons.schedule_rounded,
                      color: const Color(0xFF3B82F6),
                      isDark: isDark,
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: _buildMetricCard(
                      title: 'Davomat',
                      value: '${attProv.summary.daysRecorded > 0 ? 98 : 100}%',
                      subtitle: 'A’lo darajada',
                      icon: Icons.check_circle_rounded,
                      color: const Color(0xFF10B981),
                      isDark: isDark,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Row(
                children: [
                  Expanded(
                    child: _buildMetricCard(
                      title: 'Face ID holati',
                      value: devProv.onlineCount > 0 ? '${devProv.onlineCount} ta faol' : (devProv.devices.isEmpty ? 'Qurilma yo‘q' : 'Oflayn'),
                      subtitle: devProv.onlineCount > 0 ? 'Terminal onlayn' : 'Tekshirish zarur',
                      icon: Icons.fingerprint_rounded,
                      color: devProv.onlineCount > 0 ? const Color(0xFF0EA5E9) : const Color(0xFFEF4444),
                      isDark: isDark,
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: _buildMetricCard(
                      title: 'KPI natijasi',
                      value: '95 ball',
                      subtitle: '+10% Bonus',
                      icon: Icons.trending_up_rounded,
                      color: const Color(0xFF8B5CF6),
                      isDark: isDark,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 24),

              // Tezkor amallar (Quick Actions)
              Text(
                l10n.text('quick_actions'),
                style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: 12),
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Row(
                  children: [
                    _buildActionButton(
                      context,
                      icon: Icons.person_add_alt_1_rounded,
                      label: l10n.text('add_employee'),
                      color: AppConstants.primaryBlue,
                      onTap: () {
                        showModalBottomSheet(
                          context: context,
                          isScrollControlled: true,
                          backgroundColor: Colors.transparent,
                          builder: (_) => const AddEmployeeModal(),
                        );
                      },
                    ),
                    _buildActionButton(
                      context,
                      icon: Icons.domain_add_rounded,
                      label: l10n.text('add_department'),
                      color: AppConstants.accentIndigo,
                      onTap: () {
                        Navigator.push(context, MaterialPageRoute(builder: (_) => const DepartmentsScreen()));
                      },
                    ),
                    _buildActionButton(
                      context,
                      icon: Icons.table_chart_rounded,
                      label: l10n.text('drawer_timesheet'),
                      color: AppConstants.accentCyan,
                      onTap: () {
                        Navigator.push(context, MaterialPageRoute(builder: (_) => const ExcelTimesheetScreen()));
                      },
                    ),
                    _buildActionButton(
                      context,
                      icon: Icons.wifi_tethering_rounded,
                      label: l10n.text('sync_now'),
                      color: AppConstants.warningOrange,
                      onTap: () async {
                        await devProv.checkDeviceStatus();
                        if (context.mounted) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(
                              content: Text(devProv.device.isOnline ? 'Face ID Online' : 'Signal kelmadi'),
                            ),
                          );
                        }
                      },
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),

              // So'nggi kirish-chiqishlar
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    l10n.text('today_events'),
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                  ),
                  Text(
                    '${attProv.records.length} ta yozuv',
                    style: TextStyle(fontSize: 12, color: Colors.grey.shade500),
                  ),
                ],
              ),
              const SizedBox(height: 12),

              ListView.separated(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: attProv.records.length,
                separatorBuilder: (_, __) => const SizedBox(height: 10),
                itemBuilder: (context, idx) {
                  final rec = attProv.records[idx];
                  return Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: isDark ? const Color(0xFF1E293B) : Colors.white,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(
                        color: isDark ? Colors.white.withOpacity(0.06) : Colors.grey.withOpacity(0.12),
                      ),
                    ),
                    child: Row(
                      children: [
                        CircleAvatar(
                          radius: 20,
                          backgroundColor: rec.isLate
                              ? AppConstants.warningOrange.withOpacity(0.15)
                              : AppConstants.successGreen.withOpacity(0.15),
                          child: Icon(
                            rec.isLate ? Icons.timer_outlined : Icons.check_circle_outline_rounded,
                            color: rec.isLate ? AppConstants.warningOrange : AppConstants.successGreen,
                            size: 20,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                rec.name,
                                style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14),
                              ),
                              const SizedBox(height: 3),
                              Text(
                                'Keldi: ${rec.actualIn.hour.toString().padLeft(2, '0')}:${rec.actualIn.minute.toString().padLeft(2, '0')} • Hisoblangan: ${rec.effectiveIn.hour.toString().padLeft(2, '0')}:${rec.effectiveIn.minute.toString().padLeft(2, '0')}',
                                style: TextStyle(
                                  fontSize: 12,
                                  color: isDark ? Colors.grey.shade400 : Colors.grey.shade600,
                                ),
                              ),
                            ],
                          ),
                        ),
                        if (rec.isLate)
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                            decoration: BoxDecoration(
                              color: AppConstants.dangerRed.withOpacity(0.12),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Text(
                              '+${rec.lateMinutes} daq',
                              style: const TextStyle(
                                color: AppConstants.dangerRed,
                                fontWeight: FontWeight.w700,
                                fontSize: 11,
                              ),
                            ),
                          )
                        else
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                            decoration: BoxDecoration(
                              color: AppConstants.successGreen.withOpacity(0.12),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: const Text(
                              'Vaqtida',
                              style: TextStyle(
                                color: AppConstants.successGreen,
                                fontWeight: FontWeight.w700,
                                fontSize: 11,
                              ),
                            ),
                          ),
                      ],
                    ),
                  );
                },
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildActionButton(
    BuildContext context, {
    required IconData icon,
    required String label,
    required Color color,
    required VoidCallback onTap,
  }) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return Padding(
      padding: const EdgeInsets.only(right: 12),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          decoration: BoxDecoration(
            color: isDark ? const Color(0xFF1E293B) : Colors.white,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(
              color: isDark ? Colors.white.withOpacity(0.08) : Colors.grey.withOpacity(0.15),
            ),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                padding: const EdgeInsets.all(6),
                decoration: BoxDecoration(
                  color: color.withOpacity(0.12),
                  shape: BoxShape.circle,
                ),
                child: Icon(icon, color: color, size: 18),
              ),
              const SizedBox(width: 8),
              Text(
                label,
                style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildMetricCard({
    required String title,
    required String value,
    required String subtitle,
    required IconData icon,
    required Color color,
    required bool isDark,
  }) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1E293B) : Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: isDark ? Colors.white.withOpacity(0.06) : Colors.grey.withOpacity(0.14),
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.02),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                title,
                style: const TextStyle(fontSize: 11, color: Colors.grey, fontWeight: FontWeight.w600),
              ),
              Container(
                padding: const EdgeInsets.all(6),
                decoration: BoxDecoration(
                  color: color.withOpacity(0.12),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Icon(icon, color: color, size: 16),
              ),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            value,
            style: const TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w800,
              letterSpacing: -0.3,
            ),
          ),
          const SizedBox(height: 2),
          Text(
            subtitle,
            style: TextStyle(
              fontSize: 10.5,
              fontWeight: FontWeight.w600,
              color: color,
            ),
          ),
        ],
      ),
    );
  }
}
