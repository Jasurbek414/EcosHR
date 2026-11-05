class AttendanceRecord {
  final String employeeNo;
  final String name;
  final String date; // "YYYY-MM-DD"
  final DateTime actualIn;
  final DateTime effectiveIn;
  final DateTime? actualOut;
  final int workedMinutes;
  final double workedHours;
  final int lateMinutes;
  final bool isLate;
  final String? eventType;

  AttendanceRecord({
    required this.employeeNo,
    required this.name,
    required this.date,
    required this.actualIn,
    required this.effectiveIn,
    this.actualOut,
    required this.workedMinutes,
    required this.workedHours,
    required this.lateMinutes,
    required this.isLate,
    this.eventType = 'face_scan',
  });

  factory AttendanceRecord.fromJson(Map<String, dynamic> json) {
    return AttendanceRecord(
      employeeNo: json['employee_no']?.toString() ?? '',
      name: json['name'] ?? '',
      date: json['date'] ?? '',
      actualIn: DateTime.tryParse(json['actual_in'] ?? '') ?? DateTime.now(),
      effectiveIn: DateTime.tryParse(json['effective_in'] ?? '') ?? DateTime.now(),
      actualOut: json['actual_out'] != null ? DateTime.tryParse(json['actual_out']) : null,
      workedMinutes: json['worked_minutes'] ?? 0,
      workedHours: (json['worked_hours'] is num) ? (json['worked_hours'] as num).toDouble() : 0.0,
      lateMinutes: json['late_minutes'] ?? 0,
      isLate: json['is_late'] ?? false,
      eventType: json['event_type'] ?? 'face_scan',
    );
  }
}

class LateDayDetail {
  final String date;
  final String employeeNo;
  final String name;
  final String arrivalTime;
  final int lateMinutes;

  LateDayDetail({
    required this.date,
    required this.employeeNo,
    required this.name,
    required this.arrivalTime,
    required this.lateMinutes,
  });

  factory LateDayDetail.fromJson(Map<String, dynamic> json) {
    return LateDayDetail(
      date: json['date'] ?? '',
      employeeNo: json['employee_no']?.toString() ?? '',
      name: json['name'] ?? '',
      arrivalTime: json['arrival_time'] ?? '',
      lateMinutes: json['late_minutes'] ?? 0,
    );
  }
}

class AttendanceSummary {
  final double totalWorkedHours;
  final int totalLateMinutes;
  final int totalLateDays;
  final List<LateDayDetail> lateDays;
  final int daysRecorded;

  AttendanceSummary({
    required this.totalWorkedHours,
    required this.totalLateMinutes,
    required this.totalLateDays,
    required this.lateDays,
    required this.daysRecorded,
  });

  factory AttendanceSummary.empty() {
    return AttendanceSummary(
      totalWorkedHours: 0.0,
      totalLateMinutes: 0,
      totalLateDays: 0,
      lateDays: [],
      daysRecorded: 0,
    );
  }

  factory AttendanceSummary.fromJson(Map<String, dynamic> json) {
    return AttendanceSummary(
      totalWorkedHours: (json['total_worked_hours'] is num)
          ? (json['total_worked_hours'] as num).toDouble()
          : 0.0,
      totalLateMinutes: json['total_late_minutes'] ?? 0,
      totalLateDays: json['total_late_days'] ?? 0,
      lateDays: (json['late_days'] as List<dynamic>?)
              ?.map((e) => LateDayDetail.fromJson(e))
              .toList() ??
          [],
      daysRecorded: json['days_recorded'] ?? 0,
    );
  }
}
