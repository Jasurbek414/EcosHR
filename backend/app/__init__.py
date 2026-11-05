from flask import Flask
from flask_socketio import SocketIO
from flask_sqlalchemy import SQLAlchemy
from dotenv import load_dotenv
import os

load_dotenv()

socketio = SocketIO()

def create_app():
    app = Flask(__name__, template_folder="../templates", static_folder="../static")

    # Sozlamalar
    app.config["SECRET_KEY"]        = os.getenv("SECRET_KEY", "dev-secret-key")
    app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL", "sqlite:///hikvision.db")
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024  # 5MB rasm limiti

    # DB va SocketIO boshlash
    from app.models.models import db
    db.init_app(app)
    socketio.init_app(app, cors_allowed_origins="*", async_mode="eventlet")

    # Blueprint'larni ro'yxatga olish
    from app.routes.api import device_bp
    from app.routes.web import web_bp
    from app.routes.superadmin import superadmin_bp
    app.register_blueprint(device_bp)
    app.register_blueprint(web_bp)
    app.register_blueprint(superadmin_bp)

    # DB jadvallarini yaratish
    with app.app_context():
        db.create_all()

    return app
