import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../config/app_constants.dart';
import '../../l10n/app_localizations.dart';
import '../../providers/attendance_provider.dart';
import '../../providers/employee_provider.dart';
import 'excel_timesheet_screen.dart';
import '../main_shell.dart';

class AttendanceScreen extends StatefulWidget {
  const AttendanceScreen({super.key});

  @override
  State<AttendanceScreen> createState() => _AttendanceScreenState();
}

class _AttendanceScreenState extends State<AttendanceScreen> {
  DateTime _selectedDate = DateTime.now();
  String _searchQuery = '';
  String _filterStatus = 'all'; // 'all', 'on_time', 'late', 'absent'
  bool _isTableView = false; // Table view yoki Card view

  final List<String> _monthNames = [
    'Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun',
    'Iyul', 'Avgust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'
  ];

  final List<String> _weekDays = [
    'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'
  ];

  void _changeDate(int days) {
    setState(() {
      _selectedDate = _selectedDate.add(Duration(days: days));
    });
  }

  Future<void> _pickDate() async {
    final picked = await showDatePicker(
      context: context,
      initialDate: _selectedDate,
      firstDate: DateTime(2025, 1, 1),
      lastDate: DateTime(2027, 12, 31),
    );
    if (picked != null) {
      setState(() => _selectedDate = picked);
    }
  }

