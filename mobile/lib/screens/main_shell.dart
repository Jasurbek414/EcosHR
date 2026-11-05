import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../widgets/floating_bottom_bar.dart';
import '../widgets/app_drawer.dart';
import '../providers/auth_provider.dart';
import '../services/notification_service.dart';
import 'auth/login_screen.dart';
import 'home/dashboard_screen.dart';
import 'employees/employee_list_screen.dart';
import 'attendance/attendance_screen.dart';
import 'profile/profile_screen.dart';

class MainShell extends StatefulWidget {
  const MainShell({Key? key}) : super(key: key);

  static final GlobalKey<ScaffoldState> scaffoldKey = GlobalKey<ScaffoldState>();

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  int _currentIndex = 0;
  bool _isDrawerOpen = false;

  final List<Widget> _screens = const [
    DashboardScreen(),
    EmployeeListScreen(),
    AttendanceScreen(),
    ProfileScreen(),
  ];

  @override
  void initState() {
    super.initState();
    // Avtomatik bildirishnomalar va monitoring tizimini ishga tushirish
    NotificationService().startAutoSync();
  }

  @override
  void dispose() {
    NotificationService().stopAutoSync();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final auth = Provider.of<AuthProvider>(context);

    // Agar tizimdan chiqilgan bo'lsa, avtomatik ravishda LoginScreen ga o'tkazish
    if (!auth.isAuthenticated) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) {
          Navigator.of(context, rootNavigator: true).pushAndRemoveUntil(
            MaterialPageRoute(builder: (_) => const LoginScreen()),
            (route) => false,
          );
        }
      });
    }

    return Scaffold(
      key: MainShell.scaffoldKey,
      drawer: const AppDrawer(),
      onDrawerChanged: (isOpen) {
        setState(() => _isDrawerOpen = isOpen);
      },
      body: Stack(
        children: [
          // 4 ta asosiy ekran (IndexedStack orqali sahifa holatini saqlash)
          IndexedStack(
            index: _currentIndex,
            children: _screens,
          ),

          // Sidebar ochilganda menubar butunlay yo'qoladi
          if (!_isDrawerOpen)
            Positioned(
              left: 0,
              right: 0,
              bottom: 0,
              child: FloatingBottomBar(
                currentIndex: _currentIndex,
                onTap: (index) {
                  setState(() => _currentIndex = index);
                },
              ),
            ),
        ],
      ),
    );
  }
}
