import 'package:flutter/material.dart';
import '../../config/app_constants.dart';
import '../../services/api_service.dart';

class CompanyInfoScreen extends StatefulWidget {
  const CompanyInfoScreen({super.key});

  @override
  State<CompanyInfoScreen> createState() => _CompanyInfoScreenState();
}

class _CompanyInfoScreenState extends State<CompanyInfoScreen> {
  final _formKey = GlobalKey<FormState>();
  late TextEditingController _nameController;
  late TextEditingController _innController;
  late TextEditingController _phoneController;
  late TextEditingController _emailController;
  late TextEditingController _addressController;
  late TextEditingController _directorController;
  late TextEditingController _workStartController;
  late TextEditingController _workEndController;
  late TextEditingController _lunchStartController;
  late TextEditingController _lunchEndController;
  late TextEditingController _notesController;

  bool _isLoading = true;
  bool _isSaving = false;

  @override
  void initState() {
    super.initState();
    _nameController = TextEditingController();
    _innController = TextEditingController();
    _phoneController = TextEditingController();
    _emailController = TextEditingController();
    _addressController = TextEditingController();
    _directorController = TextEditingController();
    _workStartController = TextEditingController(text: '09:00');
    _workEndController = TextEditingController(text: '18:00');
    _lunchStartController = TextEditingController(text: '13:00');
    _lunchEndController = TextEditingController(text: '14:00');
    _notesController = TextEditingController();

    _loadCompanyData();
  }

  @override
  void dispose() {
    _nameController.dispose();
    _innController.dispose();
    _phoneController.dispose();
    _emailController.dispose();
    _addressController.dispose();
    _directorController.dispose();
    _workStartController.dispose();
    _workEndController.dispose();
    _lunchStartController.dispose();
    _lunchEndController.dispose();
    _notesController.dispose();
    super.dispose();
  }

  Future<void> _loadCompanyData() async {
    setState(() => _isLoading = true);
    final res = await ApiService.getCompanyInfo();
    if (res['success'] == true && res['company'] != null) {
      final comp = res['company'] as Map<String, dynamic>;
      _nameController.text = comp['name']?.toString() ?? '';
      _innController.text = comp['inn']?.toString() ?? '';
      _phoneController.text = comp['phone']?.toString() ?? '';
      _emailController.text = comp['email']?.toString() ?? '';
      _addressController.text = comp['address']?.toString() ?? '';
      _directorController.text = comp['contactPerson']?.toString() ?? comp['director']?.toString() ?? '';
      _workStartController.text = comp['work_start']?.toString() ?? '09:00';
      _workEndController.text = comp['work_end']?.toString() ?? '18:00';
      _lunchStartController.text = comp['lunch_start']?.toString() ?? '13:00';
      _lunchEndController.text = comp['lunch_end']?.toString() ?? '14:00';
      _notesController.text = comp['notes']?.toString() ?? comp['description']?.toString() ?? '';
    }
    setState(() => _isLoading = false);
  }