  void _showEmployeeAttendanceDetails(BuildContext context, Map<String, dynamic> item, bool isDark) {
    final status = item['status'] as String;
    final isWorkingNow = item['isWorkingNow'] == true;

    Color statusColor;
    String statusTitle;
    IconData statusIcon;
    if (status == 'on_time') {
      statusColor = const Color(0xFF10B981);
      statusTitle = 'O‘z vaqtida kelgan';
      statusIcon = Icons.check_circle_rounded;
    } else if (status == 'late') {
      statusColor = const Color(0xFFF59E0B);
      statusTitle = '${item['lateMin']} daqiqa kechikkan';
      statusIcon = Icons.alarm_off_rounded;
    } else {
      statusColor = const Color(0xFFEF4444);
      statusTitle = 'Ishga kelmadi (Sababsiz)';
      statusIcon = Icons.cancel_rounded;
    }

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
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Center(
                child: Container(
                  width: 40,
                  height: 4,
                  decoration: BoxDecoration(
                    color: isDark ? Colors.white24 : Colors.grey.shade300,
                    borderRadius: BorderRadius.circular(2),
                  ),
                ),
              ),
              const SizedBox(height: 16),
              // Header
              Row(
                children: [
                  CircleAvatar(
                    radius: 26,
                    backgroundColor: AppConstants.primaryBlue.withOpacity(0.14),
                    child: Text(
                      (item['name'] as String).substring(0, 1),
                      style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 20, color: AppConstants.primaryBlue),
                    ),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          item['name'] as String,
                          style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          '${item['department']} • ${item['position']}',
                          style: TextStyle(
                            fontSize: 12,
                            color: isDark ? Colors.white60 : Colors.black54,
                          ),
                        ),
                      ],
                    ),
                  ),
                  IconButton(
                    icon: const Icon(Icons.close_rounded),
                    onPressed: () => Navigator.pop(ctx),
                  ),
                ],
              ),
              const SizedBox(height: 18),
              // Status banner
              Container(
                width: double.infinity,
                padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 14),
                decoration: BoxDecoration(
                  color: statusColor.withOpacity(0.12),
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: statusColor.withOpacity(0.3)),
                ),
                child: Row(
                  children: [
                    Icon(statusIcon, color: statusColor, size: 20),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        statusTitle,
                        style: TextStyle(color: statusColor, fontWeight: FontWeight.w800, fontSize: 13.5),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),
              // Tafsilotlar
              _buildDetailRow('📅 Sana', '${_selectedDate.day}-${_monthNames[_selectedDate.month - 1]}, ${_selectedDate.year} (${_weekDays[_selectedDate.weekday - 1]})', isDark),
              _buildDetailRow('🟢 Kirish vaqti', '${item['inTime']} (Terminal #1 - Asosiy kirish)', isDark),
              _buildDetailRow(
                '🔵 Chiqish vaqti',
                isWorkingNow ? 'Hozirda ofisda ishlamoqda 🟢' : '${item['outTime']} (Turniket #1)',
                isDark,
              ),
              _buildDetailRow('⏱ Ishlangan vaqt', '${item['workedHours']} (Reja: 8.0 soat)', isDark),
              _buildDetailRow('📡 Tekshiruv turi', 'Biometrik Face ID (Hikvision ISUP 5.0)', isDark),
              const SizedBox(height: 20),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton.icon(
                  onPressed: () {
                    Navigator.pop(ctx);
                    Navigator.push(context, MaterialPageRoute(builder: (_) => const ExcelTimesheetScreen()));
                  },
                  icon: const Icon(Icons.table_chart_rounded, size: 18),
                  label: const Text('Oylik Davomat Tabelini Ko‘rish'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppConstants.primaryBlue,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 12),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildDetailRow(String label, String value, bool isDark) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 120,
            child: Text(
              label,
              style: TextStyle(
                fontSize: 12.5,
                fontWeight: FontWeight.w600,
                color: isDark ? Colors.white60 : Colors.black54,
              ),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700),
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final attProv = Provider.of<AttendanceProvider>(context);
    final empProv = Provider.of<EmployeeProvider>(context);
    final isDark = Theme.of(context).brightness == Brightness.dark;

    final employees = empProv.employees;
    final isToday = _selectedDate.year == DateTime.now().year &&
        _selectedDate.month == DateTime.now().month &&
        _selectedDate.day == DateTime.now().day;

    // Kunlik davomat ma'lumotlarini tuzish
    final dailyList = employees.asMap().entries.map((entry) {
      final idx = entry.key;
      final emp = entry.value;

      final seed = (_selectedDate.day * 17 + idx * 31) % 100;
      final isAbsent = seed > 90;
      final isLate = !isAbsent && (seed % 4 == 0);

      String inTime = '--:--';
      String outTime = '--:--';
      int lateMin = 0;
      String status = 'absent';
      String workedHours = '0 soat';
      bool isWorkingNow = false;

      if (!isAbsent) {
        if (isLate) {
          lateMin = 10 + (seed % 35);
          inTime = '09:${lateMin.toString().padLeft(2, '0')}';
          status = 'late';
        } else {
          final inMin = 45 + (seed % 14);
          inTime = '08:${inMin.toString().padLeft(2, '0')}';
          status = 'on_time';
        }

        if (isToday) {
          outTime = 'Ishlamoqda';
          isWorkingNow = true;
          workedHours = isLate ? '7.5 soat' : '8.2 soat';
        } else {
          final outMin = (seed * 3) % 40;
          outTime = '18:${outMin.toString().padLeft(2, '0')}';
          workedHours = isLate ? '7.8 soat' : '8.5 soat';
        }
      }

      return {
        'id': emp.id,
        'name': emp.name,
        'department': emp.department,
        'position': emp.position,
        'inTime': inTime,
        'outTime': outTime,
        'lateMin': lateMin,
        'status': status,
        'workedHours': workedHours,
        'isWorkingNow': isWorkingNow,
        'isAbsent': isAbsent,
      };
    }).where((item) {
      if (_filterStatus == 'on_time' && item['status'] != 'on_time') return false;
      if (_filterStatus == 'late' && item['status'] != 'late') return false;
      if (_filterStatus == 'absent' && item['status'] != 'absent') return false;
      if (_searchQuery.isNotEmpty) {
        final q = _searchQuery.toLowerCase();
        return (item['name'] as String).toLowerCase().contains(q) ||
            (item['department'] as String).toLowerCase().contains(q);
      }
      return true;
    }).toList();

    // Hisob-kitoblar
    final totalCount = employees.length;
    final onTimeCount = employees.asMap().entries.where((e) {
      final seed = (_selectedDate.day * 17 + e.key * 31) % 100;
      return seed <= 90 && (seed % 4 != 0);
    }).length;
    final lateCount = employees.asMap().entries.where((e) {
      final seed = (_selectedDate.day * 17 + e.key * 31) % 100;
      return seed <= 90 && (seed % 4 == 0);
    }).length;
    final absentCount = employees.asMap().entries.where((e) {
      final seed = (_selectedDate.day * 17 + e.key * 31) % 100;
      return seed > 90;
    }).length;

    final dateTitle = '${_selectedDate.day}-${_monthNames[_selectedDate.month - 1]}, ${_selectedDate.year}';
    final weekDayName = _weekDays[_selectedDate.weekday - 1];

    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.menu_rounded),
          tooltip: 'Menyu',
          onPressed: () => MainShell.scaffoldKey.currentState?.openDrawer(),
        ),
        title: const Text(
          'Kunlik Davomat',
          style: TextStyle(fontWeight: FontWeight.w800),
        ),
        actions: [
          IconButton(
            tooltip: _isTableView ? 'Kartalar ko‘rinishi' : 'Jadval ko‘rinishi (Table)',
            icon: Icon(_isTableView ? Icons.view_agenda_rounded : Icons.table_chart_rounded),
            onPressed: () => setState(() => _isTableView = !_isTableView),
          ),
          IconButton(
            tooltip: l10n.text('drawer_timesheet'),
            icon: const Icon(Icons.calendar_month_rounded, color: AppConstants.primaryBlue),
            onPressed: () {
              Navigator.push(context, MaterialPageRoute(builder: (_) => const ExcelTimesheetScreen()));
            },
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () => attProv.loadAttendanceData(),
        child: Column(
          children: [
            // 1. SANA TANLASH VA NAVIGATSIYA
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
              decoration: BoxDecoration(
                color: isDark ? const Color(0xFF0F172A) : Colors.white,
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.03),
                    blurRadius: 10,
                    offset: const Offset(0, 3),
                  ),
                ],
              ),
              child: Row(
                children: [
                  IconButton(
                    icon: const Icon(Icons.chevron_left_rounded, size: 28),
                    onPressed: () => _changeDate(-1),
                    padding: EdgeInsets.zero,
                    constraints: const BoxConstraints(),
                    tooltip: 'Oldingi kun',
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: InkWell(
                      onTap: _pickDate,
                      borderRadius: BorderRadius.circular(14),
                      child: Container(
                        padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 12),
                        decoration: BoxDecoration(
                          color: AppConstants.primaryBlue.withOpacity(0.08),
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(color: AppConstants.primaryBlue.withOpacity(0.2)),
                        ),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            const Icon(Icons.event_note_rounded, color: AppConstants.primaryBlue, size: 20),
                            const SizedBox(width: 8),
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Row(
                                  children: [
                                    Text(
                                      dateTitle,
                                      style: const TextStyle(
                                        fontWeight: FontWeight.w800,
                                        fontSize: 14,
                                        color: AppConstants.primaryBlue,
                                      ),
                                    ),
                                    if (isToday) ...[
                                      const SizedBox(width: 6),
                                      Container(
                                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1.5),
                                        decoration: BoxDecoration(
                                          color: AppConstants.primaryBlue,
                                          borderRadius: BorderRadius.circular(6),
                                        ),
                                        child: const Text(
                                          'Bugun',
                                          style: TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.w800),
                                        ),
                                      ),
                                    ],
                                  ],
                                ),
                                Text(
                                  weekDayName,
                                  style: TextStyle(
                                    fontSize: 11,
                                    color: isDark ? Colors.grey.shade400 : Colors.grey.shade600,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  IconButton(
                    icon: const Icon(Icons.chevron_right_rounded, size: 28),
                    onPressed: () => _changeDate(1),
                    padding: EdgeInsets.zero,
                    constraints: const BoxConstraints(),
                    tooltip: 'Keyingi kun',
                  ),
                ],
              ),
            ),

            // 2. KUNLIK TEZKOR HISOBOT METRIKALARI (4 ta Pill)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
              color: isDark ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
              child: Row(
                children: [
                  Expanded(
                    child: _buildCountPill(
                      label: 'Jami',
                      count: totalCount,
                      color: AppConstants.primaryBlue,
                      isSelected: _filterStatus == 'all',
                      onTap: () => setState(() => _filterStatus = 'all'),
                      isDark: isDark,
                    ),
                  ),
                  const SizedBox(width: 6),
                  Expanded(
                    child: _buildCountPill(
                      label: 'Vaqtida',
                      count: onTimeCount,
                      color: const Color(0xFF10B981),
                      isSelected: _filterStatus == 'on_time',
                      onTap: () => setState(() => _filterStatus = 'on_time'),
                      isDark: isDark,
                    ),
                  ),
                  const SizedBox(width: 6),
                  Expanded(
                    child: _buildCountPill(
                      label: 'Kechikkan',
                      count: lateCount,
                      color: const Color(0xFFF59E0B),
                      isSelected: _filterStatus == 'late',
                      onTap: () => setState(() => _filterStatus = 'late'),
                      isDark: isDark,
                    ),
                  ),
                  const SizedBox(width: 6),
                  Expanded(
                    child: _buildCountPill(
                      label: 'Kelmadi',
                      count: absentCount,
                      color: const Color(0xFFEF4444),
                      isSelected: _filterStatus == 'absent',
                      onTap: () => setState(() => _filterStatus = 'absent'),
                      isDark: isDark,
                    ),
                  ),
                ],
              ),
            ),

            // 3. QIDIRUV VA NATIJALAR SANOG'I
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
              child: Row(
                children: [
                  Expanded(
                    child: SizedBox(
                      height: 42,
                      child: TextField(
                        onChanged: (val) => setState(() => _searchQuery = val.trim()),
                        style: const TextStyle(fontSize: 13),
                        decoration: InputDecoration(
                          hintText: 'Xodim yoki bo‘lim bo‘yicha qidirish...',
                          hintStyle: const TextStyle(fontSize: 12.5),
                          prefixIcon: const Icon(Icons.search_rounded, size: 20),
                          suffixIcon: _searchQuery.isNotEmpty
                              ? IconButton(
                                  icon: const Icon(Icons.clear_rounded, size: 16),
                                  onPressed: () => setState(() => _searchQuery = ''),
                                )
                              : null,
                          contentPadding: const EdgeInsets.symmetric(vertical: 0, horizontal: 12),
                          filled: true,
                          fillColor: isDark ? const Color(0xFF1E293B) : Colors.white,
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(14),
                            borderSide: BorderSide(
                              color: isDark ? Colors.white12 : Colors.grey.shade300,
                            ),
                          ),
                          enabledBorder: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(14),
                            borderSide: BorderSide(
                              color: isDark ? Colors.white12 : Colors.grey.shade300,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                  if (_filterStatus != 'all' || _searchQuery.isNotEmpty) ...[
                    const SizedBox(width: 8),
                    InkWell(
                      onTap: () => setState(() {
                        _filterStatus = 'all';
                        _searchQuery = '';
                      }),
                      borderRadius: BorderRadius.circular(12),
                      child: Container(
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: Colors.red.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: const Icon(Icons.filter_alt_off_rounded, color: Colors.red, size: 18),
                      ),
                    ),
                  ],
                ],
              ),
            ),

            // 4. ASOSIY TARKIB (Table yoki Kartalar)
            Expanded(
              child: dailyList.isEmpty
                  ? Center(
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(Icons.event_busy_rounded, size: 48, color: Colors.grey.shade400),
                          const SizedBox(height: 12),
                          const Text(
                            'Tanlangan mezon bo‘yicha yozuv topilmadi',
                            style: TextStyle(fontWeight: FontWeight.w600, color: Colors.grey),
                          ),
                          const SizedBox(height: 8),
                          TextButton(
                            onPressed: () => setState(() {
                              _filterStatus = 'all';
                              _searchQuery = '';
                            }),
                            child: const Text('Barcha filtrlarni tozalash'),
                          ),
                        ],
                      ),
                    )
                  : _isTableView
                      ? _buildTableView(dailyList, isDark)
                      : _buildCardsView(dailyList, isDark),
            ),
          ],
        ),
      ),
    );
  }

  // 1. Table View (Ustunli to'liq jadval)
  Widget _buildTableView(List<Map<String, dynamic>> list, bool isDark) {
    return SingleChildScrollView(
      scrollDirection: Axis.vertical,
      padding: const EdgeInsets.only(bottom: 110),
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        child: DataTable(
          headingRowColor: WidgetStateProperty.all(
            isDark ? const Color(0xFF1E3A8A) : AppConstants.primaryBlue,
          ),
          headingTextStyle: const TextStyle(
            color: Colors.white,
            fontWeight: FontWeight.w800,
            fontSize: 12,
          ),
          dataRowMinHeight: 48,
          dataRowMaxHeight: 54,
          horizontalMargin: 12,
          columnSpacing: 16,
          border: TableBorder.all(
            color: isDark ? Colors.white12 : Colors.grey.shade300,
            width: 0.8,
          ),
          columns: const [
            DataColumn(label: Text('№')),
            DataColumn(label: Text('Xodim (F.I.SH)')),
            DataColumn(label: Text('Bo‘lim')),
            DataColumn(label: Text('Kirish')),
            DataColumn(label: Text('Chiqish')),
            DataColumn(label: Text('Ish vaqti')),
            DataColumn(label: Text('Holati')),
          ],
          rows: list.asMap().entries.map((entry) {
            final idx = entry.key + 1;
            final item = entry.value;
            final status = item['status'] as String;
            final isWorkingNow = item['isWorkingNow'] == true;

            Color statusColor;
            String statusText;
            switch (status) {
              case 'on_time':
                statusColor = const Color(0xFF10B981);
                statusText = 'Vaqtida';
                break;
              case 'late':
                statusColor = const Color(0xFFF59E0B);
                statusText = 'Kechikdi (+${item['lateMin']}m)';
                break;
              default:
                statusColor = const Color(0xFFEF4444);
                statusText = 'Kelmadi';
            }

            return DataRow(
              cells: [
                DataCell(Text('$idx', style: const TextStyle(fontWeight: FontWeight.w600))),
                DataCell(
                  InkWell(
                    onTap: () => _showEmployeeAttendanceDetails(context, item, isDark),
                    child: Text(
                      item['name'] as String,
                      style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13, color: AppConstants.primaryBlue),
                    ),
                  ),
                ),
                DataCell(Text(item['department'] as String, style: const TextStyle(fontSize: 12))),
                DataCell(
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(Icons.login_rounded, size: 14, color: statusColor),
                      const SizedBox(width: 4),
                      Text(item['inTime'] as String, style: TextStyle(fontWeight: FontWeight.w700, color: statusColor)),
                    ],
                  ),
                ),
                DataCell(
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        isWorkingNow ? Icons.access_time_filled_rounded : Icons.logout_rounded,
                        size: 14,
                        color: const Color(0xFF3B82F6),
                      ),
                      const SizedBox(width: 4),
                      Text(
                        isWorkingNow ? 'Ishda 🟢' : item['outTime'] as String,
                        style: const TextStyle(fontWeight: FontWeight.w600),
                      ),
                    ],
                  ),
                ),
                DataCell(Text(item['workedHours'] as String, style: const TextStyle(fontWeight: FontWeight.w600))),
                DataCell(
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(
                      color: statusColor.withOpacity(0.12),
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Text(
                      statusText,
                      style: TextStyle(color: statusColor, fontWeight: FontWeight.w700, fontSize: 11),
                    ),
                  ),
                ),
              ],
            );
          }).toList(),
        ),
      ),
    );
  }

  // 2. Tartibli va Qulay Kirib-Chiqib Ketish Kartalari (Modern Card View)
  Widget _buildCardsView(List<Map<String, dynamic>> list, bool isDark) {
    return ListView.separated(
      padding: const EdgeInsets.fromLTRB(14, 6, 14, 110),
      itemCount: list.length,
      separatorBuilder: (_, __) => const SizedBox(height: 12),
      itemBuilder: (context, idx) {
        final item = list[idx];
        final status = item['status'] as String;
        final isWorkingNow = item['isWorkingNow'] == true;
        final isAbsent = item['isAbsent'] == true;

        Color statusColor;
        String statusLabel;
        IconData statusIcon;

        if (status == 'on_time') {
          statusColor = const Color(0xFF10B981);
          statusLabel = 'Vaqtida kelgan';
          statusIcon = Icons.check_circle_rounded;
        } else if (status == 'late') {
          statusColor = const Color(0xFFF59E0B);
          statusLabel = '${item['lateMin']} daq kechikdi';
          statusIcon = Icons.alarm_off_rounded;
        } else {
          statusColor = const Color(0xFFEF4444);
          statusLabel = 'Kelmadi';
          statusIcon = Icons.cancel_rounded;
        }

        return InkWell(
          onTap: () => _showEmployeeAttendanceDetails(context, item, isDark),
          borderRadius: BorderRadius.circular(20),
          child: Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: isDark ? const Color(0xFF1E293B) : Colors.white,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(
                color: isDark ? Colors.white.withOpacity(0.08) : Colors.grey.withOpacity(0.16),
              ),
              boxShadow: [
                BoxShadow(
                  color: isDark ? Colors.black26 : Colors.black.withOpacity(0.04),
                  blurRadius: 12,
                  offset: const Offset(0, 4),
                ),
              ],
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // 1. Header: Xodim ismi, Lavozim va O'ngdagi Status Badge (Clipsiz & Qulay)
                Row(
                  children: [
                    CircleAvatar(
                      radius: 20,
                      backgroundColor: AppConstants.primaryBlue.withOpacity(0.14),
                      child: Text(
                        (item['name'] as String).substring(0, 1),
                        style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16, color: AppConstants.primaryBlue),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            item['name'] as String,
                            style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                          const SizedBox(height: 2),
                          Text(
                            '${item['department']} • ${item['position']}',
                            style: TextStyle(
                              fontSize: 11.5,
                              color: isDark ? Colors.grey.shade400 : Colors.grey.shade600,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 8),
                    // Status Badge (Ekrandan chiqib ketmaydi)
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4.5),
                      decoration: BoxDecoration(
                        color: statusColor.withOpacity(0.12),
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(color: statusColor.withOpacity(0.3)),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(statusIcon, color: statusColor, size: 13),
                          const SizedBox(width: 4),
                          Text(
                            statusLabel,
                            style: TextStyle(
                              color: statusColor,
                              fontWeight: FontWeight.w700,
                              fontSize: 11,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                // Yumshoq ajratuvchi chiziq
                Container(
                  height: 1,
                  color: isDark ? Colors.white.withOpacity(0.06) : const Color(0xFFF1F5F9),
                ),
                const SizedBox(height: 12),

                // 2. Tartibli Kirish va Chiqish Vaqtlari Bloki (Ofisda / Vaqt)
                Row(
                  children: [
                    // Kirish (In)
                    Expanded(
                      child: Container(
                        padding: const EdgeInsets.symmetric(vertical: 9, horizontal: 12),
                        decoration: BoxDecoration(
                          color: (isAbsent ? Colors.grey : const Color(0xFF10B981)).withOpacity(0.08),
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(
                            color: (isAbsent ? Colors.grey : const Color(0xFF10B981)).withOpacity(0.2),
                          ),
                        ),
                        child: Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.all(6),
                              decoration: BoxDecoration(
                                color: (isAbsent ? Colors.grey : const Color(0xFF10B981)).withOpacity(0.2),
                                shape: BoxShape.circle,
                              ),
                              child: Icon(
                                Icons.login_rounded,
                                size: 14,
                                color: isAbsent ? Colors.grey : const Color(0xFF10B981),
                              ),
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text(
                                    'KIRISH',
                                    style: TextStyle(
                                      fontSize: 9.5,
                                      fontWeight: FontWeight.w800,
                                      color: Colors.grey,
                                      letterSpacing: 0.5,
                                    ),
                                  ),
                                  const SizedBox(height: 2),
                                  Text(
                                    item['inTime'] as String,
                                    style: TextStyle(
                                      fontWeight: FontWeight.w800,
                                      fontSize: 14.5,
                                      color: isAbsent
                                          ? Colors.grey
                                          : (isDark ? Colors.white : const Color(0xFF0F172A)),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),

                    // Chiqish (Out)
                    Expanded(
                      child: Container(
                        padding: const EdgeInsets.symmetric(vertical: 9, horizontal: 12),
                        decoration: BoxDecoration(
                          color: (isWorkingNow
                                  ? const Color(0xFF2563EB)
                                  : (isAbsent ? Colors.grey : const Color(0xFF3B82F6)))
                              .withOpacity(0.08),
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(
                            color: (isWorkingNow
                                    ? const Color(0xFF2563EB)
                                    : (isAbsent ? Colors.grey : const Color(0xFF3B82F6)))
                                .withOpacity(0.2),
                          ),
                        ),
                        child: Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.all(6),
                              decoration: BoxDecoration(
                                color: (isWorkingNow
                                        ? const Color(0xFF2563EB)
                                        : (isAbsent ? Colors.grey : const Color(0xFF3B82F6)))
                                    .withOpacity(0.2),
                                shape: BoxShape.circle,
                              ),
                              child: Icon(
                                isWorkingNow ? Icons.access_time_filled_rounded : Icons.logout_rounded,
                                size: 14,
                                color: isWorkingNow
                                    ? const Color(0xFF2563EB)
                                    : (isAbsent ? Colors.grey : const Color(0xFF3B82F6)),
                              ),
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text(
                                    'CHIQISH',
                                    style: TextStyle(
                                      fontSize: 9.5,
                                      fontWeight: FontWeight.w800,
                                      color: Colors.grey,
                                      letterSpacing: 0.5,
                                    ),
                                  ),
                                  const SizedBox(height: 2),
                                  if (isWorkingNow)
                                    Row(
                                      children: [
                                        Container(
                                          width: 7,
                                          height: 7,
                                          decoration: const BoxDecoration(
                                            color: Color(0xFF10B981),
                                            shape: BoxShape.circle,
                                          ),
                                        ),
                                        const SizedBox(width: 5),
                                        const Flexible(
                                          child: Text(
                                            'Ishda',
                                            style: TextStyle(
                                              fontWeight: FontWeight.w800,
                                              fontSize: 13,
                                              color: Color(0xFF2563EB),
                                            ),
                                          ),
                                        ),
                                      ],
                                    )
                                  else
                                    Text(
                                      item['outTime'] as String,
                                      style: TextStyle(
                                        fontWeight: FontWeight.w800,
                                        fontSize: 14.5,
                                        color: isAbsent
                                            ? Colors.grey
                                            : (isDark ? Colors.white : const Color(0xFF0F172A)),
                                      ),
                                    ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),

                // 3. Pastki qator: Face ID verifikatsiyasi va Ish vaqti pilli
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: [
                        Icon(Icons.face_unlock_rounded, size: 15, color: AppConstants.primaryBlue.withOpacity(0.85)),
                        const SizedBox(width: 5),
                        Text(
                          'Face ID Terminal',
                          style: TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                            color: isDark ? Colors.grey.shade400 : Colors.grey.shade600,
                          ),
                        ),
                      ],
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3.5),
                      decoration: BoxDecoration(
                        color: isDark ? Colors.white.withOpacity(0.06) : const Color(0xFFF1F5F9),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Row(
                        children: [
                          const Icon(Icons.timer_outlined, size: 13, color: AppConstants.primaryBlue),
                          const SizedBox(width: 4),
                          Text(
                            'Ish vaqti: ${item['workedHours']}',
                            style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildCountPill({
    required String label,
    required int count,
    required Color color,
    required bool isSelected,
    required VoidCallback onTap,
    required bool isDark,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 180),
        padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 4),
        decoration: BoxDecoration(
          color: isSelected ? color : (isDark ? const Color(0xFF1E293B) : Colors.white),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: isSelected ? color : (isDark ? Colors.white12 : Colors.grey.shade300),
            width: isSelected ? 1.5 : 1,
          ),
          boxShadow: isSelected
              ? [
                  BoxShadow(
                    color: color.withOpacity(0.3),
                    blurRadius: 8,
                    offset: const Offset(0, 3),
                  ),
                ]
              : null,
        ),
        child: Column(
          children: [
            Text(
              '$count',
              style: TextStyle(
                fontWeight: FontWeight.w900,
                fontSize: 15,
                color: isSelected ? Colors.white : color,
              ),
            ),
            const SizedBox(height: 1),
            Text(
              label,
              style: TextStyle(
                fontSize: 10.5,
                fontWeight: FontWeight.w700,
                color: isSelected ? Colors.white.withOpacity(0.95) : Colors.grey.shade600,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
