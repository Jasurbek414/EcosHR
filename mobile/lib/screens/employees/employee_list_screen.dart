import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../config/app_constants.dart';
import '../../l10n/app_localizations.dart';
import '../../models/employee_model.dart';
import '../../providers/employee_provider.dart';
import '../../providers/department_provider.dart';
import '../../widgets/custom_loader.dart';
import 'employee_detail_screen.dart';
import 'add_employee_modal.dart';
import '../main_shell.dart';

class EmployeeListScreen extends StatelessWidget {
  const EmployeeListScreen({Key? key}) : super(key: key);

  void _confirmDeleteAll(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final empProv = Provider.of<EmployeeProvider>(context, listen: false);

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(l10n.text('delete_all_employees')),
        content: Text(
          'Haqiqatan ham barcha xodimlarni bazadan o‘chirmoqchimisiz? Bu amalni ortga qaytarib bo‘lmaydi!',
          style: const TextStyle(fontSize: 14),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text(l10n.text('cancel')),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: AppConstants.dangerRed),
            onPressed: () async {
              Navigator.pop(ctx);
              final ok = await empProv.deleteAllEmployees();
              if (context.mounted) {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text(ok ? "Barcha xodimlar o'chirildi" : 'Xatolik yuz berdi'),
                    backgroundColor: ok ? AppConstants.successGreen : AppConstants.dangerRed,
                  ),
                );
              }
            },
            child: Text(l10n.text('delete')),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final empProv = Provider.of<EmployeeProvider>(context);
    final deptProv = Provider.of<DepartmentProvider>(context);
    final isDark = Theme.of(context).brightness == Brightness.dark;

    final departments = ['Barchasi', ...deptProv.departments.map((d) => d.name)];

    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.menu_rounded),
          tooltip: 'Menyu',
          onPressed: () => MainShell.scaffoldKey.currentState?.openDrawer(),
        ),
        title: Text(
          l10n.text('nav_employees'),
          style: const TextStyle(fontWeight: FontWeight.w800),
        ),
        actions: [
          IconButton(
            tooltip: l10n.text('delete_all_employees'),
            icon: const Icon(Icons.delete_sweep_rounded, color: AppConstants.dangerRed),
            onPressed: () => _confirmDeleteAll(context),
          ),
        ],
      ),
      body: Column(
        children: [
          // Qidiruv maydoni
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: TextField(
              onChanged: empProv.setSearchQuery,
              decoration: InputDecoration(
                hintText: l10n.text('search_placeholder'),
                prefixIcon: const Icon(Icons.search_rounded),
                suffixIcon: empProv.searchQuery.isNotEmpty
                    ? IconButton(
                        icon: const Icon(Icons.clear_rounded),
                        onPressed: () => empProv.setSearchQuery(''),
                      )
                    : null,
                contentPadding: const EdgeInsets.symmetric(vertical: 12),
              ),
            ),
          ),

          // Bo'limlar bo'yicha filtr (Chips)
          SizedBox(
            height: 44,
            child: ListView.builder(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 16),
              itemCount: departments.length,
              itemBuilder: (context, idx) {
                final dept = departments[idx];
                final isSelected = empProv.selectedDepartment == dept;

                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: FilterChip(
                    label: Text(dept),
                    selected: isSelected,
                    selectedColor: AppConstants.primaryBlue.withOpacity(0.18),
                    checkmarkColor: AppConstants.primaryBlue,
                    labelStyle: TextStyle(
                      color: isSelected ? AppConstants.primaryBlue : (isDark ? Colors.white70 : Colors.black87),
                      fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                      fontSize: 12,
                    ),
                    onSelected: (_) => empProv.setSelectedDepartment(dept),
                  ),
                );
              },
            ),
          ),
          const SizedBox(height: 8),

          // Xodimlar ro'yxati
          Expanded(
            child: empProv.isLoading
                ? const CustomLoader(message: 'Xodimlar yuklanmoqda...')
                : empProv.employees.isEmpty
                    ? Center(
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(Icons.person_off_rounded, size: 54, color: Colors.grey.shade400),
                            const SizedBox(height: 12),
                            Text(
                              'Xodimlar topilmadi',
                              style: TextStyle(color: Colors.grey.shade500, fontSize: 15),
                            ),
                          ],
                        ),
                      )
                    : ListView.separated(
                        padding: const EdgeInsets.fromLTRB(16, 8, 16, 100),
                        itemCount: empProv.employees.length,
                        separatorBuilder: (_, __) => const SizedBox(height: 10),
                        itemBuilder: (context, idx) {
                          final emp = empProv.employees[idx];
                          return _buildEmployeeCard(context, emp, isDark);
                        },
                      ),
          ),
        ],
      ),
      floatingActionButton: Padding(
        padding: const EdgeInsets.only(bottom: 75), // floating bar tepasida turishi uchun
        child: FloatingActionButton.extended(
          backgroundColor: AppConstants.primaryBlue,
          foregroundColor: Colors.white,
          icon: const Icon(Icons.add_rounded),
          label: Text(l10n.text('add_employee')),
          onPressed: () {
            showModalBottomSheet(
              context: context,
              isScrollControlled: true,
              backgroundColor: Colors.transparent,
              builder: (_) => const AddEmployeeModal(),
            );
          },
        ),
      ),
    );
  }

  Widget _buildEmployeeCard(BuildContext context, EmployeeModel emp, bool isDark) {
    return InkWell(
      onTap: () {
        Navigator.push(
          context,
          MaterialPageRoute(builder: (_) => EmployeeDetailScreen(employee: emp)),
        );
      },
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: isDark ? const Color(0xFF1E293B) : Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: isDark ? Colors.white.withOpacity(0.06) : Colors.grey.withOpacity(0.12),
          ),
        ),
        child: Row(
          children: [
            CircleAvatar(
              radius: 26,
              backgroundColor: AppConstants.primaryBlue.withOpacity(0.12),
              backgroundImage: (emp.faceImage != null && emp.faceImage!.isNotEmpty)
                  ? NetworkImage(emp.faceImage!.startsWith('http') ? emp.faceImage! : 'https://api.ecoshr.uz/${emp.faceImage}')
                  : null,
              child: (emp.faceImage == null || emp.faceImage!.isEmpty)
                  ? Text(
                      emp.name.isNotEmpty ? emp.name[0].toUpperCase() : '?',
                      style: const TextStyle(
                        color: AppConstants.primaryBlue,
                        fontWeight: FontWeight.w800,
                        fontSize: 18,
                      ),
                    )
                  : null,
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          emp.name,
                          style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                        decoration: BoxDecoration(
                          color: AppConstants.primaryBlue.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: Text(
                          'ID: ${emp.employeeNo}',
                          style: const TextStyle(
                            color: AppConstants.primaryBlue,
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '${emp.position} • ${emp.department}',
                    style: TextStyle(
                      fontSize: 12,
                      color: isDark ? Colors.grey.shade400 : Colors.grey.shade600,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 6),
                  Row(
                    children: [
                      Icon(Icons.schedule_rounded, size: 14, color: Colors.grey.shade500),
                      const SizedBox(width: 4),
                      Text(
                        '${emp.shiftStart} - ${emp.shiftEnd}',
                        style: TextStyle(fontSize: 11, color: Colors.grey.shade500),
                      ),
                      const Spacer(),
                      Text(
                        '${(emp.salary / 1000000).toStringAsFixed(1)} mln so‘m',
                        style: const TextStyle(
                          color: AppConstants.successGreen,
                          fontWeight: FontWeight.w700,
                          fontSize: 12,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(width: 6),
            const Icon(Icons.chevron_right_rounded, color: Colors.grey, size: 22),
          ],
        ),
      ),
    );
  }
}
