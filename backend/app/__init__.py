from flask import Flask
from flask_socketio import SocketIO
from flask_sqlalchemy import SQLAlchemy
from dotenv import load_dotenv
import os
import secrets

load_dotenv()

socketio = SocketIO()


def _resolve_secret_key():
    env_key = os.getenv("SECRET_KEY")
    if env_key and env_key != "dev-secret-key":
        return env_key
    secret_file = os.path.join("data", ".secret_key")
    os.makedirs("data", exist_ok=True)
    if os.path.exists(secret_file):
        try:
            with open(secret_file, "r", encoding="utf-8") as f:
                saved = f.read().strip()
                if len(saved) >= 32:
                    return saved
        except Exception:
            pass
    generated = secrets.token_hex(32)
    try:
        with open(secret_file, "w", encoding="utf-8") as f:
            f.write(generated)
    except Exception:
        pass
    return generated


def create_app():
    app = Flask(__name__, template_folder="../templates", static_folder="../static")

    # Sozlamalar
    app.config["SECRET_KEY"]              = _resolve_secret_key()
    app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL", "sqlite:///hikvision.db")
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    app.config["MAX_CONTENT_LENGTH"]      = 10 * 1024 * 1024  # 10MB rasm limiti

    # DB va SocketIO boshlash
    from app.models.models import db
    from app.utils.db_migrate import migrate_sqlite_schema
    db.init_app(app)

    async_mode = os.getenv("SOCKETIO_ASYNC_MODE")
    if not async_mode:
        try:
            import eventlet  # noqa: F401
            async_mode = "eventlet"
        except ImportError:
            async_mode = "threading"
    socketio.init_app(app, cors_allowed_origins="*", async_mode=async_mode)

    # Blueprint'larni ro'yxatga olish
    from app.routes.api import device_bp
    from app.routes.hr import hr_bp
    from app.routes.web import web_bp
    from app.routes.superadmin import superadmin_bp
    app.register_blueprint(device_bp)
    app.register_blueprint(hr_bp)
    app.register_blueprint(web_bp)
    app.register_blueprint(superadmin_bp)

    # DB jadvallarini yaratish va mavjud SQLite bazani xavfsiz yangilash
    with app.app_context():
        db.create_all()
        migrate_sqlite_schema(db)

    @app.after_request
    def add_cors_headers(response):
        response.headers.setdefault("Access-Control-Allow-Origin", "*")
        response.headers.setdefault(
            "Access-Control-Allow-Headers",
            "Content-Type, Authorization, X-Company-Domain"
        )
        response.headers.setdefault(
            "Access-Control-Allow-Methods",
            "GET, POST, PUT, DELETE, OPTIONS"
        )
        return response

    return app