  Future<void> _handleSave() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isSaving = true);

    final payload = {
      'name': _nameController.text.trim(),
      'inn': _innController.text.trim(),
      'phone': _phoneController.text.trim(),
      'email': _emailController.text.trim(),
      'address': _addressController.text.trim(),
      'contactPerson': _directorController.text.trim(),
      'director': _directorController.text.trim(),
      'work_start': _workStartController.text.trim(),
      'work_end': _workEndController.text.trim(),
      'lunch_start': _lunchStartController.text.trim(),
      'lunch_end': _lunchEndController.text.trim(),
      'notes': _notesController.text.trim(),
    };

    final result = await ApiService.updateCompanyInfo(payload);
    setState(() => _isSaving = false);

    if (result['success'] == true) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Kompaniya ma’lumotlari muvaffaqiyatli saqlandi!'),
            backgroundColor: AppConstants.successGreen,
          ),
        );
        Navigator.pop(context, true);
      }
    } else {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(result['error']?.toString() ?? 'Xatolik yuz berdi'),
            backgroundColor: AppConstants.dangerRed,
          ),
        );
      }
    }
  }

  Future<void> _selectTime(TextEditingController controller) async {
    final parts = controller.text.split(':');
    final initialHour = parts.isNotEmpty ? int.tryParse(parts[0]) ?? 9 : 9;
    final initialMinute = parts.length > 1 ? int.tryParse(parts[1]) ?? 0 : 0;

    final picked = await showTimePicker(
      context: context,
      initialTime: TimeOfDay(hour: initialHour, minute: initialMinute),
    );
    if (picked != null) {
      final hourStr = picked.hour.toString().padLeft(2, '0');
      final minStr = picked.minute.toString().padLeft(2, '0');
      setState(() {
        controller.text = '$hourStr:$minStr';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Kompaniya Ma’lumotlari', style: TextStyle(fontWeight: FontWeight.w800)),
        actions: [
          if (!_isLoading)
            TextButton.icon(
              onPressed: _isSaving ? null : _handleSave,
              icon: _isSaving
                  ? const SizedBox(
                      width: 16,
                      height: 16,
                      child: CircularProgressIndicator(strokeWidth: 2, color: AppConstants.primaryBlue),
                    )
                  : const Icon(Icons.check_rounded, color: AppConstants.primaryBlue),
              label: const Text(
                'Saqlash',
                style: TextStyle(fontWeight: FontWeight.w800, color: AppConstants.primaryBlue),
              ),
            ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 40),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Kompaniya bosh kartasi
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(18),
                      decoration: BoxDecoration(
                        gradient: const LinearGradient(
                          colors: [Color(0xFF1E3A8A), Color(0xFF2563EB)],
                          begin: Alignment.topLeft,
                          end: Alignment.bottomRight,
                        ),
                        borderRadius: BorderRadius.circular(20),
                        boxShadow: [
                          BoxShadow(
                            color: AppConstants.primaryBlue.withOpacity(0.3),
                            blurRadius: 16,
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
                              borderRadius: BorderRadius.circular(16),
                            ),
                            child: const Icon(Icons.business_rounded, color: Colors.white, size: 30),
                          ),
                          const SizedBox(width: 14),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  _nameController.text.isNotEmpty ? _nameController.text : 'Kompaniya Profili',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontWeight: FontWeight.w800,
                                    fontSize: 16,
                                  ),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                ),
                                const SizedBox(height: 3),
                                const Text(
                                  'Korporativ hisob faol',
                                  style: TextStyle(color: Colors.white70, fontSize: 11.5),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 20),

                    // 1. Asosiy rekvizitlar
                    _buildSectionHeader('Yuridik rekvizitlar va nom'),
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: isDark ? const Color(0xFF1E293B) : Colors.white,
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(
                          color: isDark ? Colors.white.withOpacity(0.06) : Colors.grey.withOpacity(0.14),
                        ),
                      ),
                      child: Column(
                        children: [
                          TextFormField(
                            controller: _nameController,
                            decoration: const InputDecoration(
                              labelText: 'Kompaniya rasmiy nomi',
                              hintText: 'Masalan: Orient Tech MCHJ',
                              prefixIcon: Icon(Icons.apartment_rounded),
                            ),
                            validator: (v) => (v == null || v.trim().isEmpty) ? 'Kompaniya nomini kiriting' : null,
                          ),
                          const SizedBox(height: 14),
                          TextFormField(
                            controller: _innController,
                            keyboardType: TextInputType.number,
                            decoration: const InputDecoration(
                              labelText: 'STIR / INN raqami',
                              hintText: '308761245',
                              prefixIcon: Icon(Icons.badge_outlined),
                            ),
                          ),
                          const SizedBox(height: 14),
                          TextFormField(
                            controller: _directorController,
                            decoration: const InputDecoration(
                              labelText: 'Rahbar yoki Mas’ul shaxs',
                              hintText: 'Direktor / Bosh HR',
                              prefixIcon: Icon(Icons.person_pin_rounded),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 20),

                    // 2. Bog'lanish ma'lumotlari
                    _buildSectionHeader('Aloqa va Manzil'),
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: isDark ? const Color(0xFF1E293B) : Colors.white,
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(
                          color: isDark ? Colors.white.withOpacity(0.06) : Colors.grey.withOpacity(0.14),
                        ),
                      ),
                      child: Column(
                        children: [
                          TextFormField(
                            controller: _phoneController,
                            keyboardType: TextInputType.phone,
                            decoration: const InputDecoration(
                              labelText: 'Kompaniya rasmiy telefoni',
                              hintText: '+998 71 200-00-00',
                              prefixIcon: Icon(Icons.phone_rounded),
                            ),
                          ),
                          const SizedBox(height: 14),
                          TextFormField(
                            controller: _emailController,
                            keyboardType: TextInputType.emailAddress,
                            decoration: const InputDecoration(
                              labelText: 'Korporativ email pochta',
                              hintText: 'info@orient-tech.uz',
                              prefixIcon: Icon(Icons.email_outlined),
                            ),
                          ),
                          const SizedBox(height: 14),
                          TextFormField(
                            controller: _addressController,
                            maxLines: 2,
                            decoration: const InputDecoration(
                              labelText: 'Ofis / Yuridik manzil',
                              hintText: 'Toshkent sh., Yunusobod t., Amir Temur ko‘chasi 45',
                              prefixIcon: Icon(Icons.location_on_outlined),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 20),

                    // 3. Ish tartibi va Davomat jadvali
                    _buildSectionHeader('Ish va Tushlik vaqti (Davomat sozlamalari)'),
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: isDark ? const Color(0xFF1E293B) : Colors.white,
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(
                          color: isDark ? Colors.white.withOpacity(0.06) : Colors.grey.withOpacity(0.14),
                        ),
                      ),
                      child: Column(
                        children: [
                          Row(
                            children: [
                              Expanded(
                                child: InkWell(
                                  onTap: () => _selectTime(_workStartController),
                                  borderRadius: BorderRadius.circular(12),
                                  child: AbsorbPointer(
                                    child: TextFormField(
                                      controller: _workStartController,
                                      decoration: const InputDecoration(
                                        labelText: 'Ish boshlanishi',
                                        prefixIcon: Icon(Icons.alarm_on_rounded, color: AppConstants.successGreen),
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: InkWell(
                                  onTap: () => _selectTime(_workEndController),
                                  borderRadius: BorderRadius.circular(12),
                                  child: AbsorbPointer(
                                    child: TextFormField(
                                      controller: _workEndController,
                                      decoration: const InputDecoration(
                                        labelText: 'Ish tugashi',
                                        prefixIcon: Icon(Icons.alarm_off_rounded, color: AppConstants.dangerRed),
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 14),
                          Row(
                            children: [
                              Expanded(
                                child: InkWell(
                                  onTap: () => _selectTime(_lunchStartController),
                                  borderRadius: BorderRadius.circular(12),
                                  child: AbsorbPointer(
                                    child: TextFormField(
                                      controller: _lunchStartController,
                                      decoration: const InputDecoration(
                                        labelText: 'Tushlik boshlanishi',
                                        prefixIcon: Icon(Icons.restaurant_rounded, color: AppConstants.warningOrange),
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: InkWell(
                                  onTap: () => _selectTime(_lunchEndController),
                                  borderRadius: BorderRadius.circular(12),
                                  child: AbsorbPointer(
                                    child: TextFormField(
                                      controller: _lunchEndController,
                                      decoration: const InputDecoration(
                                        labelText: 'Tushlik tugashi',
                                        prefixIcon: Icon(Icons.done_all_rounded, color: AppConstants.primaryBlue),
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 20),

                    // 4. Qo'shimcha izoh
                    _buildSectionHeader('Faoliyat sohasi va Qo‘shimcha ma’lumot'),
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: isDark ? const Color(0xFF1E293B) : Colors.white,
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(
                          color: isDark ? Colors.white.withOpacity(0.06) : Colors.grey.withOpacity(0.14),
                        ),
                      ),
                      child: TextFormField(
                        controller: _notesController,
                        maxLines: 3,
                        decoration: const InputDecoration(
                          hintText: 'Kompaniya haqida qisqacha ma’lumot, tarmoq va xususiyatlar...',
                          prefixIcon: Icon(Icons.notes_rounded),
                        ),
                      ),
                    ),
                    const SizedBox(height: 28),

                    // Saqlash tugmasi
                    SizedBox(
                      width: double.infinity,
                      height: 52,
                      child: ElevatedButton(
                        onPressed: _isSaving ? null : _handleSave,
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppConstants.primaryBlue,
                          foregroundColor: Colors.white,
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                          elevation: 3,
                        ),
                        child: _isSaving
                            ? const SizedBox(
                                width: 24,
                                height: 24,
                                child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5),
                              )
                            : const Row(
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  Icon(Icons.save_rounded, size: 20),
                                  SizedBox(width: 8),
                                  Text(
                                    'Kompaniya ma’lumotlarini saqlash',
                                    style: TextStyle(fontWeight: FontWeight.w800, fontSize: 15),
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
        style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13, letterSpacing: -0.2),
      ),
    );
  }
}
