import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../config/app_constants.dart';
import '../../l10n/app_localizations.dart';
import '../../models/employee_model.dart';
import '../../providers/employee_provider.dart';
import '../../providers/department_provider.dart';

class AddEmployeeModal extends StatefulWidget {
  const AddEmployeeModal({Key? key}) : super(key: key);

  @override
  State<AddEmployeeModal> createState() => _AddEmployeeModalState();
}

class _AddEmployeeModalState extends State<AddEmployeeModal> {
  final _nameCtrl = TextEditingController();
  final _idCtrl = TextEditingController();
  final _posCtrl = TextEditingController(text: 'Mutaxassis');
  final _phoneCtrl = TextEditingController(text: '+998 ');
  final _salaryCtrl = TextEditingController(text: '6000000');
  final _shiftStartCtrl = TextEditingController(text: '09:00');
  final _shiftEndCtrl = TextEditingController(text: '18:00');
  String _selectedDept = 'Dasturlash va IT';
  bool _isSaving = false;

  @override
  void dispose() {
    _nameCtrl.dispose();
    _idCtrl.dispose();
    _posCtrl.dispose();
    _phoneCtrl.dispose();
    _salaryCtrl.dispose();
    _shiftStartCtrl.dispose();
    _shiftEndCtrl.dispose();
    super.dispose();
  }

  void _submit() async {
    final l10n = AppLocalizations.of(context);
    final name = _nameCtrl.text.trim();
    var empNo = _idCtrl.text.trim();

    if (name.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(l10n.text('field_required')), backgroundColor: AppConstants.dangerRed),
      );
      return;
    }

    if (empNo.isEmpty) {
      empNo = (DateTime.now().millisecondsSinceEpoch % 10000).toString();
    }

    setState(() => _isSaving = true);

    final empProv = Provider.of<EmployeeProvider>(context, listen: false);
    final newEmp = EmployeeModel(
      employeeNo: empNo,
      name: name,
      department: _selectedDept,
      position: _posCtrl.text.trim(),
      phone: _phoneCtrl.text.trim(),
      salary: double.tryParse(_salaryCtrl.text.trim()) ?? 6000000.0,
      shiftStart: _shiftStartCtrl.text.trim(),
      shiftEnd: _shiftEndCtrl.text.trim(),
      username: 'emp_$empNo',
      password: 'user123',
    );

    final success = await empProv.addOrUpdateEmployee(newEmp);
    setState(() => _isSaving = false);

    if (mounted) {
      Navigator.pop(context);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(success ? l10n.text('success_saved') : "Xodim qo'shildi (Lokal)"),
          backgroundColor: AppConstants.successGreen,
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final deptProv = Provider.of<DepartmentProvider>(context);
    final isDark = Theme.of(context).brightness == Brightness.dark;

    final departments = deptProv.departments.map((d) => d.name).toList();
    if (!departments.contains(_selectedDept) && departments.isNotEmpty) {
      _selectedDept = departments.first;
    }

    return Container(
      padding: EdgeInsets.only(
        top: 20,
        left: 20,
        right: 20,
        bottom: MediaQuery.of(context).viewInsets.bottom + 20,
      ),
      decoration: BoxDecoration(
        color: isDark ? AppConstants.darkCard : Colors.white,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
      ),
      child: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  l10n.text('add_employee'),
                  style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
                ),
                IconButton(
                  icon: const Icon(Icons.close_rounded),
                  onPressed: () => Navigator.pop(context),
                ),
              ],
            ),
            const Divider(),
            const SizedBox(height: 10),

            // F.I.SH
            Text(l10n.text('name'), style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
            const SizedBox(height: 6),
            TextField(
              controller: _nameCtrl,
              decoration: const InputDecoration(
                prefixIcon: Icon(Icons.person_outline_rounded),
                hintText: 'Ism Familiya',
              ),
            ),
            const SizedBox(height: 14),

            // ID va Telefon
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('Xodim ID (Raqam)', style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                      const SizedBox(height: 6),
                      TextField(
                        controller: _idCtrl,
                        decoration: const InputDecoration(
                          prefixIcon: Icon(Icons.tag_rounded),
                          hintText: 'Avtomatik',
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
                      Text(l10n.text('phone'), style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                      const SizedBox(height: 6),
                      TextField(
                        controller: _phoneCtrl,
                        keyboardType: TextInputType.phone,
                        decoration: const InputDecoration(
                          prefixIcon: Icon(Icons.phone_rounded),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),

            // Bo'lim va Lavozim
            Text(l10n.text('department'), style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
            const SizedBox(height: 6),
            DropdownButtonFormField<String>(
              value: _selectedDept,
              decoration: const InputDecoration(prefixIcon: Icon(Icons.apartment_rounded)),
              items: departments.map((d) => DropdownMenuItem(value: d, child: Text(d))).toList(),
              onChanged: (val) {
                if (val != null) setState(() => _selectedDept = val);
              },
            ),
            const SizedBox(height: 14),

            Text(l10n.text('position'), style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
            const SizedBox(height: 6),
            TextField(
              controller: _posCtrl,
              decoration: const InputDecoration(prefixIcon: Icon(Icons.work_outline_rounded)),
            ),
            const SizedBox(height: 14),

            // Ish vaqti
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(l10n.text('shift_start'), style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                      const SizedBox(height: 6),
                      TextField(
                        controller: _shiftStartCtrl,
                        decoration: const InputDecoration(prefixIcon: Icon(Icons.wb_sunny_outlined)),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(l10n.text('shift_end'), style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                      const SizedBox(height: 6),
                      TextField(
                        controller: _shiftEndCtrl,
                        decoration: const InputDecoration(prefixIcon: Icon(Icons.nightlight_outlined)),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),

            // Oylik
            Text(l10n.text('salary'), style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
            const SizedBox(height: 6),
            TextField(
              controller: _salaryCtrl,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(
                prefixIcon: Icon(Icons.payments_outlined),
                suffixText: "so'm",
              ),
            ),
            const SizedBox(height: 24),

            ElevatedButton(
              onPressed: _isSaving ? null : _submit,
              style: ElevatedButton.styleFrom(padding: const EdgeInsets.symmetric(vertical: 16)),
              child: _isSaving
                  ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                  : Text(l10n.text('save'), style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
            ),
          ],
        ),
      ),
    );
  }
}
