from flask_sqlalchemy import SQLAlchemy
from app.utils.timezone import now_tashkent_naive

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = "users"
    __table_args__ = (
        db.UniqueConstraint("employee_no", "domain", name="uq_user_employee_domain"),
    )

    id          = db.Column(db.Integer, primary_key=True)
    employee_no = db.Column(db.String(50), nullable=False)
    name        = db.Column(db.String(100), nullable=False)
    user_type   = db.Column(db.String(20), default="normal")
    face_image  = db.Column(db.String(200))
    is_active   = db.Column(db.Boolean, default=True)
    phone       = db.Column(db.String(30))
    email       = db.Column(db.String(120))
    department  = db.Column(db.String(100))
    position    = db.Column(db.String(100))
    salary      = db.Column(db.Float, default=0.0)
    work_mode   = db.Column(db.String(20), default="oybay")
    daily_rate  = db.Column(db.Float, default=0.0)
    hourly_rate = db.Column(db.Float, default=0.0)
    shift_start = db.Column(db.String(10), default="09:00")
    shift_end   = db.Column(db.String(10), default="18:00")
    joined_date = db.Column(db.String(30))
    status      = db.Column(db.String(20), default="active")
    location    = db.Column(db.String(150))
    skills      = db.Column(db.Text)
    hiring_json = db.Column(db.Text)
    schedule_json = db.Column(db.Text)
    domain      = db.Column(db.String(100), default="orient-tech", index=True)
    created_at  = db.Column(db.DateTime, default=now_tashkent_naive)

    def to_dict(self):
        import json as _json
        hiring_data = None
        schedule_data = None
        try:
            if self.hiring_json:
                hiring_data = _json.loads(self.hiring_json)
        except Exception:
            hiring_data = None
        try:
            if self.schedule_json:
                schedule_data = _json.loads(self.schedule_json)
        except Exception:
            schedule_data = None

        return {
            "id":          self.id,
            "employee_no": self.employee_no,
            "name":        self.name,
            "user_type":   self.user_type,
            "face_image":  self.face_image,
            "is_active":   self.is_active,
            "phone":       self.phone,
            "email":       self.email,
            "department":  self.department,
            "position":    self.position,
            "salary":      self.salary or 0.0,
            "work_mode":   self.work_mode or "oybay",
            "daily_rate":  self.daily_rate or 0.0,
            "hourly_rate": self.hourly_rate or 0.0,
            "shift_start": self.shift_start or "09:00",
            "shift_end":   self.shift_end or "18:00",
            "joined_date": self.joined_date,
            "status":      self.status or ("active" if self.is_active else "inactive"),
            "location":    self.location or "Toshkent, Bosh ofis",
            "skills":      self.skills,
            "hiring_data": hiring_data,
            "schedule_data": schedule_data,
            "domain":      self.domain or "orient-tech",
            "created_at":  self.created_at.isoformat() if self.created_at else None
        }


class AccessLog(db.Model):
    __tablename__ = "access_logs"

    id          = db.Column(db.Integer, primary_key=True)
    employee_no = db.Column(db.String(50))
    name        = db.Column(db.String(100))
    event_type  = db.Column(db.String(50))
    event_time  = db.Column(db.DateTime, default=now_tashkent_naive)
    similarity  = db.Column(db.Float)
    image_path  = db.Column(db.String(200))
    raw_data    = db.Column(db.Text)
    domain      = db.Column(db.String(100), default="orient-tech", index=True)

    def to_dict(self):
        return {
            "id":          self.id,
            "employee_no": self.employee_no,
            "name":        self.name,
            "event_type":  self.event_type,
            "event_time":  self.event_time.isoformat() if self.event_time else None,
            "similarity":  self.similarity,
            "image_path":  self.image_path,
            "domain":      self.domain or "orient-tech"
        }


class LeaveRequest(db.Model):
    __tablename__ = "leave_requests"

    id                  = db.Column(db.Integer, primary_key=True)
    domain              = db.Column(db.String(100), default="orient-tech", index=True)
    employee_no         = db.Column(db.String(50))
    employee_name       = db.Column(db.String(120), nullable=False)
    role                = db.Column(db.String(120))
    department          = db.Column(db.String(120))
    request_type        = db.Column(db.String(120), default="Mehnat ta'tili")
    start_date          = db.Column(db.String(20))
    end_date            = db.Column(db.String(20))
    days_count          = db.Column(db.Integer, default=1)
    dates_label         = db.Column(db.String(120))
    substitute_employee = db.Column(db.String(120))
    pay_type            = db.Column(db.String(120))
    reason              = db.Column(db.Text)
    document_name       = db.Column(db.String(200))
    status              = db.Column(db.String(30), default="Pending")
    reject_reason       = db.Column(db.Text)
    source              = db.Column(db.String(30), default="web")
    chat_id             = db.Column(db.String(50))
    created_at          = db.Column(db.DateTime, default=now_tashkent_naive)

    def to_dict(self):
        return {
            "id": f"ARZ-{self.id}",
            "dbId": self.id,
            "domain": self.domain or "orient-tech",
            "employeeId": self.employee_no or "",
            "employeeName": self.employee_name,
            "role": self.role or "Xodim",
            "department": self.department or "Umumiy",
            "type": self.request_type or "Mehnat ta'tili",
            "startDate": self.start_date or "",
            "endDate": self.end_date or "",
            "daysCount": self.days_count or 1,
            "dates": self.dates_label or f"{self.start_date or ''} - {self.end_date or ''} ({self.days_count or 1} kun)",
            "substituteEmployee": self.substitute_employee or "Mavjud emas",
            "payType": self.pay_type or "Pullik (Oylik saqlanadi)",
            "reason": self.reason or "",
            "documentAttached": self.document_name,
            "status": self.status or "Pending",
            "rejectReason": self.reject_reason,
            "source": self.source or "web",
            "createdAt": self.created_at.strftime("%d.%m.%Y %H:%M") if self.created_at else ""
        }


