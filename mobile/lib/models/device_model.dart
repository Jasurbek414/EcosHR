class DeviceModel {
  final String id;
  final String deviceName;
  final String model;
  final String serialNumber;
  final String firmwareVersion;
  final String ipAddress;
  final String macAddress;
  final String location;
  final String directionMode; // 'both' (Universal), 'entry' (Faqat kirish), 'exit' (Faqat chiqish)
  final String protocol;
  final bool isOnline;
  final String? lastHeartbeat;

  DeviceModel({
    required this.id,
    required this.deviceName,
    required this.model,
    required this.serialNumber,
    required this.firmwareVersion,
    required this.ipAddress,
    required this.macAddress,
    required this.location,
    required this.directionMode,
    required this.protocol,
    required this.isOnline,
    this.lastHeartbeat,
  });

  String get directionModeLabel {
    switch (directionMode) {
      case 'entry':
        return 'Faqat Kirish';
      case 'exit':
        return 'Faqat Chiqish';
      case 'both':
      default:
        return 'Kirish va Chiqish (Universal)';
    }
  }

  factory DeviceModel.defaultPrimary() {
    return DeviceModel(
      id: "dev-1",
      deviceName: "Bosh Kirish Eshigi (Turniket #1)",
      model: "Hikvision DS-K1T673DX",
      serialNumber: "DS-K1T673DX20240326V041000ENFD2880612",
      firmwareVersion: "V4.10.0 build 240326",
      ipAddress: "192.168.23.51",
      macAddress: "04:03:12:16:77:D6",
      location: "Bosh kirish zali (Turniket 1)",
      directionMode: "both",
      protocol: "ISUP 5.0 (Ehome)",
      isOnline: false,
    );
  }

  // Eski kodlar bilan moslik uchun
  factory DeviceModel.offline() => DeviceModel.defaultPrimary();

  factory DeviceModel.fromJson(Map<String, dynamic> json, {bool? forceOnline}) {
    final dev = json['DeviceInfo'] ?? json;
    return DeviceModel(
      id: dev['id']?.toString() ?? 'dev-1',
      deviceName: dev['name'] ?? dev['deviceName'] ?? "Face ID Terminal (DS-K1T673DX)",
      model: dev['model'] ?? "DS-K1T673DX",
      serialNumber: dev['serialNumber'] ?? "DS-K1T673DX20240326V041000ENFD2880612",
      firmwareVersion: dev['firmwareVersion'] ?? "V4.10.0 build 240326",
      ipAddress: dev['localIP'] ?? dev['ipAddress'] ?? "192.168.23.51",
      macAddress: dev['macAddress'] ?? "04:03:12:16:77:D6",
      location: dev['location'] ?? "Bosh bino",
      directionMode: dev['direction_mode'] ?? dev['directionMode'] ?? 'both',
      protocol: dev['protocol'] ?? "ISUP 5.0 (Ehome)",
      isOnline: forceOnline ?? (dev['isOnline'] == true),
      lastHeartbeat: dev['lastHeartbeat'],
    );
  }

  DeviceModel copyWith({
    String? directionMode,
    bool? isOnline,
    String? location,
    String? name,
    String? ipAddress,
  }) {
    return DeviceModel(
      id: id,
      deviceName: name ?? deviceName,
      model: model,
      serialNumber: serialNumber,
      firmwareVersion: firmwareVersion,
      ipAddress: ipAddress ?? this.ipAddress,
      macAddress: macAddress,
      location: location ?? this.location,
      directionMode: directionMode ?? this.directionMode,
      protocol: protocol,
      isOnline: isOnline ?? this.isOnline,
      lastHeartbeat: lastHeartbeat,
    );
  }
}
