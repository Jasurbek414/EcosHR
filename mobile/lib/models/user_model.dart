class UserModel {
  final String username;
  final String fullName;
  final String role;
  final String roleKey;
  final String domain;
  final String? avatar;
  final String? phone;
  final String? email;
  final List<String> permissions;
  final String? token;

  UserModel({
    required this.username,
    required this.fullName,
    required this.role,
    required this.roleKey,
    required this.domain,
    this.avatar,
    this.phone,
    this.email,
    required this.permissions,
    this.token,
  });

  bool get isAdmin => roleKey == 'admin' || roleKey == 'ceo';
  bool get isHR => roleKey == 'hr' || isAdmin;
  bool get isAccountant => roleKey == 'accountant' || isAdmin;

  factory UserModel.fromJson(Map<String, dynamic> json) {
    return UserModel(
      username: json['username'] ?? '',
      fullName: json['fullName'] ?? json['name'] ?? '',
      role: json['role'] ?? 'Xodim',
      roleKey: json['roleKey'] ?? 'employee',
      domain: json['domain'] ?? 'orient-tech',
      avatar: json['avatar'],
      phone: json['phone'],
      email: json['email'],
      permissions: (json['permissions'] as List<dynamic>?)
              ?.map((e) => e.toString())
              .toList() ??
          ['all'],
      token: json['token'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'username': username,
      'fullName': fullName,
      'role': role,
      'roleKey': roleKey,
      'domain': domain,
      'avatar': avatar,
      'phone': phone,
      'email': email,
      'permissions': permissions,
      'token': token,
    };
  }

  UserModel copyWith({
    String? username,
    String? fullName,
    String? role,
    String? roleKey,
    String? domain,
    String? avatar,
    String? phone,
    String? email,
    List<String>? permissions,
    String? token,
  }) {
    return UserModel(
      username: username ?? this.username,
      fullName: fullName ?? this.fullName,
      role: role ?? this.role,
      roleKey: roleKey ?? this.roleKey,
      domain: domain ?? this.domain,
      avatar: avatar ?? this.avatar,
      phone: phone ?? this.phone,
      email: email ?? this.email,
      permissions: permissions ?? this.permissions,
      token: token ?? this.token,
    );
  }
}
