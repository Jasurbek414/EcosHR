class DepartmentModel {
  final String id;
  final String name;
  final String code;
  final String head;
  final int employeeCount;
  final String color;

  DepartmentModel({
    required this.id,
    required this.name,
    required this.code,
    required this.head,
    required this.employeeCount,
    this.color = '#2563EB',
  });

  factory DepartmentModel.fromJson(Map<String, dynamic> json) {
    return DepartmentModel(
      id: json['id']?.toString() ?? '',
      name: json['name'] ?? '',
      code: json['code'] ?? '',
      head: json['head'] ?? "Tayinlanmagan",
      employeeCount: json['employeeCount'] is int ? json['employeeCount'] : 0,
      color: json['color'] ?? '#2563EB',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'code': code,
      'head': head,
      'employeeCount': employeeCount,
      'color': color,
    };
  }
}
