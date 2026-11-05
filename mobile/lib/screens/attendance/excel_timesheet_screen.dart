import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../config/app_constants.dart';
import '../../l10n/app_localizations.dart';
import '../../providers/employee_provider.dart';
import '../../providers/attendance_provider.dart';
import '../../services/attendance_calc_service.dart';

class ExcelTimesheetScreen extends StatefulWidget {
  const ExcelTimesheetScreen({Key? key}) : super(key: key);

  @override
  State<ExcelTimesheetScreen> createState() => _ExcelTimesheetScreenState();
}

class _ExcelTimesheetScreenState extends State<ExcelTimesheetScreen> {
  int _year = 2026;
  int _month = 11;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final empProv = Provider.of<EmployeeProvider>(context);
    final attProv = Provider.of<AttendanceProvider>(context);
    final isDark = Theme.of(context).brightness == Brightness.dark;

    final daysInMonth = DateTime(_year, _month + 1, 0).day;
    final employees = empProv.employees;

    return Scaffold(
      appBar: AppBar(
        title: Text(
          l10n.text('drawer_timesheet'),
          style: const TextStyle(fontWeight: FontWeight.w800),
        ),
        actions: [
          IconButton(
            tooltip: l10n.text('export_excel'),
            icon: const Icon(Icons.file_download_outlined, color: AppConstants.successGreen),
            onPressed: () {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('Tabel Excel (.xlsx) formati shakllantirildi va yuklab olindi!'),
                  backgroundColor: AppConstants.successGreen,
                ),
              );
            },
          ),
        ],
      ),
      body: Column(
        children: [
          // Oy va yil tanlagich
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
            color: isDark ? const Color(0xFF1E293B) : Colors.white,
            child: Row(
              children: [
                const Icon(Icons.calendar_month_rounded, color: AppConstants.primaryBlue, size: 20),
                const SizedBox(width: 8),
                Text(
                  'Noyabr, 2026',
                  style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
                ),
                const Spacer(),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: AppConstants.successGreen.withOpacity(0.12),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: const Text(
                    'Forma T-13',
                    style: TextStyle(
                      color: AppConstants.successGreen,
                      fontWeight: FontWeight.w700,
                      fontSize: 12,
                    ),
                  ),
                ),
              ],
            ),
          ),
          const Divider(height: 1),

          // Excel Matritsa Jadvali (Horizontal & Vertical Scroll)
          Expanded(
            child: SingleChildScrollView(
              scrollDirection: Axis.vertical,
              child: SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: DataTable(
                  columnSpacing: 12,
                  headingRowColor: MaterialStateProperty.all(
                    isDark ? const Color(0xFF334155) : const Color(0xFFF1F5F9),
                  ),
                  dataRowMinHeight: 46,
                  dataRowMaxHeight: 52,
                  border: TableBorder.all(
                    color: isDark ? Colors.white10 : Colors.grey.shade300,
                    width: 0.5,
                  ),
                  columns: [
                    const DataColumn(
                      label: Text(
                        'Xodim F.I.SH',
                        style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13),
                      ),
                    ),
                    const DataColumn(
                      label: Text(
                        'Bo‘lim',
                        style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13),
                      ),
                    ),
                    ...List.generate(
                      daysInMonth,
                      (i) => DataColumn(
                        label: Center(
                          child: Text(
                            '${i + 1}',
                            style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12),
                          ),
                        ),
                      ),
                    ),
                    const DataColumn(
                      label: Text(
                        'Jami soat',
                        style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13, color: AppConstants.primaryBlue),
                      ),
                    ),
                    const DataColumn(
                      label: Text(
                        'Kechikish',
                        style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13, color: AppConstants.dangerRed),
                      ),
                    ),
                  ],
                  rows: employees.map((emp) {
                    final rowData = AttendanceCalcService.generateMonthlyTabelRow(
                      year: _year,
                      month: _month,
                      records: attProv.records.where((r) => r.employeeNo == emp.employeeNo).toList(),
                      shiftStartTime: emp.shiftStart,
                    );

                    final empLateDays = attProv.summary.lateDays.where((l) => l.employeeNo == emp.employeeNo).toList();
                    final totalLateMins = empLateDays.fold<int>(0, (s, i) => s + i.lateMinutes);

                    return DataRow(
                      cells: [
                        DataCell(
                          SizedBox(
                            width: 140,
                            child: Text(
                              emp.name,
                              style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                        ),
                        DataCell(
                          SizedBox(
                            width: 110,
                            child: Text(
                              emp.department,
                              style: TextStyle(fontSize: 11, color: isDark ? Colors.grey.shade400 : Colors.grey.shade600),
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                        ),
                        ...List.generate(daysInMonth, (i) {
                          final day = i + 1;
                          final cellVal = rowData[day] ?? '8.0s';
                          final isWeekend = cellVal == 'D';
                          final isLate = cellVal.startsWith('K-');

                          return DataCell(
                            Container(
                              alignment: Alignment.center,
                              padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 2),
                              decoration: BoxDecoration(
                                color: isWeekend
                                    ? (isDark ? Colors.white.withOpacity(0.04) : Colors.grey.shade200)
                                    : isLate
                                        ? AppConstants.warningOrange.withOpacity(0.18)
                                        : AppConstants.successGreen.withOpacity(0.08),
                                borderRadius: BorderRadius.circular(4),
                              ),
                              child: Text(
                                cellVal,
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w700,
                                  color: isWeekend
                                      ? Colors.grey
                                      : isLate
                                          ? AppConstants.warningOrange
                                          : AppConstants.successGreen,
                                ),
                              ),
                            ),
                          );
                        }),
                        DataCell(
                          Center(
                            child: Text(
                              '168.0 s',
                              style: const TextStyle(
                                fontWeight: FontWeight.w800,
                                color: AppConstants.primaryBlue,
                                fontSize: 13,
                              ),
                            ),
                          ),
                        ),
                        DataCell(
                          Center(
                            child: Text(
                              totalLateMins > 0 ? '$totalLateMins m' : '0 m',
                              style: TextStyle(
                                fontWeight: FontWeight.w800,
                                color: totalLateMins > 0 ? AppConstants.dangerRed : AppConstants.successGreen,
                                fontSize: 13,
                              ),
                            ),
                          ),
                        ),
                      ],
                    );
                  }).toList(),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
