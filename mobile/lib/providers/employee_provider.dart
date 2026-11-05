import 'package:flutter/material.dart';
import '../models/employee_model.dart';
import '../services/api_service.dart';

class EmployeeProvider with ChangeNotifier {
  List<EmployeeModel> _employees = [];
  bool _isLoading = false;
  String _searchQuery = '';
  String _selectedDepartment = 'Barchasi';

  List<EmployeeModel> get employees {
    return _employees.where((e) {
      final matchesSearch = e.name.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          e.employeeNo.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          e.position.toLowerCase().contains(_searchQuery.toLowerCase());
      final matchesDept = _selectedDepartment == 'Barchasi' || e.department == _selectedDepartment;
      return matchesSearch && matchesDept;
    }).toList();
  }

  int get totalCount => _employees.length;
  bool get isLoading => _isLoading;
  String get searchQuery => _searchQuery;
  String get selectedDepartment => _selectedDepartment;

  EmployeeProvider() {
    fetchEmployees();
  }

  Future<void> fetchEmployees() async {
    _isLoading = true;
    notifyListeners();

    final list = await ApiService.getEmployees();
    if (list.isNotEmpty) {
      _employees = list;
    } else {
      // Mock / Default xodimlar ko'rsatish
      _employees = [
        EmployeeModel(
          id: 1,
          employeeNo: '1',
          name: 'Muhammadjon Boltabaev',
          department: 'Dasturlash va IT',
          position: 'Bosh Dasturchi & Team Lead',
          phone: '+998 90 987-65-43',
          salary: 15000000,
          shiftStart: '09:00',
          shiftEnd: '18:00',
          faceImage: 'static/uploads/faces/1.jpg',
          roleKey: 'ceo',
          username: 'ceo_boltabaev',
        ),
        EmployeeModel(
          id: 2,
          employeeNo: '2',
          name: 'Jasurbek',
          department: 'Dasturlash va IT',
          position: 'Senior Flutter Developer',
          phone: '+998 90 123-45-67',
          salary: 12000000,
          shiftStart: '09:00',
          shiftEnd: '18:00',
          roleKey: 'admin',
          username: 'jasurbek',
        ),
        EmployeeModel(
          id: 3,
          employeeNo: '3',
          name: 'Malika Rahimova',
          department: 'Inson Resurslari (HR)',
          position: 'Bosh HR Menejer',
          phone: '+998 91 234-56-78',
          salary: 8000000,
          shiftStart: '09:00',
          shiftEnd: '18:00',
          roleKey: 'hr',
          username: 'admin_malika',
        ),
        EmployeeModel(
          id: 4,
          employeeNo: '4',
          name: 'Nilufar Shokirova',
          department: 'Buxgalteriya va Moliya',
          position: 'Bosh Buxgalter',
          phone: '+998 93 345-67-89',
          salary: 9500000,
          shiftStart: '09:00',
          shiftEnd: '18:00',
          roleKey: 'accountant',
          username: 'buxgalter_nilufar',
        ),
      ];
    }

    _isLoading = false;
    notifyListeners();
  }

  void setSearchQuery(String query) {
    _searchQuery = query;
    notifyListeners();
  }

  void setSelectedDepartment(String dept) {
    _selectedDepartment = dept;
    notifyListeners();
  }

  Future<bool> addOrUpdateEmployee(EmployeeModel emp) async {
    final success = await ApiService.saveEmployee(emp);
    final idx = _employees.indexWhere((e) => e.employeeNo == emp.employeeNo);
    if (idx != -1) {
      _employees[idx] = emp;
    } else {
      _employees.insert(0, emp);
    }
    notifyListeners();
    return success;
  }

  Future<bool> deleteEmployee(String employeeNo) async {
    final success = await ApiService.deleteEmployee(employeeNo);
    _employees.removeWhere((e) => e.employeeNo == employeeNo);
    notifyListeners();
    return success;
  }

  Future<bool> deleteAllEmployees() async {
    final success = await ApiService.deleteAllEmployees();
    _employees.clear();
    notifyListeners();
    return success;
  }
}