class ExcusedAbsence(db.Model):
    __tablename__ = "excused_absences"

    id                = db.Column(db.Integer, primary_key=True)
    domain            = db.Column(db.String(100), default="orient-tech", index=True)
    employee_no       = db.Column(db.String(50))
    employee_name     = db.Column(db.String(120), nullable=False)
    role              = db.Column(db.String(120))
    department        = db.Column(db.String(120))
    reason_category   = db.Column(db.String(150))
    start_date        = db.Column(db.String(20))
    end_date          = db.Column(db.String(20))
    duration_days     = db.Column(db.Integer, default=1)
    document_number   = db.Column(db.String(150))
    document_type     = db.Column(db.String(120))
    pay_status        = db.Column(db.String(20), default="paid")
    legal_article     = db.Column(db.String(150))
    notes             = db.Column(db.Text)
    document_attached = db.Column(db.String(200))
    status            = db.Column(db.String(30), default="Approved")
    created_at        = db.Column(db.DateTime, default=now_tashkent_naive)

    def to_dict(self):
        return {
            "id": f"SBB-{self.id}",
            "dbId": self.id,
            "domain": self.domain or "orient-tech",
            "employeeId": self.employee_no or "",
            "employeeName": self.employee_name,
            "role": self.role or "Xodim",
            "department": self.department or "Umumiy",
            "reasonCategory": self.reason_category or "Tibbiy ma'lumotnoma",
            "startDate": self.start_date or "",
            "endDate": self.end_date or "",
            "durationDays": self.duration_days or 1,
            "documentNumber": self.document_number or "",
            "documentType": self.document_type or "Spravka",
            "payStatus": self.pay_status or "paid",
            "legalArticle": self.legal_article or "",
            "notes": self.notes or "",
            "documentAttached": self.document_attached,
            "status": self.status or "Approved",
            "createdAt": self.created_at.strftime("%d.%m.%Y") if self.created_at else ""
        }


class Penalty(db.Model):
    __tablename__ = "penalties"

    id            = db.Column(db.Integer, primary_key=True)
    domain        = db.Column(db.String(100), default="orient-tech", index=True)
    employee_no   = db.Column(db.String(50), nullable=False)
    employee_name = db.Column(db.String(120), nullable=False)
    department    = db.Column(db.String(120))
    reason        = db.Column(db.String(200))
    penalty_type  = db.Column(db.String(80), default="Kechikish")
    amount        = db.Column(db.Float, default=0.0)
    date_str      = db.Column(db.String(40))
    status        = db.Column(db.String(30), default="pending")
    author        = db.Column(db.String(120), default="Buxgalteriya / HR")
    notes         = db.Column(db.Text)
    created_at    = db.Column(db.DateTime, default=now_tashkent_naive)

    def to_dict(self):
        return {
            "id": f"JRM-{self.id}",
            "dbId": self.id,
            "domain": self.domain or "orient-tech",
            "employeeId": self.employee_no,
            "employeeName": self.employee_name,
            "department": self.department or "Umumiy",
            "reason": self.reason or "",
            "type": self.penalty_type or "Intizom",
            "amount": int(self.amount or 0),
            "date": self.date_str or (self.created_at.strftime("%Y-%m-%d %H:%M") if self.created_at else ""),
            "status": self.status or "pending",
            "author": self.author or "Buxgalteriya / HR",
            "notes": self.notes or ""
        }


class HrDocument(db.Model):
    __tablename__ = "hr_documents"

    id            = db.Column(db.Integer, primary_key=True)
    domain        = db.Column(db.String(100), default="orient-tech", index=True)
    doc_number    = db.Column(db.String(80))
    employee_no   = db.Column(db.String(50))
    employee_name = db.Column(db.String(120), nullable=False)
    doc_type      = db.Column(db.String(150), nullable=False)
    category      = db.Column(db.String(100), default="Mehnat shartnomasi")
    start_date    = db.Column(db.String(30))
    end_date      = db.Column(db.String(30))
    file_path     = db.Column(db.String(255))
    file_size     = db.Column(db.String(40))
    sign_status   = db.Column(db.String(80), default="Tasdiqlangan")
    uploader      = db.Column(db.String(100), default="HR Admin")
    status        = db.Column(db.String(30), default="active")
    created_at    = db.Column(db.DateTime, default=now_tashkent_naive)

    def to_dict(self):
        return {
            "id": self.doc_number or f"DOC-{self.id}",
            "dbId": self.id,
            "domain": self.domain or "orient-tech",
            "employeeId": self.employee_no or "",
            "employeeName": self.employee_name,
            "name": self.doc_type,
            "type": self.doc_type,
            "category": self.category or "Mehnat shartnomasi",
            "startDate": self.start_date or "",
            "endDate": self.end_date or "Muddatsiz",
            "filePath": self.file_path or "",
            "fileSize": self.file_size or "—",
            "size": self.file_size or "—",
            "signStatus": self.sign_status or "Tasdiqlangan",
            "uploader": self.uploader or "HR Admin",
            "date": self.created_at.strftime("%d.%m.%Y") if self.created_at else "",
            "status": self.status or "active"
        }
