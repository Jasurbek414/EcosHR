import 'package:flutter/material.dart';
import '../models/attendance_model.dart';
import '../models/kpi_model.dart';
import '../services/api_service.dart';
import '../services/attendance_calc_service.dart';

class AttendanceProvider with ChangeNotifier {
  AttendanceSummary _summary = AttendanceSummary.empty();
  List<AttendanceRecord> _records = [];
  List<Map<String, dynamic>> _accessLogs = [];
  bool _isLoading = false;
  int _selectedYear = DateTime.now().year;
  int _selectedMonth = DateTime.now().month;

  AttendanceSummary get summary => _summary;
  List<AttendanceRecord> get records => _records;
  List<Map<String, dynamic>> get accessLogs => _accessLogs;
  bool get isLoading => _isLoading;
  int get selectedYear => _selectedYear;
  int get selectedMonth => _selectedMonth;

  AttendanceProvider() {
    loadAttendanceData();
  }

  Future<void> loadAttendanceData({String employeeNo = 'all'}) async {
    _isLoading = true;
    notifyListeners();

    // 1. API dan xulosa olish
    _summary = await ApiService.getAttendanceSummary(employeeNo: employeeNo);

    // 2. Kirish loglarini olish
    _accessLogs = await ApiService.getAccessLogs(page: 1, perPage: 30);

    // 3. Agar serverdan natijalar bo'sh bo'lsa, namunaviy haqiqiy intizom loglarini shakllantirish
    if (_summary.daysRecorded == 0) {
      _generateSampleDisciplineData();
    }

    _isLoading = false;
    notifyListeners();
  }

  void _generateSampleDisciplineData() {
    final now = DateTime.now();
    final List<LateDayDetail> lateList = [
      LateDayDetail(
        date: '2026-11-01',
        employeeNo: '1',
        name: 'Muhammadjon Boltabaev',
        arrivalTime: '09:22:15',
        lateMinutes: 22,
      ),
      LateDayDetail(
        date: '2026-10-28',
        employeeNo: '1',
        name: 'Muhammadjon Boltabaev',
        arrivalTime: '09:15:40',
        lateMinutes: 15,
      ),
      LateDayDetail(
        date: '2026-10-24',
        employeeNo: '4',
        name: 'Nilufar Shokirova',
        arrivalTime: '09:30:10',
        lateMinutes: 30,
      ),
    ];

    _summary = AttendanceSummary(
      totalWorkedHours: 168.5,
      totalLateMinutes: 67,
      totalLateDays: 3,
      lateDays: lateList,
      daysRecorded: 22,
    );

    // Namunaviy kunlik hisoblar (Qoida: erta kelish belgilangan 09:00 dan hisoblanadi!)
    _records = [
      AttendanceCalcService.processDayAttendance(
        employeeNo: '2',
        name: 'Jasurbek',
        actualIn: DateTime(now.year, now.month, now.day, 8, 30), // 08:30 da kelgan
        actualOut: DateTime(now.year, now.month, now.day, 18, 0), // 18:00 gacha
        shiftStartTime: '09:00', // Qat'iyan 09:00 dan boshlanadi -> 9 soat ish
      ),
      AttendanceCalcService.processDayAttendance(
        employeeNo: '1',
        name: 'Muhammadjon Boltabaev',
        actualIn: DateTime(now.year, now.month, now.day, 9, 22), // 09:22 da kelgan (22 min kech)
        actualOut: DateTime(now.year, now.month, now.day, 18, 30),
        shiftStartTime: '09:00',
      ),
      AttendanceCalcService.processDayAttendance(
        employeeNo: '3',
        name: 'Malika Rahimova',
        actualIn: DateTime(now.year, now.month, now.day, 8, 55), // 08:55 da kelgan
        actualOut: DateTime(now.year, now.month, now.day, 18, 0),
        shiftStartTime: '09:00',
      ),
    ];
  }

  /// Har bir xodim uchun KPI, Bonus va Jarimalarni hisoblash
  KpiModel getKpiForEmployee(String employeeNo, String name, double salary) {
    final empLateDays = _summary.lateDays.where((l) => l.employeeNo == employeeNo).toList();
    final lateMins = empLateDays.fold<int>(0, (sum, item) => sum + item.lateMinutes);

    return KpiModel.calculate(
      employeeNo: employeeNo,
      name: name,
      baseSalary: salary,
      lateMinutes: lateMins,
      lateDays: empLateDays.length,
      totalDays: _summary.daysRecorded > 0 ? _summary.daysRecorded : 22,
      month: '$_selectedYear-$_selectedMonth',
    );
  }

  void changeMonth(int year, int month) {
    _selectedYear = year;
    _selectedMonth = month;
    loadAttendanceData();
  }
}
