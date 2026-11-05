from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = "users"

    id          = db.Column(db.Integer, primary_key=True)
    employee_no = db.Column(db.String(50), unique=True, nullable=False)
    name        = db.Column(db.String(100), nullable=False)
    user_type   = db.Column(db.String(20), default="normal")
    face_image  = db.Column(db.String(200))
    is_active   = db.Column(db.Boolean, default=True)
    phone       = db.Column(db.String(30))
    department  = db.Column(db.String(100))
    position    = db.Column(db.String(100))
    salary      = db.Column(db.Float, default=0.0)
    domain      = db.Column(db.String(100), default="orient-tech", index=True)
    created_at  = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id":          self.id,
            "employee_no": self.employee_no,
            "name":        self.name,
            "user_type":   self.user_type,
            "face_image":  self.face_image,
            "is_active":   self.is_active,
            "phone":       self.phone,
            "department":  self.department,
            "position":    self.position,
            "salary":      self.salary or 0.0,
            "domain":      self.domain or "orient-tech",
            "created_at":  self.created_at.isoformat() if self.created_at else None
        }


class AccessLog(db.Model):
    __tablename__ = "access_logs"

    id          = db.Column(db.Integer, primary_key=True)
    employee_no = db.Column(db.String(50))
    name        = db.Column(db.String(100))
    event_type  = db.Column(db.String(50))
    event_time  = db.Column(db.DateTime, default=datetime.utcnow)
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
