import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../config/app_constants.dart';
import '../../l10n/app_localizations.dart';
import '../../models/device_model.dart';
import '../../providers/device_provider.dart';
import '../../providers/auth_provider.dart';
import 'faceid_guide_screen.dart';

class FaceIdStatusScreen extends StatefulWidget {
  const FaceIdStatusScreen({Key? key}) : super(key: key);

  @override
  State<FaceIdStatusScreen> createState() => _FaceIdStatusScreenState();
}

class _FaceIdStatusScreenState extends State<FaceIdStatusScreen> {
  void _showModeDialog(BuildContext context, DeviceModel dev) {
    final devProv = Provider.of<DeviceProvider>(context, listen: false);
    final isDark = Theme.of(context).brightness == Brightness.dark;

    showModalBottomSheet(
      context: context,
      backgroundColor: isDark ? const Color(0xFF0F172A) : Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) {
        return Padding(
          padding: const EdgeInsets.fromLTRB(20, 20, 20, 32),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Ishlash Rejimini Sozlash',
                        style: TextStyle(fontWeight: FontWeight.w800, fontSize: 18),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        dev.deviceName,
                        style: TextStyle(fontSize: 12, color: isDark ? Colors.white60 : Colors.black54),
                      ),
                    ],
                  ),
                  IconButton(
                    icon: const Icon(Icons.close_rounded),
                    onPressed: () => Navigator.pop(ctx),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              _buildModeOption(
                ctx,
                title: 'Kirish va Chiqish (Universal)',
                subtitle: '1 ta Face ID o‘rnatilgan holatlar uchun. Xodimlar kirishda ham, chiqishda ham ushbu terminaldan o‘tadi.',
                icon: Icons.sync_alt_rounded,
                color: const Color(0xFF2563EB),
                isSelected: dev.directionMode == 'both',
                onTap: () async {
                  Navigator.pop(ctx);
                  await devProv.setDeviceMode(dev.id, 'both');
                  if (mounted) _showToast("Rejim 'Kirish va Chiqish (Universal)' ga o‘zgartirildi");
                },
              ),
              const SizedBox(height: 10),
              _buildModeOption(
                ctx,
                title: 'Faqat Kirish (Entry Only)',
                subtitle: 'Alohida kirish turniketi uchun. Terminal faqat ishga kelishni (keldi) qayd etadi.',
                icon: Icons.login_rounded,
                color: const Color(0xFF10B981),
                isSelected: dev.directionMode == 'entry',
                onTap: () async {
                  Navigator.pop(ctx);
                  await devProv.setDeviceMode(dev.id, 'entry');
                  if (mounted) _showToast("Rejim 'Faqat Kirish' ga o‘zgartirildi");
                },
              ),
              const SizedBox(height: 10),
              _buildModeOption(
                ctx,
                title: 'Faqat Chiqish (Exit Only)',
                subtitle: 'Alohida chiqish turniketi uchun. Terminal faqat ishdan ketishni (ketdi) qayd etadi.',
                icon: Icons.logout_rounded,
                color: const Color(0xFFF59E0B),
                isSelected: dev.directionMode == 'exit',
                onTap: () async {
                  Navigator.pop(ctx);
                  await devProv.setDeviceMode(dev.id, 'exit');
                  if (mounted) _showToast("Rejim 'Faqat Chiqish' ga o‘zgartirildi");
                },
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildModeOption(
    BuildContext context, {
    required String title,
    required String subtitle,
    required IconData icon,
    required Color color,
    required bool isSelected,
    required VoidCallback onTap,
  }) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: isSelected
              ? color.withOpacity(isDark ? 0.2 : 0.1)
              : (isDark ? Colors.white.withOpacity(0.04) : const Color(0xFFF8FAFC)),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: isSelected ? color : (isDark ? Colors.white12 : Colors.grey.shade200),
            width: isSelected ? 1.8 : 1,
          ),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: color.withOpacity(0.15),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(icon, color: color, size: 22),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: TextStyle(
                      fontWeight: FontWeight.w700,
                      fontSize: 14,
                      color: isSelected ? color : null,
                    ),
                  ),
                  const SizedBox(height: 3),
                  Text(
                    subtitle,
                    style: TextStyle(
                      fontSize: 11.5,
                      color: isDark ? Colors.white60 : Colors.black54,
                    ),
                  ),
                ],
              ),
            ),
            if (isSelected)
              Icon(Icons.check_circle_rounded, color: color, size: 22),
          ],
        ),
      ),
    );
  }

  void _showAddDeviceDialog(BuildContext context) {
    final devProv = Provider.of<DeviceProvider>(context, listen: false);
    final nameCtrl = TextEditingController();
    final locationCtrl = TextEditingController();
    final ipCtrl = TextEditingController(text: '192.168.23.');
    String selectedMode = 'both';
    final isDark = Theme.of(context).brightness == Brightness.dark;

    showDialog(
      context: context,
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setModalState) {
            return AlertDialog(
              backgroundColor: isDark ? const Color(0xFF0F172A) : Colors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
              title: const Row(
                children: [
                  Icon(Icons.add_to_queue_rounded, color: AppConstants.primaryBlue),
                  SizedBox(width: 10),
                  Text('Yangi Face ID Qo‘shish', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 17)),
                ],
              ),
              content: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    TextField(
                      controller: nameCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Qurilma nomi (masalan: 2-Qavat Turniket)',
                        prefixIcon: Icon(Icons.badge_rounded, size: 20),
                      ),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: locationCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Joylashuv (masalan: Orqa kirish)',
                        prefixIcon: Icon(Icons.location_on_rounded, size: 20),
                      ),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: ipCtrl,
                      decoration: const InputDecoration(
                        labelText: 'IP Manzil (Terminal IP)',
                        prefixIcon: Icon(Icons.settings_ethernet_rounded, size: 20),
                      ),
                    ),
                    const SizedBox(height: 16),
                    const Align(
                      alignment: Alignment.centerLeft,
                      child: Text('Ishlash rejimi:', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                    ),
                    const SizedBox(height: 8),
                    DropdownButtonFormField<String>(
                      value: selectedMode,
                      items: const [
                        DropdownMenuItem(value: 'both', child: Text('🔄 Kirish va Chiqish (Universal)')),
                        DropdownMenuItem(value: 'entry', child: Text('➡️ Faqat Kirish turniketi')),
                        DropdownMenuItem(value: 'exit', child: Text('⬅️ Faqat Chiqish turniketi')),
                      ],
                      onChanged: (val) {
                        if (val != null) setModalState(() => selectedMode = val);
                      },
                      decoration: const InputDecoration(border: OutlineInputBorder()),
                    ),
                  ],
                ),
              ),
              actions: [
                TextButton(
                  onPressed: () => Navigator.pop(ctx),
                  child: const Text('Bekor qilish'),
                ),
                ElevatedButton(
                  onPressed: () async {
                    if (nameCtrl.text.trim().isEmpty) return;
                    Navigator.pop(ctx);
                    await devProv.addNewDevice({
                      'name': nameCtrl.text.trim(),
                      'location': locationCtrl.text.trim(),
                      'ipAddress': ipCtrl.text.trim(),
                      'direction_mode': selectedMode,
                      'model': 'Hikvision DS-K1T341AM',
                    });
                    if (mounted) _showToast("Yangi Face ID terminal qo'shildi!");
                  },
                  child: const Text('Qo‘shish'),
                ),
              ],
            );
          },
        );
      },
    );
  }

  void _showEditDeviceDialog(BuildContext context, DeviceModel dev) {
    final devProv = Provider.of<DeviceProvider>(context, listen: false);
    final nameCtrl = TextEditingController(text: dev.deviceName);
    final locationCtrl = TextEditingController(text: dev.location);
    final ipCtrl = TextEditingController(text: dev.ipAddress);
    String selectedMode = dev.directionMode;
    final isDark = Theme.of(context).brightness == Brightness.dark;

    showDialog(
      context: context,
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setModalState) {
            return AlertDialog(
              backgroundColor: isDark ? const Color(0xFF0F172A) : Colors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
              title: const Row(
                children: [
                  Icon(Icons.edit_note_rounded, color: AppConstants.primaryBlue, size: 26),
                  SizedBox(width: 10),
                  Text('Terminalni Tahrirlash', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 17)),
                ],
              ),
              content: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    TextField(
                      controller: nameCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Qurilma nomi',
                        prefixIcon: Icon(Icons.badge_rounded, size: 20),
                      ),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: locationCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Joylashuv',
                        prefixIcon: Icon(Icons.location_on_rounded, size: 20),
                      ),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: ipCtrl,
                      decoration: const InputDecoration(
                        labelText: 'IP Manzil',
                        prefixIcon: Icon(Icons.settings_ethernet_rounded, size: 20),
                      ),
                    ),
                    const SizedBox(height: 16),
                    const Align(
                      alignment: Alignment.centerLeft,
                      child: Text('Ishlash rejimi:', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                    ),
                    const SizedBox(height: 8),
                    DropdownButtonFormField<String>(
                      value: selectedMode,
                      items: const [
                        DropdownMenuItem(value: 'both', child: Text('🔄 Kirish va Chiqish (Universal)')),
                        DropdownMenuItem(value: 'entry', child: Text('➡️ Faqat Kirish turniketi')),
                        DropdownMenuItem(value: 'exit', child: Text('⬅️ Faqat Chiqish turniketi')),
                      ],
                      onChanged: (val) {
                        if (val != null) setModalState(() => selectedMode = val);
                      },
                      decoration: const InputDecoration(border: OutlineInputBorder()),
                    ),
                  ],
                ),
              ),
              actions: [
                TextButton(
                  onPressed: () => Navigator.pop(ctx),
                  child: const Text('Bekor qilish'),
                ),
                ElevatedButton(
                  onPressed: () async {
                    if (nameCtrl.text.trim().isEmpty) return;
                    Navigator.pop(ctx);
                    await devProv.updateDevice(dev.id, {
                      'name': nameCtrl.text.trim(),
                      'location': locationCtrl.text.trim(),
                      'ipAddress': ipCtrl.text.trim(),
                      'direction_mode': selectedMode,
                    });
                    if (mounted) _showToast("Qurilma ma'lumotlari yangilandi!");
                  },
                  child: const Text('Saqlash'),
                ),
              ],
            );
          },
        );
      },
    );
  }

  void _confirmDeleteDevice(BuildContext context, DeviceModel dev) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final devProv = Provider.of<DeviceProvider>(context, listen: false);

    showDialog(
      context: context,
      builder: (ctx) {
        return AlertDialog(
          backgroundColor: isDark ? const Color(0xFF0F172A) : Colors.white,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
          title: const Row(
            children: [
              Icon(Icons.warning_amber_rounded, color: Color(0xFFEF4444), size: 26),
              SizedBox(width: 10),
              Text("Qurilmani O‘chirish", style: TextStyle(fontWeight: FontWeight.w800, fontSize: 17)),
            ],
          ),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              RichText(
                text: TextSpan(
                  style: TextStyle(
                    fontSize: 14,
                    height: 1.4,
                    color: isDark ? Colors.white : const Color(0xFF0F172A),
                  ),
                  children: [
                    const TextSpan(text: "Haqiqatan ham «"),
                    TextSpan(
                      text: dev.deviceName,
                      style: const TextStyle(fontWeight: FontWeight.w800, color: Color(0xFFEF4444)),
                    ),
                    const TextSpan(text: "» terminalini tizimdan o‘chirmoqchimisiz?"),
                  ],
                ),
              ),
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: const Color(0xFFEF4444).withOpacity(0.08),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: const Color(0xFFEF4444).withOpacity(0.2)),
                ),
                child: const Row(
                  children: [
                    Icon(Icons.info_outline_rounded, color: Color(0xFFEF4444), size: 18),
                    SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        "Terminal o‘chirilsa, uning server bilan ulanishi to‘xtatiladi. Xohlasangiz keyinchalik qayta qo‘shishingiz mumkin.",
                        style: TextStyle(fontSize: 11.5, color: Color(0xFFEF4444)),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: const Text('Bekor qilish'),
            ),
            ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFFEF4444),
                foregroundColor: Colors.white,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
              onPressed: () async {
                Navigator.pop(ctx);
                _showToast("«${dev.deviceName}» o‘chirilmoqda...");
                final ok = await devProv.removeDevice(dev.id);
                if (mounted) {
                  if (ok) {
                    _showToast("Terminal muvaffaqiyatli o‘chirildi");
                  } else {
                    _showToast("Xatolik: Terminalni o‘chirib bo‘lmadi");
                  }
                }
              },
              child: const Text("Ha, o‘chirish", style: TextStyle(fontWeight: FontWeight.w700)),
            ),
          ],
        );
      },
    );
  }

  void _showToast(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message, style: const TextStyle(fontWeight: FontWeight.w600)),
        backgroundColor: const Color(0xFF1E293B),
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        margin: const EdgeInsets.all(16),
        duration: const Duration(seconds: 2),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final devProv = Provider.of<DeviceProvider>(context);
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final devices = devProv.devices;

    return Scaffold(
      appBar: AppBar(
        title: const Text(
          'Face ID Terminallari',
          style: TextStyle(fontWeight: FontWeight.w800),
        ),
        actions: [
          IconButton(
            tooltip: 'Yangi Face ID qo‘shish',
            icon: const Icon(Icons.add_circle_outline_rounded, color: AppConstants.primaryBlue),
            onPressed: () => _showAddDeviceDialog(context),
          ),
          IconButton(
            tooltip: 'Yangilash',
            icon: devProv.isChecking
                ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2))
                : const Icon(Icons.refresh_rounded),
            onPressed: () => devProv.checkDeviceStatus(),
          ),
          IconButton(
            tooltip: l10n.text('drawer_faceid_guide'),
            icon: const Icon(Icons.help_outline_rounded, color: AppConstants.primaryBlue),
            onPressed: () {
              Navigator.push(context, MaterialPageRoute(builder: (_) => const FaceIdGuideScreen()));
            },
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () => devProv.checkDeviceStatus(),
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 40),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // 1. STATISTIKA KARTASI (Ixcham Dashboard)
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [Color(0xFF1E3A8A), Color(0xFF2563EB), Color(0xFF3B82F6)],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(20),
                  boxShadow: [
                    BoxShadow(
                      color: const Color(0xFF2563EB).withOpacity(0.3),
                      blurRadius: 18,
                      offset: const Offset(0, 6),
                    ),
                  ],
                ),
                child: Column(
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Biometrik Monitoring Tizimi',
                              style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w800),
                            ),
                            const SizedBox(height: 3),
                            Text(
                              'Hikvision ISUP 5.0 (Ehome) Real-vaqt tarmog‘i',
                              style: TextStyle(color: Colors.white.withOpacity(0.85), fontSize: 11.5),
                            ),
                          ],
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                          decoration: BoxDecoration(
                            color: Colors.white.withOpacity(0.2),
                            borderRadius: BorderRadius.circular(20),
                          ),
                          child: Row(
                            children: [
                              Container(
                                width: 8,
                                height: 8,
                                decoration: BoxDecoration(
                                  color: devProv.onlineCount > 0 ? const Color(0xFF10B981) : const Color(0xFFEF4444),
                                  shape: BoxShape.circle,
                                ),
                              ),
                              const SizedBox(width: 6),
                              Text(
                                '${devProv.onlineCount}/${devProv.totalCount} Faol',
                                style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w700),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    Row(
                      children: [
                        _buildStatPill('Jami Terminallar', '${devProv.totalCount} ta', Icons.devices_rounded),
                        const SizedBox(width: 8),
                        _buildStatPill('Tarmoq holati', devProv.onlineCount > 0 ? 'Onlayn' : 'Oflayn', Icons.wifi_tethering_rounded),
                        const SizedBox(width: 8),
                        _buildStatPill('Protokol', 'ISUP 5.0', Icons.security_rounded),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 14),

              // 2. TUSHUNTIRISH / YORDAMCHI MASLAHAT
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                decoration: BoxDecoration(
                  color: isDark ? const Color(0xFF1E293B) : const Color(0xFFF1F5F9),
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(
                    color: isDark ? Colors.white10 : const Color(0xFFE2E8F0),
                  ),
                ),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Icon(Icons.info_outline_rounded, color: AppConstants.primaryBlue, size: 20),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        "Kompaniyada 1 ta Face ID bo‘lsa ham, u Universal (Kirish va Chiqish) rejimida 2 tomonlama to‘liq ishlaydi. Alohida eshiklar bo‘lsa, rejimini mos ravishda sozlang.",
                        style: TextStyle(
                          fontSize: 11.5,
                          height: 1.35,
                          color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF475569),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 18),

              // 3. Sarlavha & Yangi qurilma tugmasi
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Ulangan Face ID Terminallari',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800),
                  ),
                  TextButton.icon(
                    onPressed: () => _showAddDeviceDialog(context),
                    icon: const Icon(Icons.add_rounded, size: 18),
                    label: const Text('Qo‘shish', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                  ),
                ],
              ),
              const SizedBox(height: 8),

              // 4. QURILMALAR RO'YXATI (Cards) yoki Bo'sh holat (Empty State)
              if (devices.isEmpty)
                _buildEmptyDevicesCard(context, isDark)
              else
                ListView.separated(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  itemCount: devices.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 14),
                  itemBuilder: (context, index) {
                    final dev = devices[index];
                    return _buildDeviceCard(context, dev, isDark);
                  },
                ),

              const SizedBox(height: 20),

              // 5. QO'LLANMA TUGMASI
              InkWell(
                onTap: () {
                  Navigator.push(context, MaterialPageRoute(builder: (_) => const FaceIdGuideScreen()));
                },
                borderRadius: BorderRadius.circular(18),
                child: Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: isDark ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(
                      color: isDark ? Colors.white12 : const Color(0xFFE2E8F0),
                    ),
                  ),
                  child: Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: AppConstants.primaryBlue.withOpacity(0.12),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: const Icon(Icons.menu_book_rounded, color: AppConstants.primaryBlue, size: 24),
                      ),
                      const SizedBox(width: 14),
                      const Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Face ID Sozlash va Integratsiya Qo‘llanmasi',
                              style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13.5),
                            ),
                            SizedBox(height: 2),
                            Text(
                              'Terminalga server IP va ISUP kalitini kiritish bo‘yicha qo‘llanma',
                              style: TextStyle(fontSize: 11, color: Colors.grey),
                            ),
                          ],
                        ),
                      ),
                      const Icon(Icons.arrow_forward_ios_rounded, size: 14, color: Colors.grey),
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

  Widget _buildStatPill(String label, String value, IconData icon) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
        decoration: BoxDecoration(
          color: Colors.white.withOpacity(0.14),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Row(
          children: [
            Icon(icon, color: Colors.white, size: 16),
            const SizedBox(width: 6),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    label,
                    style: TextStyle(color: Colors.white.withOpacity(0.7), fontSize: 9.5),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  Text(
                    value,
                    style: const TextStyle(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w800),
                    maxLines: 1,
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDeviceCard(BuildContext context, DeviceModel dev, bool isDark) {
    final devProv = Provider.of<DeviceProvider>(context, listen: false);

    Color modeColor;
    IconData modeIcon;
    switch (dev.directionMode) {
      case 'entry':
        modeColor = const Color(0xFF10B981);
        modeIcon = Icons.login_rounded;
        break;
      case 'exit':
        modeColor = const Color(0xFFF59E0B);
        modeIcon = Icons.logout_rounded;
        break;
      case 'both':
      default:
        modeColor = const Color(0xFF2563EB);
        modeIcon = Icons.sync_alt_rounded;
        break;
    }

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF0F172A) : Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(
          color: dev.isOnline
              ? const Color(0xFF10B981).withOpacity(0.4)
              : (isDark ? Colors.white12 : Colors.grey.shade200),
          width: dev.isOnline ? 1.4 : 1,
        ),
        boxShadow: [
          BoxShadow(
            color: isDark ? Colors.black26 : Colors.black.withOpacity(0.04),
            blurRadius: 14,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header: Nomi, Joylashuv va Holat
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: (dev.isOnline ? const Color(0xFF10B981) : const Color(0xFFEF4444)).withOpacity(0.12),
                  borderRadius: BorderRadius.circular(14),
                ),
                child: Icon(
                  dev.isOnline ? Icons.videocam_rounded : Icons.videocam_off_rounded,
                  color: dev.isOnline ? const Color(0xFF10B981) : const Color(0xFFEF4444),
                  size: 24,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      dev.deviceName,
                      style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15),
                    ),
                    const SizedBox(height: 2),
                    Row(
                      children: [
                        const Icon(Icons.location_on_rounded, size: 13, color: Colors.grey),
                        const SizedBox(width: 3),
                        Text(
                          dev.location,
                          style: const TextStyle(fontSize: 12, color: Colors.grey),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              // Onlayn / Oflayn chip va Menyusi
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: (dev.isOnline ? const Color(0xFF10B981) : const Color(0xFFEF4444)).withOpacity(0.12),
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(
                        color: (dev.isOnline ? const Color(0xFF10B981) : const Color(0xFFEF4444)).withOpacity(0.4),
                      ),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Container(
                          width: 7,
                          height: 7,
                          decoration: BoxDecoration(
                            color: dev.isOnline ? const Color(0xFF10B981) : const Color(0xFFEF4444),
                            shape: BoxShape.circle,
                          ),
                        ),
                        const SizedBox(width: 5),
                        Text(
                          dev.isOnline ? 'Onlayn' : 'Oflayn',
                          style: TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            color: dev.isOnline ? const Color(0xFF10B981) : const Color(0xFFEF4444),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 2),
                  PopupMenuButton<String>(
                    icon: Icon(Icons.more_vert_rounded, color: isDark ? Colors.white70 : Colors.black54, size: 20),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                    color: isDark ? const Color(0xFF1E293B) : Colors.white,
                    onSelected: (val) {
                      if (val == 'edit') {
                        _showEditDeviceDialog(context, dev);
                      } else if (val == 'mode') {
                        _showModeDialog(context, dev);
                      } else if (val == 'delete') {
                        _confirmDeleteDevice(context, dev);
                      }
                    },
                    itemBuilder: (ctx) => [
                      const PopupMenuItem(
                        value: 'edit',
                        child: Row(
                          children: [
                            Icon(Icons.edit_outlined, size: 18, color: AppConstants.primaryBlue),
                            SizedBox(width: 10),
                            Text('Tahrirlash', style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                          ],
                        ),
                      ),
                      const PopupMenuItem(
                        value: 'mode',
                        child: Row(
                          children: [
                            Icon(Icons.tune_rounded, size: 18, color: AppConstants.accentIndigo),
                            SizedBox(width: 10),
                            Text('Rejimni sozlash', style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                          ],
                        ),
                      ),
                      const PopupMenuDivider(),
                      const PopupMenuItem(
                        value: 'delete',
                        child: Row(
                          children: [
                            Icon(Icons.delete_outline_rounded, size: 18, color: Color(0xFFEF4444)),
                            SizedBox(width: 10),
                            Text("Qurilmani o‘chirish", style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13, color: Color(0xFFEF4444))),
                          ],
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 14),

          // REJIM KARTASI (Kirish / Chiqish / Universal)
          InkWell(
            onTap: () => _showModeDialog(context, dev),
            borderRadius: BorderRadius.circular(12),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
              decoration: BoxDecoration(
                color: modeColor.withOpacity(isDark ? 0.15 : 0.08),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: modeColor.withOpacity(0.3)),
              ),
              child: Row(
                children: [
                  Icon(modeIcon, color: modeColor, size: 18),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Rejim: ${dev.directionModeLabel}',
                          style: TextStyle(fontWeight: FontWeight.w800, fontSize: 12.5, color: modeColor),
                        ),
                        Text(
                          dev.directionMode == 'both'
                              ? 'Kirish va chiqish ikkalasi bitta qurilmadan o‘tadi'
                              : (dev.directionMode == 'entry' ? 'Faqat kirish (keldi) yoziladi' : 'Faqat chiqish (ketdi) yoziladi'),
                          style: TextStyle(fontSize: 10.5, color: isDark ? Colors.white60 : Colors.black54),
                        ),
                      ],
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: modeColor,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: const Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text('Sozlash', style: TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w700)),
                        SizedBox(width: 3),
                        Icon(Icons.tune_rounded, color: Colors.white, size: 12),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),

          // Texnik parametrlar
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            decoration: BoxDecoration(
              color: isDark ? Colors.white.withOpacity(0.03) : const Color(0xFFF8FAFC),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Column(
              children: [
                _buildParamRow('Model', dev.model),
                const SizedBox(height: 4),
                _buildParamRow('IP Manzil', dev.ipAddress),
                const SizedBox(height: 4),
                _buildParamRow('MAC', dev.macAddress),
                const SizedBox(height: 4),
                _buildParamRow('Protokol', dev.protocol),
              ],
            ),
          ),
          const SizedBox(height: 14),

          // Amal tugmalari (Eshikni ochish va Ping)
          Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: () async {
                    _showToast("Eshikni ochish buyrug‘i yuborilmoqda...");
                    final ok = await devProv.triggerOpenDoor(dev.id);
                    if (ok) _showToast("Eshik muvaffaqiyatli ochildi!");
                  },
                  icon: const Icon(Icons.meeting_room_rounded, size: 17),
                  label: const Text('Eshikni ochish', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5)),
                  style: OutlinedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 10),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: ElevatedButton.icon(
                  onPressed: () async {
                    _showToast("${dev.deviceName} aloqasi tekshirilmoqda...");
                    await devProv.pingSpecificDevice(dev.id);
                    _showToast("Aloqa holati yangilandi.");
                  },
                  icon: const Icon(Icons.refresh_rounded, size: 17),
                  label: const Text('Tekshirish', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5)),
                  style: ElevatedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 10),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          const Divider(height: 1),
          const SizedBox(height: 4),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              TextButton.icon(
                onPressed: () => _showEditDeviceDialog(context, dev),
                icon: const Icon(Icons.edit_outlined, size: 16, color: AppConstants.primaryBlue),
                label: const Text('Tahrirlash', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppConstants.primaryBlue)),
              ),
              TextButton.icon(
                onPressed: () => _confirmDeleteDevice(context, dev),
                icon: const Icon(Icons.delete_outline_rounded, size: 16, color: Color(0xFFEF4444)),
                label: const Text("Qurilmani o‘chirish", style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Color(0xFFEF4444))),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildEmptyDevicesCard(BuildContext context, bool isDark) {
    final authProv = Provider.of<AuthProvider>(context, listen: false);
    final user = authProv.currentUser;
    final compDomain = user?.domain ?? 'kompaniya';

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(22),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF0F172A) : Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(
          color: isDark ? Colors.white12 : Colors.grey.shade200,
        ),
        boxShadow: [
          BoxShadow(
            color: isDark ? Colors.black26 : Colors.black.withOpacity(0.04),
            blurRadius: 14,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppConstants.primaryBlue.withOpacity(0.1),
              shape: BoxShape.circle,
            ),
            child: const Icon(
              Icons.videocam_off_rounded,
              color: AppConstants.primaryBlue,
              size: 40,
            ),
          ),
          const SizedBox(height: 14),
          const Text(
            'Hozircha Face ID terminal ulanmagan',
            style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 6),
          Text(
            '«$compDomain» kompaniyangiz uchun alohida Face ID qurilmasi biriktirilmagan. Terminalni serverga ulash uchun quyidagi ma‘lumotlardan foydalaning:',
            style: TextStyle(
              fontSize: 12.5,
              height: 1.4,
              color: isDark ? Colors.white60 : Colors.black54,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 16),
          // ISUP ulash parametrlari
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: isDark ? const Color(0xFF1E293B) : const Color(0xFFF8FAFC),
              borderRadius: BorderRadius.circular(14),
              border: Border.all(
                color: isDark ? Colors.white10 : const Color(0xFFE2E8F0),
              ),
            ),
            child: Column(
              children: [
                _buildParamRow('Server Manzili:', 'hr.ecos.uz'),
                const SizedBox(height: 8),
                _buildParamRow('ISUP 5.0 Port:', '7660'),
                const SizedBox(height: 8),
                _buildParamRow('Kompaniya ID:', compDomain),
                const SizedBox(height: 8),
                _buildParamRow('Protokol:', 'Hikvision ISUP 5.0 (EHome)'),
              ],
            ),
          ),
          const SizedBox(height: 18),
          ElevatedButton.icon(
            onPressed: () => _showAddDeviceDialog(context),
            icon: const Icon(Icons.add_rounded, size: 20),
            label: const Text(
              'Yangi Face ID Terminal Qo‘shish',
              style: TextStyle(fontWeight: FontWeight.w700),
            ),
            style: ElevatedButton.styleFrom(
              backgroundColor: AppConstants.primaryBlue,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildParamRow(String label, String value) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(label, style: const TextStyle(fontSize: 11.5, color: Colors.grey)),
        Text(value, style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600)),
      ],
    );
  }
}
