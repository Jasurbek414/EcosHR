"""Idempotent SQLite schema migration helpers for existing EcosHR databases."""

from sqlalchemy import text


USER_EXTRA_COLUMNS = {
    "email": "VARCHAR(120)",
    "work_mode": "VARCHAR(20) DEFAULT 'oybay'",
    "daily_rate": "FLOAT DEFAULT 0.0",
    "hourly_rate": "FLOAT DEFAULT 0.0",
    "shift_start": "VARCHAR(10) DEFAULT '09:00'",
    "shift_end": "VARCHAR(10) DEFAULT '18:00'",
    "joined_date": "VARCHAR(30)",
    "status": "VARCHAR(20) DEFAULT 'active'",
    "location": "VARCHAR(150)",
    "skills": "TEXT",
    "hiring_json": "TEXT",
    "schedule_json": "TEXT",
}


def migrate_sqlite_schema(db):
    """Ensure SQLite tables have latest columns and composite unique constraint on users."""
    engine = db.engine
    if engine.dialect.name != "sqlite":
        return

    with engine.begin() as conn:
        # 1. Check existing columns in users
        cols = {
            row[1]
            for row in conn.execute(text("PRAGMA table_info(users)")).fetchall()
        }
        if not cols:
            return

        for col_name, col_def in USER_EXTRA_COLUMNS.items():
            if col_name not in cols:
                conn.execute(text(f"ALTER TABLE users ADD COLUMN {col_name} {col_def}"))

        # 2. Check if users table still has legacy single-column UNIQUE on employee_no
        create_sql_row = conn.execute(
            text("SELECT sql FROM sqlite_master WHERE type='table' AND name='users'")
        ).fetchone()
        create_sql = create_sql_row[0] if create_sql_row and create_sql_row[0] else ""

        if "uq_user_employee_domain" not in create_sql:
            conn.execute(text("PRAGMA foreign_keys=OFF"))
            conn.execute(text("""
                CREATE TABLE users_new (
                    id INTEGER PRIMARY KEY,
                    employee_no VARCHAR(50) NOT NULL,
                    name VARCHAR(100) NOT NULL,
                    user_type VARCHAR(20) DEFAULT 'normal',
                    face_image VARCHAR(200),
                    is_active BOOLEAN DEFAULT 1,
                    phone VARCHAR(30),
                    email VARCHAR(120),
                    department VARCHAR(100),
                    position VARCHAR(100),
                    salary FLOAT DEFAULT 0.0,
                    work_mode VARCHAR(20) DEFAULT 'oybay',
                    daily_rate FLOAT DEFAULT 0.0,
                    hourly_rate FLOAT DEFAULT 0.0,
                    shift_start VARCHAR(10) DEFAULT '09:00',
                    shift_end VARCHAR(10) DEFAULT '18:00',
                    joined_date VARCHAR(30),
                    status VARCHAR(20) DEFAULT 'active',
                    location VARCHAR(150),
                    skills TEXT,
                    hiring_json TEXT,
                    schedule_json TEXT,
                    domain VARCHAR(100) DEFAULT 'orient-tech',
                    created_at DATETIME,
                    CONSTRAINT uq_user_employee_domain UNIQUE (employee_no, domain)
                )
            """))
            conn.execute(text("""
                INSERT INTO users_new (
                    id, employee_no, name, user_type, face_image, is_active,
                    phone, email, department, position, salary,
                    work_mode, daily_rate, hourly_rate, shift_start, shift_end,
                    joined_date, status, location, skills, hiring_json, schedule_json, domain, created_at
                )
                SELECT
                    id, employee_no, name, user_type, face_image, is_active,
                    phone, email, department, position, salary,
                    COALESCE(work_mode, 'oybay'), COALESCE(daily_rate, 0.0), COALESCE(hourly_rate, 0.0),
                    COALESCE(shift_start, '09:00'), COALESCE(shift_end, '18:00'),
                    joined_date, COALESCE(status, 'active'), location, skills,
                    hiring_json, schedule_json,
                    COALESCE(domain, 'orient-tech'), created_at
                FROM users
            """))
            conn.execute(text("DROP TABLE users"))
            conn.execute(text("ALTER TABLE users_new RENAME TO users"))
            conn.execute(text("CREATE INDEX IF NOT EXISTS ix_users_domain ON users (domain)"))
            conn.execute(text("PRAGMA foreign_keys=ON"))
