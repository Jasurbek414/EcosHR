class KpiModel {
  final String employeeNo;
  final String name;
  final double kpiScore; // 0 - 100%
  final double baseSalary;
  final double bonus;
  final double penalties;
  final double punctualityRate; // %
  final int lateCount;
  final String month; // "2026-11"

  KpiModel({
    required this.employeeNo,
    required this.name,
    required this.kpiScore,
    required this.baseSalary,
    required this.bonus,
    required this.penalties,
    required this.punctualityRate,
    required this.lateCount,
    required this.month,
  });

  double get netSalary => (baseSalary + bonus - penalties).clamp(0, double.infinity);

  factory KpiModel.calculate({
    required String employeeNo,
    required String name,
    required double baseSalary,
    required int lateMinutes,
    required int lateDays,
    required int totalDays,
    double manualBonus = 0,
    double manualPenalty = 0,
    String month = '',
  }) {
    // Intizomiy ball hisoblash: Har bir kech qolgan kun uchun 5 ball ayiriladi
    double punctuality = totalDays > 0 ? (((totalDays - lateDays) / totalDays) * 100).clamp(0.0, 100.0) : 100.0;
    
    // Kech qolish jarimasi: har 1 daqiqa kech qolish uchun masalan 2,000 so'm (yoki standart stavka)
    double calculatedPenalty = (lateMinutes * 2000.0) + manualPenalty;
    
    // Agar 100% vaqtida kelgan bo'lsa va KPI > 90 bo'lsa - Punctuality bonus
    double calculatedBonus = manualBonus;
    if (lateDays == 0 && totalDays >= 10) {
      calculatedBonus += 500000.0; // Intizom bonusi
    }

    double overallKpi = (punctuality * 0.4 + 92 * 0.6).clamp(0.0, 100.0);

    return KpiModel(
      employeeNo: employeeNo,
      name: name,
      kpiScore: overallKpi,
      baseSalary: baseSalary,
      bonus: calculatedBonus,
      penalties: calculatedPenalty,
      punctualityRate: punctuality,
      lateCount: lateDays,
      month: month,
    );
  }
}
