import 'package:flutter/services.dart';

class UrlLauncherUtil {
  static const MethodChannel _channel = MethodChannel('uz.ecos.hr/launcher');

  static Future<bool> openUrl(String url) async {
    try {
      final res = await _channel.invokeMethod<bool>('openUrl', {'url': url});
      return res ?? false;
    } catch (_) {
      return false;
    }
  }

  static Future<bool> openTelegramBot([String startParam = '']) async {
    final url = startParam.isNotEmpty
        ? 'https://t.me/ecosHR_bot?start=$startParam'
        : 'https://t.me/ecosHR_bot';
    return await openUrl(url);
  }

  static Future<bool> openWebPortal() async {
    return await openUrl('https://hr.ecos.uz');
  }
}
