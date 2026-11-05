import 'dart:async';
import 'package:flutter/material.dart';
import '../models/user_model.dart';
import '../services/api_service.dart';
import '../services/storage_service.dart';

class AuthProvider with ChangeNotifier {
  UserModel? _currentUser;
  bool _isLoading = false;
  bool _isInitialized = false;
  String? _errorMessage;

  UserModel? get currentUser => _currentUser;
  bool get isAuthenticated => _currentUser != null;
  bool get isLoading => _isLoading;
  bool get isInitialized => _isInitialized;
  String? get errorMessage => _errorMessage;

  AuthProvider() {
    scheduleMicrotask(() => initAuth());
  }

  Future<void> initAuth() async {
    try {
      final user = await StorageService.getUser().timeout(
        const Duration(milliseconds: 1200),
        onTimeout: () => null,
      );
      _currentUser = user;
    } catch (e) {
      debugPrint('initAuth xatolik: $e');
      _currentUser = null;
    } finally {
      _isLoading = false;
      _isInitialized = true;
      notifyListeners();
    }
  }

  Future<bool> login({
    required String domain,
    required String username,
    required String password,
  }) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final result = await ApiService.login(
        domain: domain,
        username: username,
        password: password,
      ).timeout(
        const Duration(seconds: 10),
        onTimeout: () => {
          'success': false,
          'error': 'Server bilan aloqa vaqti tugadi (Timeout)',
        },
      );

      if (result['success'] == true) {
        _currentUser = result['user'] as UserModel;
        _isLoading = false;
        notifyListeners();
        return true;
      } else {
        _errorMessage = result['error']?.toString() ?? 'Kirishda xatolik';
        _isLoading = false;
        notifyListeners();
        return false;
      }
    } catch (e) {
      _errorMessage = 'Aloqa xatoligi: $e';
      _isLoading = false;
      notifyListeners();
      return false;
    } finally {
      if (_isLoading) {
        _isLoading = false;
        notifyListeners();
      }
    }
  }

  Future<bool> register({
    required String companyName,
    required String domain,
    required String fullName,
    required String phone,
    required String email,
    required String password,
    String plan = 'standard',
  }) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final result = await ApiService.register(
        companyName: companyName,
        domain: domain,
        fullName: fullName,
        phone: phone,
        email: email,
        password: password,
        plan: plan,
      ).timeout(
        const Duration(seconds: 10),
        onTimeout: () => {
          'success': false,
          'error': 'Server bilan aloqa vaqti tugadi (Timeout)',
        },
      );

      if (result['success'] == true) {
        _currentUser = result['user'] as UserModel;
        _isLoading = false;
        notifyListeners();
        return true;
      } else {
        _errorMessage = result['error']?.toString() ?? "Ro'yxatdan o'tishda xatolik";
        _isLoading = false;
        notifyListeners();
        return false;
      }
    } catch (e) {
      _errorMessage = 'Aloqa xatoligi: $e';
      _isLoading = false;
      notifyListeners();
      return false;
    } finally {
      if (_isLoading) {
        _isLoading = false;
        notifyListeners();
      }
    }
  }

  Future<void> updateCurrentUser(UserModel updatedUser) async {
    _currentUser = updatedUser;
    notifyListeners();
    try {
      final token = await StorageService.getToken();
      if (token != null) {
        await StorageService.saveSession(token, updatedUser);
      }
    } catch (_) {}
  }

  Future<void> logout() async {
    await StorageService.clearSession();
    _currentUser = null;
    notifyListeners();
  }
}
