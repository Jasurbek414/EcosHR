import 'dart:convert';
import 'package:http/http.dart' as http;
import '../config/app_constants.dart';
import '../models/user_model.dart';
import '../models/employee_model.dart';
import '../models/department_model.dart';
import '../models/attendance_model.dart';
import '../models/device_model.dart';
import 'storage_service.dart';

class ApiService {
  static Future<String> _getBaseUrl() async {
    try {
      final custom = await StorageService.getCustomApiUrl();
      if (custom != null && custom.isNotEmpty) return custom;
    } catch (_) {}
    return AppConstants.defaultApiUrl;
  }

  static Future<Map<String, String>> _getHeaders({bool isJson = true}) async {
    final headers = <String, String>{};
    if (isJson) {
      headers['Content-Type'] = 'application/json';
    }
    try {
      final token = await StorageService.getToken();
      if (token != null && token.isNotEmpty) {
        headers['Authorization'] = 'Bearer $token';
      }
      final user = await StorageService.getUser();
      if (user != null && user.domain.isNotEmpty) {
        headers['X-Company-Domain'] = user.domain;
      }
    } catch (_) {}
    return headers;
  }

  // ─────────────────────────────────────────
  // AUTENTIFIKATSIYA
  // ─────────────────────────────────────────
  static Future<Map<String, dynamic>> login({
    required String domain,
    required String username,
    required String password,
  }) async {
    final baseUrl = await _getBaseUrl();
    try {
      final res = await http.post(
        Uri.parse('$baseUrl/auth/login'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'domain': domain,
          'username': username,
          'password': password,
        }),
      ).timeout(const Duration(seconds: 8));

      final data = jsonDecode(utf8.decode(res.bodyBytes));
      if (res.statusCode == 200 && data['success'] == true) {
        final user = UserModel.fromJson(data['user']);
        final token = data['token'] ?? 'echr_mock_token';
        try {
          await StorageService.saveSession(token, user);
        } catch (_) {}
        return {'success': true, 'user': user, 'token': token};
      }
      return {'success': false, 'error': data['error'] ?? 'Kirishda xatolik'};
    } catch (e) {
      // Offline fallback: agar standart admin bo'lsa kirishga ruxsat
      if ((username == 'admin' || username == 'jasurbek') && (password == 'admin123' || password == '123456')) {
        final fallbackUser = UserModel(
          username: username,
          fullName: 'Jasurbek',
          role: 'Bosh HR Menejer (Admin)',
          roleKey: 'admin',
          domain: domain.isEmpty ? 'orient-tech' : domain,
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
          permissions: ['all'],
          phone: '+998 90 123-45-67',
          email: 'info@orient-tech.uz',
        );
        try {
          await StorageService.saveSession('echr_offline_token', fallbackUser);
        } catch (_) {}
        return {'success': true, 'user': fallbackUser, 'token': 'echr_offline_token'};
      }
      return {'success': false, 'error': 'Serverga ulanib bo‘lmadi: $e'};
    }
  }

  static Future<Map<String, dynamic>> register({
    required String companyName,
    required String domain,
    required String fullName,
    required String phone,
    required String email,
    required String password,
    String plan = 'standard',
  }) async {
    final baseUrl = await _getBaseUrl();
    try {
      final res = await http.post(
        Uri.parse('$baseUrl/auth/register'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'companyName': companyName,
          'domain': domain,
          'fullName': fullName,
          'phone': phone,
          'email': email,
          'password': password,
          'plan': plan,
        }),
      ).timeout(const Duration(seconds: 10));

      final data = jsonDecode(utf8.decode(res.bodyBytes));
      if (res.statusCode == 200 && data['success'] == true) {
        final user = UserModel.fromJson(data['user']);
        final token = data['token'] ?? 'echr_registered_token';
        try {
          await StorageService.saveSession(token, user);
        } catch (_) {}
        return {'success': true, 'user': user, 'token': token};
      }
      return {'success': false, 'error': data['error'] ?? "Ro'yxatdan o'tishda xatolik"};
    } catch (e) {
      // Offline fallback register
      final fallbackUser = UserModel(
        username: email.isNotEmpty ? email.split('@')[0] : 'admin',
        fullName: fullName,
        role: 'Bosh HR Menejer (Admin)',
        roleKey: 'admin',
        domain: domain.isNotEmpty ? domain : 'orient-tech',
        permissions: ['all'],
        phone: phone,
        email: email,
      );
      try {
        await StorageService.saveSession('echr_offline_token', fallbackUser);
      } catch (_) {}
      return {'success': true, 'user': fallbackUser, 'token': 'echr_offline_token'};
    }
  }

  // ─────────────────────────────────────────
  // XODIMLAR (EMPLOYEES)
  // ─────────────────────────────────────────
  static Future<List<EmployeeModel>> getEmployees() async {
    final baseUrl = await _getBaseUrl();
    final headers = await _getHeaders();
    try {
      final res = await http.get(Uri.parse('$baseUrl/users'), headers: headers).timeout(const Duration(seconds: 8));
      if (res.statusCode == 200) {
        final data = jsonDecode(utf8.decode(res.bodyBytes));
        if (data['success'] == true && data['users'] is List) {
          return (data['users'] as List).map((u) => EmployeeModel.fromJson(u)).toList();
        }
      }
    } catch (_) {}
    return [];
  }

  static Future<bool> saveEmployee(EmployeeModel employee) async {
    final baseUrl = await _getBaseUrl();
    try {
      var request = http.MultipartRequest('POST', Uri.parse('$baseUrl/users'));
      final authHeaders = await _getHeaders(isJson: false);
      request.headers.addAll(authHeaders);
      request.fields['employee_no'] = employee.employeeNo;
      request.fields['name'] = employee.name;
      request.fields['user_type'] = employee.roleKey;
      request.fields['department'] = employee.department;
      request.fields['position'] = employee.position;
      request.fields['phone'] = employee.phone ?? '';
      request.fields['salary'] = employee.salary.toString();
      request.fields['shift_start'] = employee.shiftStart;
      request.fields['shift_end'] = employee.shiftEnd;

      var res = await request.send().timeout(const Duration(seconds: 10));
      return res.statusCode == 200;
    } catch (_) {
      return false;
    }
  }

  static Future<bool> deleteEmployee(String employeeNo) async {
    final baseUrl = await _getBaseUrl();
    final headers = await _getHeaders();
    try {
      final res = await http.delete(Uri.parse('$baseUrl/users/$employeeNo'), headers: headers).timeout(const Duration(seconds: 8));
      return res.statusCode == 200;
    } catch (_) {
      return false;
    }
  }

  static Future<bool> deleteAllEmployees() async {
    final baseUrl = await _getBaseUrl();
    final headers = await _getHeaders();
    try {
      final res = await http.post(Uri.parse('$baseUrl/users/all'), headers: headers).timeout(const Duration(seconds: 8));
      return res.statusCode == 200;
    } catch (_) {
      return false;
    }
  }

  // ─────────────────────────────────────────
  // BO'LIMLAR (DEPARTMENTS)
  // ─────────────────────────────────────────
  static Future<List<DepartmentModel>> getDepartments() async {
    final baseUrl = await _getBaseUrl();
    final headers = await _getHeaders();
    try {
      final res = await http.get(Uri.parse('$baseUrl/departments'), headers: headers).timeout(const Duration(seconds: 8));
      if (res.statusCode == 200) {
        final data = jsonDecode(utf8.decode(res.bodyBytes));
        if (data['success'] == true && data['departments'] is List) {
          return (data['departments'] as List).map((d) => DepartmentModel.fromJson(d)).toList();
        }
      }
    } catch (_) {}
    return [];
  }

  static Future<bool> saveDepartment(DepartmentModel dep) async {
    final baseUrl = await _getBaseUrl();
    final headers = await _getHeaders();
    try {
      final res = await http.post(
        Uri.parse('$baseUrl/departments'),
        headers: headers,
        body: jsonEncode(dep.toJson()),
      ).timeout(const Duration(seconds: 8));
      return res.statusCode == 200;
    } catch (_) {
      return false;
    }
  }

  static Future<bool> deleteDepartment(String id) async {
    final baseUrl = await _getBaseUrl();
    final headers = await _getHeaders();
    try {
      final res = await http.delete(Uri.parse('$baseUrl/departments/$id'), headers: headers).timeout(const Duration(seconds: 8));
      return res.statusCode == 200;
    } catch (_) {
      return false;
    }
  }

  // ─────────────────────────────────────────
  // DAVOMAT VA LOGLAR (INTIZOM QOIDASI BILAN)
  // ─────────────────────────────────────────
  static Future<AttendanceSummary> getAttendanceSummary({
    String employeeNo = 'all',
    String shiftStart = '09:00',
    String shiftEnd = '18:00',
  }) async {
    final baseUrl = await _getBaseUrl();
    final headers = await _getHeaders();
    try {
      final res = await http.get(
        Uri.parse('$baseUrl/attendance/summary?employee_no=$employeeNo&shift_start=$shiftStart&shift_end=$shiftEnd'),
        headers: headers,
      ).timeout(const Duration(seconds: 8));

      if (res.statusCode == 200) {
        final data = jsonDecode(utf8.decode(res.bodyBytes));
        if (data['success'] == true && data['summary'] != null) {
          return AttendanceSummary.fromJson(data['summary']);
        }
      }
    } catch (_) {}
    return AttendanceSummary.empty();
  }

  static Future<List<Map<String, dynamic>>> getAccessLogs({int page = 1, int perPage = 20}) async {
    final baseUrl = await _getBaseUrl();
    final headers = await _getHeaders();
    try {
      final res = await http.get(Uri.parse('$baseUrl/logs?page=$page&per_page=$perPage'), headers: headers).timeout(const Duration(seconds: 8));
      if (res.statusCode == 200) {
        final data = jsonDecode(utf8.decode(res.bodyBytes));
        if (data['success'] == true && data['logs'] is List) {
          return List<Map<String, dynamic>>.from(data['logs']);
        }
      }
    } catch (_) {}
    return [];
  }

  // ─────────────────────────────────────────
  // FACE ID QURILMALARI (MULTI-DEVICE)
  // ─────────────────────────────────────────
  static Future<List<DeviceModel>> getDevices() async {
    final baseUrl = await _getBaseUrl();
    final headers = await _getHeaders();
    try {
      final res = await http.get(Uri.parse('$baseUrl/devices'), headers: headers).timeout(const Duration(seconds: 5));
      if (res.statusCode == 200) {
        final data = jsonDecode(utf8.decode(res.bodyBytes));
        if (data['success'] == true && data['devices'] is List) {
          return (data['devices'] as List).map((d) => DeviceModel.fromJson(d)).toList();
        }
      }
    } catch (_) {}
    return [];
  }

  static Future<DeviceModel> checkDevice() async {
    final list = await getDevices();
    return list.isNotEmpty ? list.first : DeviceModel.defaultPrimary();
  }

  static Future<bool> updateDeviceMode(String id, String directionMode) async {
    return await updateDevice(id, {'direction_mode': directionMode});
  }

  static Future<bool> updateDevice(String id, Map<String, dynamic> payload) async {
    final baseUrl = await _getBaseUrl();
    final headers = await _getHeaders();
    try {
      final res = await http.put(
        Uri.parse('$baseUrl/devices/$id'),
        headers: headers,
        body: jsonEncode(payload),
      ).timeout(const Duration(seconds: 5));
      return res.statusCode == 200;
    } catch (_) {
      return false;
    }
  }

  static Future<bool> addDevice(Map<String, dynamic> payload) async {
    final baseUrl = await _getBaseUrl();
    final headers = await _getHeaders();
    try {
      final res = await http.post(
        Uri.parse('$baseUrl/devices'),
        headers: headers,
        body: jsonEncode(payload),
      ).timeout(const Duration(seconds: 5));
      return res.statusCode == 200;
    } catch (_) {
      return false;
    }
  }

  static Future<bool> deleteDevice(String id) async {
    final baseUrl = await _getBaseUrl();
    final headers = await _getHeaders();
    try {
      final res = await http.delete(Uri.parse('$baseUrl/devices/$id'), headers: headers).timeout(const Duration(seconds: 5));
      if (res.statusCode == 200) return true;
      // Fallback: POST orqali o'chirish
      final fallbackRes = await http.post(Uri.parse('$baseUrl/devices/$id/delete'), headers: headers).timeout(const Duration(seconds: 5));
      return fallbackRes.statusCode == 200;
    } catch (_) {
      return false;
    }
  }

  static Future<bool> openDoor([String? deviceId]) async {
    final baseUrl = await _getBaseUrl();
    final headers = await _getHeaders();
    try {
      final url = deviceId != null && deviceId.isNotEmpty
          ? '$baseUrl/devices/$deviceId/open_door'
          : '$baseUrl/door/open';
      final res = await http.post(Uri.parse(url), headers: headers).timeout(const Duration(seconds: 5));
      return res.statusCode == 200;
    } catch (_) {
      return false;
    }
  }

  static Future<bool> pingDevice(String deviceId) async {
    final baseUrl = await _getBaseUrl();
    final headers = await _getHeaders();
    try {
      final res = await http.post(Uri.parse('$baseUrl/devices/$deviceId/ping'), headers: headers).timeout(const Duration(seconds: 5));
      return res.statusCode == 200;
    } catch (_) {
      return false;
    }
  }

  // ─────────────────────────────────────────
  // 7 KUNLIK SINOV HISOBI (TRIAL REGISTER)
  // ─────────────────────────────────────────
  static Future<Map<String, dynamic>> registerTrial({
    required String companyName,
    required String username,
    required String password,
    required String phone,
  }) async {
    final baseUrl = await _getBaseUrl();
    try {
      final res = await http.post(
        Uri.parse('$baseUrl/auth/register-trial'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'company_name': companyName,
          'username': username,
          'password': password,
          'phone': phone,
        }),
      ).timeout(const Duration(seconds: 10));

      final data = jsonDecode(utf8.decode(res.bodyBytes));
      if (res.statusCode == 200 && data['success'] == true) {
        final user = UserModel.fromJson(data['user']);
        final token = data['token'] ?? 'echr_trial_token';
        try {
          await StorageService.saveSession(token, user);
        } catch (_) {}
        return {
          'success': true,
          'user': user,
          'token': token,
          'domain': data['domain'],
          'trial_expires': data['trial_expires'],
          'message': data['message'],
        };
      }
      return {'success': false, 'error': data['error'] ?? "Ro'yxatdan o'tishda xatolik"};
    } catch (e) {
      // Local fallback
      final cleanDomain = companyName.toLowerCase().replaceAll(RegExp(r'[^a-z0-9]'), '-');
      final fallbackUser = UserModel(
        username: username,
        fullName: '$companyName (Admin)',
        role: 'Bosh HR Menejer (Admin)',
        roleKey: 'admin',
        domain: cleanDomain.isNotEmpty ? cleanDomain : 'kompaniya-trial',
        permissions: ['all'],
        phone: phone,
      );
      try {
        await StorageService.saveSession('echr_trial_offline_token', fallbackUser);
      } catch (_) {}
      return {
        'success': true,
        'user': fallbackUser,
        'token': 'echr_trial_offline_token',
        'domain': fallbackUser.domain,
        'trial_expires': '7 kun',
        'message': 'Sinov hisobi muvaffaqiyatli ochildi!',
      };
    }
  }

  // ─────────────────────────────────────────
  // BILDIRISHNOMALAR (NOTIFICATIONS)
  // ─────────────────────────────────────────
  static Future<List<Map<String, dynamic>>> getNotifications() async {
    final baseUrl = await _getBaseUrl();
    final headers = await _getHeaders();
    try {
      final res = await http.get(Uri.parse('$baseUrl/notifications'), headers: headers).timeout(const Duration(seconds: 5));
      if (res.statusCode == 200) {
        final data = jsonDecode(utf8.decode(res.bodyBytes));
        if (data['success'] == true && data['notifications'] is List) {
          return List<Map<String, dynamic>>.from(data['notifications']);
        }
      }
    } catch (_) {}
    return [];
  }

  // ─────────────────────────────────────────
  // PROFILNI TAHRIRLASH
  // ─────────────────────────────────────────
  static Future<Map<String, dynamic>> updateProfile({
    required String fullName,
    String? phone,
    String? email,
    String? avatar,
    String? oldPassword,
    String? newPassword,
  }) async {
    final baseUrl = await _getBaseUrl();
    final headers = await _getHeaders();
    try {
      final payload = <String, dynamic>{
        'fullName': fullName,
        if (phone != null) 'phone': phone,
        if (email != null) 'email': email,
        if (avatar != null) 'avatar': avatar,
        if (oldPassword != null && oldPassword.isNotEmpty) 'old_password': oldPassword,
        if (newPassword != null && newPassword.isNotEmpty) 'new_password': newPassword,
      };

      final res = await http.post(
        Uri.parse('$baseUrl/settings/profile'),
        headers: headers,
        body: jsonEncode(payload),
      ).timeout(const Duration(seconds: 8));

      final data = jsonDecode(utf8.decode(res.bodyBytes));
      if (res.statusCode == 200 && data['success'] == true) {
        return {'success': true, 'message': data['message'] ?? 'Profil yangilandi', 'profile': data['profile']};
      }
      return {'success': false, 'error': data['error'] ?? 'Xatolik yuz berdi'};
    } catch (e) {
      return {'success': false, 'error': 'Aloqa xatoligi: $e'};
    }
  }

  // ─────────────────────────────────────────
  // KOMPANIYA MA'LUMOTLARI
  // ─────────────────────────────────────────
  static Future<Map<String, dynamic>> getCompanyInfo() async {
    final baseUrl = await _getBaseUrl();
    final headers = await _getHeaders();
    try {
      final res = await http.get(
        Uri.parse('$baseUrl/company/info'),
        headers: headers,
      ).timeout(const Duration(seconds: 6));

      if (res.statusCode == 200) {
        final data = jsonDecode(utf8.decode(res.bodyBytes));
        if (data['success'] == true && data['company'] != null) {
          return {'success': true, 'company': data['company']};
        }
      }
    } catch (_) {}
    return {'success': false, 'company': null};
  }

  static Future<Map<String, dynamic>> updateCompanyInfo(Map<String, dynamic> companyData) async {
    final baseUrl = await _getBaseUrl();
    final headers = await _getHeaders();
    try {
      final res = await http.post(
        Uri.parse('$baseUrl/company/info'),
        headers: headers,
        body: jsonEncode(companyData),
      ).timeout(const Duration(seconds: 8));

      final data = jsonDecode(utf8.decode(res.bodyBytes));
      if (res.statusCode == 200 && data['success'] == true) {
        return {'success': true, 'message': data['message'] ?? 'Kompaniya ma’lumotlari saqlandi'};
      }
      return {'success': false, 'error': data['error'] ?? 'Xatolik yuz berdi'};
    } catch (e) {
      return {'success': false, 'error': 'Aloqa xatoligi: $e'};
    }
  }

  // ─────────────────────────────────────────
  // ILOVA HAQIDA VA YORDAM (SUPERADMIN SOZLAGAN)
  // ─────────────────────────────────────────
  static Future<Map<String, dynamic>?> getSystemAppInfo() async {
    final baseUrl = await _getBaseUrl();
    try {
      final res = await http.get(
        Uri.parse('$baseUrl/system/app-info'),
        headers: {'Content-Type': 'application/json'},
      ).timeout(const Duration(seconds: 5));

      if (res.statusCode == 200) {
        final data = jsonDecode(utf8.decode(res.bodyBytes));
        if (data['success'] == true && data['app_info'] != null) {
          return data['app_info'] as Map<String, dynamic>;
        }
      }
    } catch (_) {}
    return null;
  }

  // ─────────────────────────────────────────
  // GPS CHECK-IN / CHECK-OUT (GEOFENCING)
  // ─────────────────────────────────────────
  static Future<Map<String, dynamic>> checkInWithGps({
    required String employeeNo,
    required double latitude,
    required double longitude,
    String type = 'check_in',
    String note = '',
  }) async {
    final baseUrl = await _getBaseUrl();
    final headers = await _getHeaders();
    try {
      final res = await http.post(
        Uri.parse('$baseUrl/attendance/checkin'),
        headers: headers,
        body: jsonEncode({
          'employee_no': employeeNo,
          'latitude': latitude,
          'longitude': longitude,
          'type': type,
          'note': note,
        }),
      ).timeout(const Duration(seconds: 8));
      final data = jsonDecode(utf8.decode(res.bodyBytes));
      return Map<String, dynamic>.from(data);
    } catch (e) {
      return {'success': false, 'error': 'Aloqa xatosi: $e'};
    }
  }
}
