import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../config/app_constants.dart';
import '../../l10n/app_localizations.dart';
import '../../models/employee_model.dart';
import '../../providers/employee_provider.dart';
import '../../providers/attendance_provider.dart';

class EmployeeDetailScreen extends StatefulWidget {
  final EmployeeModel employee;

  const EmployeeDetailScreen({Key? key, required this.employee}) : super(key: key);

  @override
  State<EmployeeDetailScreen> createState() => _EmployeeDetailScreenState();
}

class _EmployeeDetailScreenState extends State<EmployeeDetailScreen> {
  late EmployeeModel _emp;
  late TextEditingController _shiftStartCtrl;
  late TextEditingController _shiftEndCtrl;
  late TextEditingController _salaryCtrl;
  late TextEditingController _userCtrl;
  late TextEditingController _passCtrl;
  late String _selectedRole;

  @override
  void initState() {
    super.initState();
    _emp = widget.employee;
    _shiftStartCtrl = TextEditingController(text: _emp.shiftStart);
    _shiftEndCtrl = TextEditingController(text: _emp.shiftEnd);
    _salaryCtrl = TextEditingController(text: _emp.salary.toStringAsFixed(0));
    _userCtrl = TextEditingController(text: _emp.username.isNotEmpty ? _emp.username : 'emp_${_emp.employeeNo}');
    _passCtrl = TextEditingController(text: _emp.password.isNotEmpty ? _emp.password : '123456');
    _selectedRole = _emp.roleKey;
  }

  @override
  void dispose() {
    _shiftStartCtrl.dispose();
    _shiftEndCtrl.dispose();
    _salaryCtrl.dispose();
    _userCtrl.dispose();
    _passCtrl.dispose();
    super.dispose();
  }

