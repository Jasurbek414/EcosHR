import 'package:intl/intl.dart';
import '../models/attendance_model.dart';

class AttendanceCalcService {
  /// Qat'iy intizom qoidasi:
  /// Agar xodim belgilangan ish vaqtidan (masalan 09:00) erta kelsa (masalan 08:35):
  /// Bu erta kelish hisobga OLINMAYDI, ish vaqti qat'iyan 09:00 dan boshlangan deb hisoblanadi.
  /// Agar kech kelsa (masalan 09:20):
  /// Kech qolish daqiqalari = 20 daqiqa, va ish vaqti 09:20 dan hisoblanadi.
  static AttendanceRecord processDayAttendance({
    required String employeeNo,
    required String name,
    required DateTime actualIn,
    DateTime? actualOut,
    String shiftStartTime = '09:00', // "HH:mm"
    String shiftEndTime = '18:00',
  }) {
    final shiftParts = shiftStartTime.split(':');
    final shiftH = int.parse(shiftParts[0]);
    final shiftM = int.parse(shiftParts[1]);

    final designatedStart = DateTime(
      actualIn.year,
      actualIn.month,
      actualIn.day,
      shiftH,
      shiftM,
    );

    DateTime effectiveIn;
    int lateMinutes = 0;
    bool isLate = false;

    if (actualIn.isBefore(designatedStart)) {
      // ERTA KELGAN: hisobga olinmaydi, vaqtida kelgan deb belgilangan vaqtdan hisoblanadi!
      effectiveIn = designatedStart;
      lateMinutes = 0;
      isLate = false;
    } else {
      effectiveIn = actualIn;
      final diff = actualIn.difference(designatedStart).inMinutes;
      // 5 daqiqa kutilmagan kechikish (grace period)
      if (diff > 5) {
        lateMinutes = diff;
        isLate = true;
      }
    }

    // Chiqish vaqti
    final effectiveOut = actualOut ?? actualIn.add(const Duration(hours: 9));
    final workedMins = effectiveOut.isAfter(effectiveIn)
        ? effectiveOut.difference(effectiveIn).inMinutes
        : 0;

    return AttendanceRecord(
      employeeNo: employeeNo,
      name: name,
      date: DateFormat('yyyy-MM-dd').format(actualIn),
      actualIn: actualIn,
      effectiveIn: effectiveIn,
      actualOut: actualOut,
      workedMinutes: workedMins,
      workedHours: double.parse((workedMins / 60.0).toStringAsFixed(1)),
      lateMinutes: lateMinutes,
      isLate: isLate,
    );
  }

  /// Oylik Tabel (Excel ko'rinishi) uchun kunlar katakchalarini shakllantirish
  /// 1 dan 31 gacha kunlar: "8.0", "K-15" (kechikkan), "D" (dam olish), "Y" (yo'q)
  static Map<int, String> generateMonthlyTabelRow({
    required int year,
    required int month,
    required List<AttendanceRecord> records,
    String shiftStartTime = '09:00',
  }) {
    final daysInMonth = DateTime(year, month + 1, 0).day;
    final Map<int, String> row = {};

    for (int day = 1; day <= daysInMonth; day++) {
      final date = DateTime(year, month, day);
      final isWeekend = date.weekday == DateTime.sunday;

      if (isWeekend) {
        row[day] = 'D'; // Dam olish kuni
        continue;
      }

      final dateStr = DateFormat('yyyy-MM-dd').format(date);
      final dayRecord = records.firstWhere(
        (r) => r.date == dateStr,
        orElse: () => AttendanceRecord(
          employeeNo: '',
          name: '',
          date: dateStr,
          actualIn: date,
          effectiveIn: date,
          workedMinutes: 0,
          workedHours: 0,
          lateMinutes: 0,
          isLate: false,
        ),
      );

      if (dayRecord.workedHours > 0) {
        if (dayRecord.isLate) {
          row[day] = 'K-${dayRecord.lateMinutes}m'; // Kech qolgan
        } else {
          row[day] = '${dayRecord.workedHours}s'; // Vaqtida kelib to'liq ishlagan
        }
      } else {
        if (date.isBefore(DateTime.now())) {
          row[day] = 'K'; // Kelmadi
        } else {
          row[day] = '-'; // Kelgusi kun
        }
      }
    }

    return row;
  }
}
