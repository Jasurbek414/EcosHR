import 'package:flutter/material.dart';
import '../../config/app_constants.dart';
import '../../services/api_service.dart';

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({Key? key}) : super(key: key);

  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  bool _isLoading = true;
  String _selectedFilter = 'all'; // all, warning, device, employee, other
  List<Map<String, dynamic>> _notifications = [];

  final List<Map<String, dynamic>> _fallbackNotifications = [
    {
      'id': 'fb-1',
      'title': 'Telegram Bot: @ecosHR_bot faol',
      'body': 'ecosHR Telegram boti to\'liq integratsiya qilindi va yangi bildirishnomalarni uzatmoqda.',
      'time': 'Hozir',
      'type': 'plan',
      'isRead': false,
    },
    {
      'id': 'fb-2',
      'title': 'Face ID terminali ulangan',
      'body': 'Asosiy kirish terminali (192.168.23.51) onlayn holatda va real-time integratsiya faol.',
      'time': '5 daqiqa oldin',
      'type': 'device',
      'isRead': false,
    },
    {
      'id': 'fb-3',
      'title': 'Kechikishlar monitoringi',
      'body': '09:00 dan keyingi barcha kechikishlar avtomatik tarzda jarima va intizomga qayd etiladi.',
      'time': 'Bugun, 09:01',
      'type': 'warning',
      'isRead': true,
    },
    {
      'id': 'fb-4',
      'title': 'Oylik tabel va vedomost',
      'body': 'Joriy oy uchun Excel tabel va maosh hisob-kitoblari yangilanmoqda.',
      'time': 'Kecha',
      'type': 'payroll',
      'isRead': true,
    },
  ];

  @override
  void initState() {
    super.initState();
    _fetchNotifications();
  }

  Future<void> _fetchNotifications() async {
    setState(() => _isLoading = true);
    try {
      final live = await ApiService.getNotifications();
      if (mounted) {
        setState(() {
          if (live.isNotEmpty) {
            _notifications = live;
          } else {
            _notifications = List.from(_fallbackNotifications);
          }
          _isLoading = false;
        });
      }
    } catch (_) {
      if (mounted) {
        setState(() {
          _notifications = List.from(_fallbackNotifications);
          _isLoading = false;
        });
      }
    }
  }

  void _markAllAsRead() {
    setState(() {
      for (var item in _notifications) {
        item['isRead'] = true;
      }
    });
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Barcha bildirishnomalar o‘qilgan deb belgilandi'),
        duration: Duration(seconds: 2),
      ),
    );
  }

  void _clearNotifications() {
    setState(() {
      _notifications.clear();
    });
  }

  List<Map<String, dynamic>> get _filteredList {
    if (_selectedFilter == 'all') return _notifications;
    return _notifications.where((n) {
      final type = n['type'] as String? ?? '';
      if (_selectedFilter == 'warning') return type == 'warning';
      if (_selectedFilter == 'device') return type == 'device';
      if (_selectedFilter == 'employee') return type == 'employee';
      return type != 'warning' && type != 'device' && type != 'employee';
    }).toList();
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final unreadCount = _notifications.where((n) => !(n['isRead'] as bool? ?? false)).length;

    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            const Text(
              'Bildirishnomalar',
              style: TextStyle(fontWeight: FontWeight.w800),
            ),
            if (unreadCount > 0) ...[
              const SizedBox(width: 8),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                decoration: BoxDecoration(
                  color: AppConstants.dangerRed,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(
                  '$unreadCount',
                  style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold),
                ),
              ),
            ],
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh_rounded),
            tooltip: 'Yangilash',
            onPressed: _fetchNotifications,
          ),
          if (_notifications.isNotEmpty)
            PopupMenuButton<String>(
              onSelected: (val) {
                if (val == 'read') _markAllAsRead();
                if (val == 'clear') _clearNotifications();
              },
              itemBuilder: (ctx) => [
                const PopupMenuItem(
                  value: 'read',
                  child: Row(
                    children: [
                      Icon(Icons.done_all_rounded, size: 18, color: AppConstants.primaryBlue),
                      SizedBox(width: 8),
                      Text('Barchasini o‘qilgan qilish'),
                    ],
                  ),
                ),
                const PopupMenuItem(
                  value: 'clear',
                  child: Row(
                    children: [
                      Icon(Icons.delete_outline_rounded, size: 18, color: AppConstants.dangerRed),
                      SizedBox(width: 8),
                      Text('Tozalash'),
                    ],
                  ),
                ),
              ],
            ),
        ],
      ),
      body: Column(
        children: [
          // Filter Tabs
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Row(
              children: [
                _buildFilterChip('all', 'Barchasi (${_notifications.length})', Icons.all_inbox_rounded),
                const SizedBox(width: 8),
                _buildFilterChip('warning', 'Kechikishlar', Icons.alarm_rounded),
                const SizedBox(width: 8),
                _buildFilterChip('device', 'Face ID', Icons.fingerprint_rounded),
                const SizedBox(width: 8),
                _buildFilterChip('employee', 'Arizalar', Icons.assignment_ind_rounded),
              ],
            ),
          ),
          const Divider(height: 1),

          Expanded(
            child: _isLoading
                ? const Center(child: CircularProgressIndicator())
                : RefreshIndicator(
                    onRefresh: _fetchNotifications,
                    child: _filteredList.isEmpty
                        ? ListView(
                            children: [
                              SizedBox(height: MediaQuery.of(context).size.height * 0.25),
                              Center(
                                child: Column(
                                  mainAxisAlignment: MainAxisAlignment.center,
                                  children: [
                                    Icon(
                                      Icons.notifications_off_outlined,
                                      size: 64,
                                      color: isDark ? Colors.white24 : Colors.grey.shade400,
                                    ),
                                    const SizedBox(height: 16),
                                    Text(
                                      'Bildirishnomalar yo‘q',
                                      style: TextStyle(
                                        fontSize: 16,
                                        fontWeight: FontWeight.w600,
                                        color: isDark ? Colors.grey.shade400 : Colors.grey.shade600,
                                      ),
                                    ),
                                    const SizedBox(height: 8),
                                    Text(
                                      'Yangi hodisalar yuz berganda bu yerda aks etadi',
                                      style: TextStyle(
                                        fontSize: 13,
                                        color: isDark ? Colors.grey.shade500 : Colors.grey.shade500,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          )
                        : ListView.separated(
                            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                            itemCount: _filteredList.length,
                            separatorBuilder: (ctx, i) => const SizedBox(height: 10),
                            itemBuilder: (ctx, index) {
                              final item = _filteredList[index];
                              final isRead = item['isRead'] as bool? ?? false;
                              final type = item['type'] as String? ?? 'info';

                              IconData icon;
                              Color color;
                              switch (type) {
                                case 'warning':
                                  icon = Icons.alarm_rounded;
                                  color = const Color(0xFFF59E0B);
                                  break;
                                case 'device':
                                  icon = Icons.fingerprint_rounded;
                                  color = const Color(0xFF10B981);
                                  break;
                                case 'employee':
                                  icon = Icons.assignment_ind_rounded;
                                  color = const Color(0xFF3B82F6);
                                  break;
                                case 'payroll':
                                  icon = Icons.receipt_long_rounded;
                                  color = const Color(0xFF8B5CF6);
                                  break;
                                case 'plan':
                                  icon = Icons.send_rounded;
                                  color = const Color(0xFF06B6D4);
                                  break;
                                default:
                                  icon = Icons.notifications_rounded;
                                  color = AppConstants.primaryBlue;
                              }

                              return InkWell(
                                onTap: () {
                                  setState(() {
                                    item['isRead'] = true;
                                  });
                                },
                                borderRadius: BorderRadius.circular(14),
                                child: Container(
                                  padding: const EdgeInsets.all(14),
                                  decoration: BoxDecoration(
                                    color: isDark
                                        ? (isRead ? AppConstants.darkCard : const Color(0xFF1E293B))
                                        : (isRead ? Colors.white : const Color(0xFFEFF6FF)),
                                    borderRadius: BorderRadius.circular(14),
                                    border: Border.all(
                                      color: isRead
                                          ? (isDark ? Colors.white10 : Colors.grey.shade200)
                                          : AppConstants.primaryBlue.withOpacity(0.35),
                                      width: isRead ? 1 : 1.5,
                                    ),
                                    boxShadow: [
                                      BoxShadow(
                                        color: Colors.black.withOpacity(isDark ? 0.2 : 0.03),
                                        blurRadius: 6,
                                        offset: const Offset(0, 2),
                                      ),
                                    ],
                                  ),
                                  child: Row(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Container(
                                        padding: const EdgeInsets.all(10),
                                        decoration: BoxDecoration(
                                          color: color.withOpacity(0.12),
                                          shape: BoxShape.circle,
                                        ),
                                        child: Icon(icon, color: color, size: 22),
                                      ),
                                      const SizedBox(width: 12),
                                      Expanded(
                                        child: Column(
                                          crossAxisAlignment: CrossAxisAlignment.start,
                                          children: [
                                            Row(
                                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                              children: [
                                                Expanded(
                                                  child: Text(
                                                    item['title'] ?? '',
                                                    style: TextStyle(
                                                      fontWeight: isRead ? FontWeight.w600 : FontWeight.w800,
                                                      fontSize: 14.5,
                                                      color: isDark ? Colors.white : Colors.black87,
                                                    ),
                                                  ),
                                                ),
                                                if (!isRead)
                                                  Container(
                                                    width: 8,
                                                    height: 8,
                                                    decoration: const BoxDecoration(
                                                      color: AppConstants.primaryBlue,
                                                      shape: BoxShape.circle,
                                                    ),
                                                  ),
                                              ],
                                            ),
                                            const SizedBox(height: 4),
                                            Text(
                                              item['body'] ?? '',
                                              style: TextStyle(
                                                fontSize: 13,
                                                color: isDark ? Colors.grey.shade300 : Colors.grey.shade700,
                                                height: 1.35,
                                              ),
                                            ),
                                            const SizedBox(height: 8),
                                            Row(
                                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                              children: [
                                                Text(
                                                  item['time'] ?? '',
                                                  style: TextStyle(
                                                    fontSize: 11.5,
                                                    color: isDark ? Colors.grey.shade500 : Colors.grey.shade500,
                                                    fontWeight: FontWeight.w500,
                                                  ),
                                                ),
                                                if (!isRead)
                                                  Text(
                                                    'Yangi',
                                                    style: TextStyle(
                                                      fontSize: 11,
                                                      fontWeight: FontWeight.w700,
                                                      color: AppConstants.primaryBlue,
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
                            },
                          ),
                  ),
          ),
        ],
      ),
    );
  }

  Widget _buildFilterChip(String value, String label, IconData icon) {
    final isSelected = _selectedFilter == value;
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return FilterChip(
      selected: isSelected,
      showCheckmark: false,
      avatar: Icon(
        icon,
        size: 16,
        color: isSelected ? Colors.white : (isDark ? Colors.grey.shade400 : Colors.grey.shade600),
      ),
      label: Text(
        label,
        style: TextStyle(
          fontSize: 12.5,
          fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
          color: isSelected ? Colors.white : (isDark ? Colors.grey.shade300 : Colors.grey.shade800),
        ),
      ),
      backgroundColor: isDark ? AppConstants.darkCard : Colors.grey.shade100,
      selectedColor: AppConstants.primaryBlue,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(20),
        side: BorderSide(
          color: isSelected ? AppConstants.primaryBlue : (isDark ? Colors.white10 : Colors.grey.shade300),
        ),
      ),
      onSelected: (_) {
        setState(() => _selectedFilter = value);
      },
    );
  }
}