  void _saveChanges() async {
    final empProv = Provider.of<EmployeeProvider>(context, listen: false);
    final updated = _emp.copyWith(
      shiftStart: _shiftStartCtrl.text.trim(),
      shiftEnd: _shiftEndCtrl.text.trim(),
      salary: double.tryParse(_salaryCtrl.text.trim()) ?? _emp.salary,
      username: _userCtrl.text.trim(),
      password: _passCtrl.text.trim(),
      roleKey: _selectedRole,
    );

    await empProv.addOrUpdateEmployee(updated);
    setState(() => _emp = updated);

    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text("O'zgarishlar muvaffaqiyatli saqlandi!"),
          backgroundColor: AppConstants.successGreen,
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final attProv = Provider.of<AttendanceProvider>(context);
    final isDark = Theme.of(context).brightness == Brightness.dark;

    // Xodimning individual KPI va intizom ko'rsatkichi
    final kpi = attProv.getKpiForEmployee(_emp.employeeNo, _emp.name, _emp.salary);
    final lateDays = attProv.summary.lateDays.where((l) => l.employeeNo == _emp.employeeNo).toList();

    return Scaffold(
      appBar: AppBar(
        title: Text(_emp.name),
        actions: [
          TextButton.icon(
            onPressed: _saveChanges,
            icon: const Icon(Icons.check_rounded, color: AppConstants.primaryBlue),
            label: Text(
              l10n.text('save'),
              style: const TextStyle(fontWeight: FontWeight.w700, color: AppConstants.primaryBlue),
            ),
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 40),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Profil kartasi
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: isDark ? const Color(0xFF1E293B) : Colors.white,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(
                  color: isDark ? Colors.white.withOpacity(0.06) : Colors.grey.withOpacity(0.12),
                ),
              ),
              child: Row(
                children: [
                  CircleAvatar(
                    radius: 36,
                    backgroundColor: AppConstants.primaryBlue.withOpacity(0.15),
                    backgroundImage: (_emp.faceImage != null && _emp.faceImage!.isNotEmpty)
                        ? NetworkImage(_emp.faceImage!.startsWith('http') ? _emp.faceImage! : 'https://api.ecoshr.uz/${_emp.faceImage}')
                        : null,
                    child: (_emp.faceImage == null || _emp.faceImage!.isEmpty)
                        ? Text(
                            _emp.name.isNotEmpty ? _emp.name[0].toUpperCase() : '?',
                            style: const TextStyle(
                              fontSize: 28,
                              fontWeight: FontWeight.w800,
                              color: AppConstants.primaryBlue,
                            ),
                          )
                        : null,
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          _emp.name,
                          style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          '${_emp.position} • ${_emp.department}',
                          style: TextStyle(
                            fontSize: 13,
                            color: isDark ? Colors.grey.shade400 : Colors.grey.shade600,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          _emp.phone ?? "Telefon yo'q",
                          style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),

            // Erta kelish intizom qoidasi haqida ma'lumotli banner
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: AppConstants.primaryBlue.withOpacity(0.08),
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: AppConstants.primaryBlue.withOpacity(0.2)),
              ),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Icon(Icons.info_outline_rounded, color: AppConstants.primaryBlue, size: 20),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      l10n.text('early_rule_note'),
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppConstants.primaryBlue,
                        fontWeight: FontWeight.w500,
                        height: 1.35,
                      ),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),

            // Ish vaqti tartibi va Oylik maosh sozlamalari
            Text(
              'Ish vaqti tartibi & Oylik maosh',
              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
            ),
            const SizedBox(height: 12),

            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: isDark ? const Color(0xFF1E293B) : Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(
                  color: isDark ? Colors.white.withOpacity(0.06) : Colors.grey.withOpacity(0.12),
                ),
              ),
              child: Column(
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(l10n.text('shift_start'), style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                            const SizedBox(height: 6),
                            TextField(
                              controller: _shiftStartCtrl,
                              decoration: const InputDecoration(
                                prefixIcon: Icon(Icons.wb_sunny_outlined, size: 18),
                                hintText: '09:00',
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(l10n.text('shift_end'), style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                            const SizedBox(height: 6),
                            TextField(
                              controller: _shiftEndCtrl,
                              decoration: const InputDecoration(
                                prefixIcon: Icon(Icons.nightlight_outlined, size: 18),
                                hintText: '18:00',
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(l10n.text('salary'), style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                      const SizedBox(height: 6),
                      TextField(
                        controller: _salaryCtrl,
                        keyboardType: TextInputType.number,
                        decoration: const InputDecoration(
                          prefixIcon: Icon(Icons.attach_money_rounded, size: 18),
                          suffixText: "so'm",
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),

            // Platformaga kirish uchun Login/Parollar va Roli
            Text(
              l10n.text('credentials'),
              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
            ),
            const SizedBox(height: 12),

            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: isDark ? const Color(0xFF1E293B) : Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(
                  color: isDark ? Colors.white.withOpacity(0.06) : Colors.grey.withOpacity(0.12),
                ),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(l10n.text('username'), style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                  const SizedBox(height: 6),
                  TextField(
                    controller: _userCtrl,
                    decoration: const InputDecoration(
                      prefixIcon: Icon(Icons.badge_outlined, size: 18),
                    ),
                  ),
                  const SizedBox(height: 14),
                  Text(l10n.text('password'), style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                  const SizedBox(height: 6),
                  TextField(
                    controller: _passCtrl,
                    decoration: const InputDecoration(
                      prefixIcon: Icon(Icons.key_rounded, size: 18),
                    ),
                  ),
                  const SizedBox(height: 14),
                  Text(l10n.text('role'), style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                  const SizedBox(height: 6),
                  DropdownButtonFormField<String>(
                    value: _selectedRole,
                    decoration: const InputDecoration(
                      prefixIcon: Icon(Icons.security_rounded, size: 18),
                    ),
                    items: const [
                      DropdownMenuItem(value: 'admin', child: Text('Admin (To‘liq huquq)')),
                      DropdownMenuItem(value: 'hr', child: Text('HR Menejer (Kadrlar va Davomat)')),
                      DropdownMenuItem(value: 'accountant', child: Text('Buxgalter (Moliya va Oylik)')),
                      DropdownMenuItem(value: 'employee', child: Text('Oddiy Xodim (Shaxsiy hisobot)')),
                    ],
                    onChanged: (val) {
                      if (val != null) setState(() => _selectedRole = val);
                    },
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Davomat va Intizomiy Hisobot
            Text(
              'Davomat va Intizom Hisoboti',
              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
            ),
            const SizedBox(height: 12),

            Row(
              children: [
                Expanded(
                  child: _buildMetricTile(
                    'Ishlangan soatlar',
                    '${attProv.summary.totalWorkedHours}s',
                    Icons.access_time_filled_rounded,
                    AppConstants.primaryBlue,
                    isDark,
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: _buildMetricTile(
                    'Kech qolish',
                    '${kpi.lateCount} kun / ${lateDays.fold<int>(0, (s, i) => s + i.lateMinutes)}m',
                    Icons.warning_amber_rounded,
                    AppConstants.dangerRed,
                    isDark,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),

            // Qaysi kunlari kech qolgani ro'yxati
            if (lateDays.isNotEmpty) ...[
              const SizedBox(height: 6),
              Text(
                'Kech qolgan aniq kunlar ro‘yxati:',
                style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: 8),
              ListView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: lateDays.length,
                itemBuilder: (context, idx) {
                  final l = lateDays[idx];
                  return Container(
                    margin: const EdgeInsets.only(bottom: 8),
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                    decoration: BoxDecoration(
                      color: AppConstants.dangerRed.withOpacity(0.08),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: AppConstants.dangerRed.withOpacity(0.2)),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.calendar_today_rounded, size: 16, color: AppConstants.dangerRed),
                        const SizedBox(width: 8),
                        Text(
                          l.date,
                          style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
                        ),
                        const Spacer(),
                        Text(
                          'Kelish: ${l.arrivalTime}',
                          style: TextStyle(color: Colors.grey.shade600, fontSize: 12),
                        ),
                        const SizedBox(width: 10),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                          decoration: BoxDecoration(
                            color: AppConstants.dangerRed,
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            '+${l.lateMinutes} daq',
                            style: const TextStyle(
                              color: Colors.white,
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
            const SizedBox(height: 16),

            // KPI & Sof oylik vedomosti
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: [
                    AppConstants.successGreen.withOpacity(0.12),
                    AppConstants.primaryBlue.withOpacity(0.12),
                  ],
                ),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AppConstants.successGreen.withOpacity(0.3)),
              ),
              child: Column(
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('KPI Balli:', style: TextStyle(fontWeight: FontWeight.w600)),
                      Text('${kpi.kpiScore.toStringAsFixed(1)} %',
                          style: const TextStyle(fontWeight: FontWeight.w800, color: AppConstants.primaryBlue)),
                    ],
                  ),
                  const Divider(height: 16),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('Asosiy maosh:'),
                      Text('${(kpi.baseSalary / 1000).toStringAsFixed(0)} 000 so‘m'),
                    ],
                  ),
                  const SizedBox(height: 6),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('Bonuslar:', style: TextStyle(color: AppConstants.successGreen)),
                      Text('+${(kpi.bonus / 1000).toStringAsFixed(0)} 000 so‘m',
                          style: const TextStyle(color: AppConstants.successGreen, fontWeight: FontWeight.w700)),
                    ],
                  ),
                  const SizedBox(height: 6),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('Jarimalar (Kechikish):', style: TextStyle(color: AppConstants.dangerRed)),
                      Text('-${(kpi.penalties / 1000).toStringAsFixed(0)} 000 so‘m',
                          style: const TextStyle(color: AppConstants.dangerRed, fontWeight: FontWeight.w700)),
                    ],
                  ),
                  const Divider(height: 16),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(l10n.text('net_salary'),
                          style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15)),
                      Text(
                        '${(kpi.netSalary / 1000).toStringAsFixed(0)} 000 so‘m',
                        style: const TextStyle(
                          color: AppConstants.successGreen,
                          fontWeight: FontWeight.w800,
                          fontSize: 16,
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
    );
  }

  Widget _buildMetricTile(String label, String value, IconData icon, Color color, bool isDark) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1E293B) : Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(
          color: isDark ? Colors.white.withOpacity(0.06) : Colors.grey.withOpacity(0.12),
        ),
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: color.withOpacity(0.12),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Icon(icon, color: color, size: 20),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  value,
                  style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800, color: color),
                ),
                Text(
                  label,
                  style: TextStyle(fontSize: 11, color: isDark ? Colors.grey.shade400 : Colors.grey.shade600),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
