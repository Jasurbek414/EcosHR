import 'package:flutter/material.dart';
import '../models/device_model.dart';
import '../services/api_service.dart';

class DeviceProvider with ChangeNotifier {
  List<DeviceModel> _devices = [];
  bool _isChecking = false;

  List<DeviceModel> get devices => _devices;
  bool get hasDevice => _devices.isNotEmpty;
  DeviceModel get device => _devices.isNotEmpty
      ? _devices.first
      : DeviceModel(
          id: 'dev-none',
          deviceName: 'Face ID Terminal',
          model: 'Hikvision',
          serialNumber: '',
          ipAddress: '',
          macAddress: '',
          location: 'Biriktirilmagan',
          directionMode: 'both',
          isOnline: false,
          lastHeartbeat: null,
          protocol: 'ISUP 5.0 (Ehome)',
          firmwareVersion: '',
        );
  bool get isChecking => _isChecking;
  int get totalCount => _devices.length;
  int get onlineCount => _devices.where((d) => d.isOnline).length;

  DeviceProvider() {
    checkDeviceStatus();
  }

  Future<void> checkDeviceStatus() async {
    _isChecking = true;
    notifyListeners();

    try {
      final list = await ApiService.getDevices();
      _devices = list;
    } catch (_) {}

    _isChecking = false;
    notifyListeners();
  }

  Future<bool> updateDevice(String deviceId, Map<String, dynamic> data) async {
    final ok = await ApiService.updateDevice(deviceId, data);
    if (ok) {
      await checkDeviceStatus();
    }
    return ok;
  }

  Future<bool> setDeviceMode(String deviceId, String mode) async {
    final success = await ApiService.updateDeviceMode(deviceId, mode);
    if (success) {
      final idx = _devices.indexWhere((d) => d.id == deviceId);
      if (idx != -1) {
        _devices[idx] = _devices[idx].copyWith(directionMode: mode);
        notifyListeners();
      }
    }
    return success;
  }

  Future<bool> triggerOpenDoor([String? deviceId]) async {
    return await ApiService.openDoor(deviceId);
  }

  Future<bool> pingSpecificDevice(String deviceId) async {
    final ok = await ApiService.pingDevice(deviceId);
    await checkDeviceStatus();
    return ok;
  }

  Future<bool> addNewDevice(Map<String, dynamic> data) async {
    final ok = await ApiService.addDevice(data);
    if (ok) {
      await checkDeviceStatus();
    }
    return ok;
  }

  Future<bool> removeDevice(String deviceId) async {
    final ok = await ApiService.deleteDevice(deviceId);
    if (ok) {
      _devices.removeWhere((d) => d.id == deviceId);
      notifyListeners();
    }
    return ok;
  }
}
