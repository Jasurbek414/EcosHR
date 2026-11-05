import 'package:flutter/material.dart';
import '../models/department_model.dart';
import '../services/api_service.dart';

class DepartmentProvider with ChangeNotifier {
  List<DepartmentModel> _departments = [];
  bool _isLoading = false;

  List<DepartmentModel> get departments => _departments;
  bool get isLoading => _isLoading;

  DepartmentProvider() {
    fetchDepartments();
  }

  Future<void> fetchDepartments() async {
    _isLoading = true;
    notifyListeners();

    _departments = await ApiService.getDepartments();
    _isLoading = false;
    notifyListeners();
  }

  Future<bool> addOrUpdateDepartment(DepartmentModel dep) async {
    final success = await ApiService.saveDepartment(dep);
    final idx = _departments.indexWhere((d) => d.id == dep.id);
    if (idx != -1) {
      _departments[idx] = dep;
    } else {
      _departments.add(dep);
    }
    notifyListeners();
    return success;
  }

  Future<bool> deleteDepartment(String id) async {
    final success = await ApiService.deleteDepartment(id);
    _departments.removeWhere((d) => d.id == id);
    notifyListeners();
    return success;
  }
}
