import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'api_service.dart';

class NotificationService {
  static final NotificationService _instance = NotificationService._internal();
  factory NotificationService() => _instance;
  NotificationService._internal();

  final FlutterLocalNotificationsPlugin _notificationsPlugin = FlutterLocalNotificationsPlugin();
  bool _isInitialized = false;
  Timer? _pollingTimer;
  final Set<String> _seenNotificationIds = {};

  static const String _channelId = 'ecos_hr_channel_alerts';
  static const String _channelName = 'EcosHR Bildirishnomalari';
  static const String _channelDesc = 'Face ID davomat va arizalar xabarnomalari';

  Future<void> initialize() async {
    if (_isInitialized) return;

    try {
      const androidInit = AndroidInitializationSettings('@mipmap/ic_launcher');
      const darwinInit = DarwinInitializationSettings(
        requestAlertPermission: true,
        requestBadgePermission: true,
        requestSoundPermission: true,
      );

      const initSettings = InitializationSettings(
        android: androidInit,
        iOS: darwinInit,
      );

      await _notificationsPlugin.initialize(
        initSettings,
        onDidReceiveNotificationResponse: (NotificationResponse response) {
          debugPrint('Notification bosildi: ${response.payload}');
        },
      );

      // Android 13+ uchun ruxsat so'rash
      await _requestPermissions();

      _isInitialized = true;
      debugPrint('NotificationService muvaffaqiyatli ishga tushdi');
    } catch (e) {
      debugPrint('NotificationService initialize xatolik: $e');
    }
  }

  Future<void> _requestPermissions() async {
    try {
      final androidPlugin = _notificationsPlugin
          .resolvePlatformSpecificImplementation<AndroidFlutterLocalNotificationsPlugin>();
      if (androidPlugin != null) {
        await androidPlugin.requestNotificationsPermission();
      }
    } catch (e) {
      debugPrint('Permission request xatolik: $e');
    }
  }

  /// Telefonning yuqori qismida (Status Bar & Heads-up) tizim bildirishnomasi chiqarish
  Future<void> showSystemNotification({
    required String title,
    required String body,
    int? id,
    String? payload,
  }) async {
    if (!_isInitialized) {
      await initialize();
    }

    try {
      final notifId = id ?? DateTime.now().millisecondsSinceEpoch ~/ 1000;

      const androidDetails = AndroidNotificationDetails(
        _channelId,
        _channelName,
        channelDescription: _channelDesc,
        importance: Importance.max, // Heads-up pop-up banner telefon yuqorisida chiqadi
        priority: Priority.high,
        showWhen: true,
        enableVibration: true,
        playSound: true,
        icon: '@mipmap/ic_launcher',
      );

      const notificationDetails = NotificationDetails(
        android: androidDetails,
        iOS: DarwinNotificationDetails(
          presentAlert: true,
          presentBadge: true,
          presentSound: true,
        ),
      );

      await _notificationsPlugin.show(
        notifId,
        title,
        body,
        notificationDetails,
        payload: payload,
      );
      debugPrint('Bildirishnoma chiqarildi: $title - $body');
    } catch (e) {
      debugPrint('showSystemNotification xatolik: $e');
    }
  }

  /// Avtomatlashtirilgan real-time monitoring: har 25 soniyada yangi Face ID va arizalarni tekshiradi
  void startAutoSync() {
    _pollingTimer?.cancel();
    _pollingTimer = Timer.periodic(const Duration(seconds: 25), (_) async {
      await checkAndNotify();
    });

    // Boshlanishida bir marta tekshirib qo'yish
    checkAndNotify();
  }

  void stopAutoSync() {
    _pollingTimer?.cancel();
    _pollingTimer = null;
  }

  Future<void> checkAndNotify() async {
    try {
      final list = await ApiService.getNotifications();
      for (var item in list) {
        final id = item['id']?.toString() ?? '';
        final title = item['title']?.toString() ?? 'EcosHR Bildirishnoma';
        final body = item['body']?.toString() ?? '';

        if (id.isNotEmpty && !_seenNotificationIds.contains(id)) {
          _seenNotificationIds.add(id);

          // Yangi xabarnomani telefon yuqori status barida ko'rsatish
          await showSystemNotification(
            title: title,
            body: body,
            payload: id,
          );
        }
      }
    } catch (e) {
      debugPrint('checkAndNotify xatolik: $e');
    }
  }
}
