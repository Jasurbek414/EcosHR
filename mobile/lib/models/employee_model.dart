class EmployeeModel {
  final int? id;
  final String employeeNo;
  final String name;
  final String department;
  final String position;
  final String? phone;
  final String? email;
  final double salary;
  final String shiftStart; // masalan "09:00"
  final String shiftEnd;   // masalan "18:00"
  final String? faceImage;
  final String username;
  final String password;
  final String roleKey;
  final bool isActive;
  final DateTime? createdAt;

  EmployeeModel({
    this.id,
    required this.employeeNo,
    required this.name,
    this.department = 'Dasturlash va IT',
    this.position = 'Mutaxassis',
    this.phone,
    this.email,
    this.salary = 5000000,
    this.shiftStart = '09:00',
    this.shiftEnd = '18:00',
    this.faceImage,
    this.username = '',
    this.password = '123456',
    this.roleKey = 'employee',
    this.isActive = true,
    this.createdAt,
  });

  factory EmployeeModel.fromJson(Map<String, dynamic> json) {
    return EmployeeModel(
      id: json['id'],
      employeeNo: json['employee_no']?.toString() ?? json['employeeNo']?.toString() ?? '',
      name: json['name'] ?? '',
      department: json['department'] ?? 'Dasturlash va IT',
      position: json['position'] ?? 'Mutaxassis',
      phone: json['phone'],
      email: json['email'],
      salary: (json['salary'] is num) ? (json['salary'] as num).toDouble() : 5000000.0,
      shiftStart: json['shift_start'] ?? json['shiftStart'] ?? '09:00',
      shiftEnd: json['shift_end'] ?? json['shiftEnd'] ?? '18:00',
      faceImage: json['face_image'] ?? json['faceImage'],
      username: json['username'] ?? '',
      password: json['password'] ?? '123456',
      roleKey: json['role_key'] ?? json['roleKey'] ?? 'employee',
      isActive: json['is_active'] ?? json['isActive'] ?? true,
      createdAt: json['created_at'] != null ? DateTime.tryParse(json['created_at']) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'employee_no': employeeNo,
      'name': name,
      'department': department,
      'position': position,
      'phone': phone,
      'email': email,
      'salary': salary,
      'shift_start': shiftStart,
      'shift_end': shiftEnd,
      'face_image': faceImage,
      'username': username,
      'password': password,
      'role_key': roleKey,
      'is_active': isActive,
      'created_at': createdAt?.toIso8601String(),
    };
  }

  EmployeeModel copyWith({
    int? id,
    String? employeeNo,
    String? name,
    String? department,
    String? position,
    String? phone,
    String? email,
    double? salary,
    String? shiftStart,
    String? shiftEnd,
    String? faceImage,
    String? username,
    String? password,
    String? roleKey,
    bool? isActive,
  }) {
    return EmployeeModel(
      id: id ?? this.id,
      employeeNo: employeeNo ?? this.employeeNo,
      name: name ?? this.name,
      department: department ?? this.department,
      position: position ?? this.position,
      phone: phone ?? this.phone,
      email: email ?? this.email,
      salary: salary ?? this.salary,
      shiftStart: shiftStart ?? this.shiftStart,
      shiftEnd: shiftEnd ?? this.shiftEnd,
      faceImage: faceImage ?? this.faceImage,
      username: username ?? this.username,
      password: password ?? this.password,
      roleKey: roleKey ?? this.roleKey,
      isActive: isActive ?? this.isActive,
      createdAt: createdAt,
    );
  }
}
