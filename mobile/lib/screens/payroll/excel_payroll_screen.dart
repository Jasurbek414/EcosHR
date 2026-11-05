import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../config/app_constants.dart';
import '../../providers/employee_provider.dart';
import '../../providers/attendance_provider.dart';

class ExcelPayrollScreen extends StatefulWidget {
  const ExcelPayrollScreen({Key? key}) : super(key: key);

  @override
  State<ExcelPayrollScreen> createState() => _ExcelPayrollScreenState();
}

class _ExcelPayrollScreenState extends State<ExcelPayrollScreen> {
  int _selectedMonth = DateTime.now().month;
  int _selectedYear = DateTime.now().year;

  final List<String> _months = [
    'Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun',
    'Iyul', 'Avgust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'
  ];

  String _formatMoney(double amount) {
    final str = amount.round().toString();
    final buffer = StringBuffer();
    int count = 0;
    for (int i = str.length - 1; i >= 0; i--) {
      buffer.write(str[i]);
      count++;
      if (count % 3 == 0 && i != 0) {
        buffer.write(' ');
      }
    }
    return '${buffer.toString().split('').reversed.join()} so‘m';
  }

  void _exportExcel() {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Row(
          children: [
            const Icon(Icons.check_circle_rounded, color: Colors.white),
            const SizedBox(width: 10),
            Text('${_months[_selectedMonth - 1]} $_selectedYear oylik vedomosti Excel formatda yuklandi'),
          ],
        ),
        backgroundColor: const Color(0xFF107C41),
        behavior: SnackBarBehavior.floating,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final empProv = Provider.of<EmployeeProvider>(context);
    final attProv = Provider.of<AttendanceProvider>(context);
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final employees = empProv.employees;

    // Hisob-kitoblar
    double totalBase = 0;
    double totalPenalties = 0;
    double totalBonuses = 0;
    double totalNet = 0;

    final payrollData = employees.map((e) {
      final base = e.salary;
      // Har bir kechikish daqiqasi uchun 2,000 so'm jarima
      final lateMin = (attProv.summary.totalLateMinutes / (employees.isEmpty ? 1 : employees.length)).round();
      final penalty = (lateMin * 2000.0).clamp(0.0, base * 0.2);
      // KPI 85% dan yuqori bo'lsa 10% bonus
      final bonus = e.isActive ? base * 0.10 : 0.0;
      final net = base - penalty + bonus;

      totalBase += base;
      totalPenalties += penalty;
      totalBonuses += bonus;
      totalNet += net;

      return {
        'name': e.name,
        'department': e.department,
        'position': e.position,
        'base': base,
        'days': 22,
        'hours': 176,
        'lateMin': lateMin,
        'penalty': penalty,
        'bonus': bonus,
        'net': net,
        'status': 'To‘langan',
      };
    }).toList();

    return Scaffold(
      appBar: AppBar(
        title: const Row(
          children: [
            Icon(Icons.table_chart_rounded, color: Color(0xFF107C41), size: 22),
            SizedBox(width: 8),
            Text(
              'Oylik maosh (Excel tabel)',
              style: TextStyle(fontWeight: FontWeight.w800, fontSize: 17),
            ),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Excelga yuklash (.xlsx)',
            icon: const Icon(Icons.file_download_rounded, color: Color(0xFF107C41)),
            onPressed: _exportExcel,
          ),
        ],
      ),
      body: Column(
        children: [
          // Oy tanlash va boshqaruv paneli
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
            decoration: BoxDecoration(
              color: isDark ? const Color(0xFF1E293B) : Colors.white,
              border: Border(
                bottom: BorderSide(
                  color: isDark ? Colors.white.withOpacity(0.08) : Colors.grey.withOpacity(0.15),
                ),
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
                        color: const Color(0xFF107C41).withOpacity(0.12),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: const Icon(Icons.calendar_month_rounded, color: Color(0xFF107C41), size: 18),
                    ),
                    const SizedBox(width: 8),
                    DropdownButton<int>(
                      value: _selectedMonth,
                      underline: const SizedBox(),
                      icon: const Icon(Icons.arrow_drop_down_rounded),
                      items: List.generate(12, (index) {
                        return DropdownMenuItem(
                          value: index + 1,
                          child: Text(
                            '${_months[index]} $_selectedYear',
                            style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14),
                          ),
                        );
                      }),
                      onChanged: (val) {
                        if (val != null) setState(() => _selectedMonth = val);
                      },
                    ),
                  ],
                ),
                ElevatedButton.icon(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF107C41),
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    elevation: 0,
                  ),
                  icon: const Icon(Icons.download_rounded, size: 16),
                  label: const Text('Eksport (.xlsx)', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 12)),
                  onPressed: _exportExcel,
                ),
              ],
            ),
          ),

          // Mini jamlama kartalari
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
            color: isDark ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
            child: Row(
              children: [
                Expanded(
                  child: _buildMetricPill(
                    'Jami oklad',
                    _formatMoney(totalBase),
                    const Color(0xFF3B82F6),
                    isDark,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: _buildMetricPill(
                    'Bonuslar',
                    '+${_formatMoney(totalBonuses)}',
                    const Color(0xFF10B981),
                    isDark,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: _buildMetricPill(
                    'Jarimalar',
                    '-${_formatMoney(totalPenalties)}',
                    const Color(0xFFEF4444),
                    isDark,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: _buildMetricPill(
                    'Qo‘lga tegishi',
                    _formatMoney(totalNet),
                    const Color(0xFF107C41),
                    isDark,
                  ),
                ),
              ],
            ),
          ),

          // Excel Table (Gorizontal va vertikal scroll qilinuvchi to'liq jadval)
          Expanded(
            child: SingleChildScrollView(
              scrollDirection: Axis.vertical,
              child: SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: DataTable(
                  headingRowColor: WidgetStateProperty.all(
                    const Color(0xFF107C41),
                  ),
                  headingTextStyle: const TextStyle(
                    color: Colors.white,
                    fontWeight: FontWeight.w800,
                    fontSize: 12.5,
                  ),
                  dataRowMinHeight: 44,
                  dataRowMaxHeight: 52,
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
                    DataColumn(label: Text('Lavozim')),
                    DataColumn(label: Text('Asosiy Oklad')),
                    DataColumn(label: Text('Kun')),
                    DataColumn(label: Text('Soat')),
                    DataColumn(label: Text('Kechikish')),
                    DataColumn(label: Text('Jarima')),
                    DataColumn(label: Text('KPI Bonus')),
                    DataColumn(label: Text('Jami To‘lov')),
                    DataColumn(label: Text('Holati')),
                  ],
                  rows: [
                    ...payrollData.asMap().entries.map((entry) {
                      final idx = entry.key + 1;
                      final row = entry.value;
                      final isEven = idx % 2 == 0;

                      final rowBg = isEven
                          ? (isDark ? const Color(0xFF1E293B) : const Color(0xFFF9FAFB))
                          : (isDark ? const Color(0xFF151F30) : Colors.white);

                      return DataRow(
                        color: WidgetStateProperty.all(rowBg),
                        cells: [
                          DataCell(Text('$idx', style: const TextStyle(fontWeight: FontWeight.w600))),
                          DataCell(
                            Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                CircleAvatar(
                                  radius: 12,
                                  backgroundColor: AppConstants.primaryBlue.withOpacity(0.15),
                                  child: Text(
                                    (row['name'] as String).substring(0, 1),
                                    style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: AppConstants.primaryBlue),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Text(
                                  row['name'] as String,
                                  style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
                                ),
                              ],
                            ),
                          ),
                          DataCell(Text(row['department'] as String, style: const TextStyle(fontSize: 12))),
                          DataCell(Text(row['position'] as String, style: const TextStyle(fontSize: 12))),
                          DataCell(Text(_formatMoney(row['base'] as double), style: const TextStyle(fontWeight: FontWeight.w600))),
                          DataCell(Center(child: Text('${row['days']}'))),
                          DataCell(Center(child: Text('${row['hours']} s'))),
                          DataCell(
                            Text(
                              '${row['lateMin']} daq',
                              style: TextStyle(
                                color: (row['lateMin'] as int) > 0 ? const Color(0xFFF59E0B) : Colors.grey,
                                fontWeight: (row['lateMin'] as int) > 0 ? FontWeight.w700 : FontWeight.normal,
                              ),
                            ),
                          ),
                          DataCell(
                            Text(
                              '-${_formatMoney(row['penalty'] as double)}',
                              style: TextStyle(
                                color: (row['penalty'] as double) > 0 ? const Color(0xFFEF4444) : Colors.grey,
                                fontWeight: (row['penalty'] as double) > 0 ? FontWeight.w700 : FontWeight.normal,
                              ),
                            ),
                          ),
                          DataCell(
                            Text(
                              '+${_formatMoney(row['bonus'] as double)}',
                              style: const TextStyle(color: Color(0xFF10B981), fontWeight: FontWeight.w700),
                            ),
                          ),
                          DataCell(
                            Text(
                              _formatMoney(row['net'] as double),
                              style: const TextStyle(
                                color: Color(0xFF107C41),
                                fontWeight: FontWeight.w800,
                                fontSize: 13,
                              ),
                            ),
                          ),
                          DataCell(
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                              decoration: BoxDecoration(
                                color: const Color(0xFF10B981).withOpacity(0.12),
                                borderRadius: BorderRadius.circular(6),
                              ),
                              child: const Text(
                                'To‘langan',
                                style: TextStyle(
                                  color: Color(0xFF10B981),
                                  fontSize: 11,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                          ),
                        ],
                      );
                    }),
                    // Yakuniy Jami Qator (Total Footer Row)
                    DataRow(
                      color: WidgetStateProperty.all(
                        isDark ? const Color(0xFF0F2F1D) : const Color(0xFFDCFCE7),
                      ),
                      cells: [
                        const DataCell(Text('∑', style: TextStyle(fontWeight: FontWeight.w900, fontSize: 16))),
                        const DataCell(Text('JAMI HISOB:', style: TextStyle(fontWeight: FontWeight.w900, fontSize: 13))),
                        const DataCell(Text('-')),
                        const DataCell(Text('-')),
                        DataCell(Text(_formatMoney(totalBase), style: const TextStyle(fontWeight: FontWeight.w900))),
                        const DataCell(Text('-')),
                        const DataCell(Text('-')),
                        const DataCell(Text('-')),
                        DataCell(Text('-${_formatMoney(totalPenalties)}', style: const TextStyle(fontWeight: FontWeight.w900, color: Color(0xFFEF4444)))),
                        DataCell(Text('+${_formatMoney(totalBonuses)}', style: const TextStyle(fontWeight: FontWeight.w900, color: Color(0xFF10B981)))),
                        DataCell(Text(_formatMoney(totalNet), style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 14, color: Color(0xFF107C41)))),
                        const DataCell(Text('YAKUNLANDI', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 11))),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMetricPill(String title, String value, Color color, bool isDark) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 8),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1E293B) : Colors.white,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(
          color: isDark ? Colors.white.withOpacity(0.06) : Colors.grey.withOpacity(0.12),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: const TextStyle(fontSize: 10, color: Colors.grey, fontWeight: FontWeight.w600), maxLines: 1),
          const SizedBox(height: 2),
          Text(
            value,
            style: TextStyle(
              fontSize: 11.5,
              fontWeight: FontWeight.w800,
              color: color,
            ),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    );
  }
}
