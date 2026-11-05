import 'package:flutter/material.dart';
import 'translations.dart';

class AppLocalizations {
  final Locale locale;

  AppLocalizations(this.locale);

  static AppLocalizations of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations) ??
        AppLocalizations(const Locale('uz'));
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  String text(String key) {
    final langCode = locale.languageCode;
    // Map 'uz_Cyrl' or 'oz'
    final effectiveCode = (langCode == 'oz' || locale.countryCode == 'Cyrl') ? 'oz' : langCode;
    
    if (Translations.values.containsKey(effectiveCode) &&
        Translations.values[effectiveCode]!.containsKey(key)) {
      return Translations.values[effectiveCode]![key]!;
    }
    // Fallback to 'uz' (Lotin)
    return Translations.values['uz']?[key] ?? key;
  }
}

class _AppLocalizationsDelegate extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  bool isSupported(Locale locale) {
    return ['uz', 'oz', 'ru', 'en'].contains(locale.languageCode);
  }

  @override
  Future<AppLocalizations> load(Locale locale) async {
    return AppLocalizations(locale);
  }

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}
