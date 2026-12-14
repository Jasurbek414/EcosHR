import os
from flask import Blueprint, jsonify, render_template, current_app

web_bp = Blueprint("web", __name__)


def _template_exists(name: str) -> bool:
    tpl_dir = current_app.template_folder
    if not tpl_dir:
        return False
    return os.path.exists(os.path.join(current_app.root_path, tpl_dir, name))


@web_bp.route("/")
def dashboard():
    if _template_exists("dashboard.html"):
        return render_template("dashboard.html")
    return jsonify({
        "service": "EcosHR API",
        "status": "running",
        "web_url": "https://ecoshr.uz",
        "health": "/api/isup/status"
    })


@web_bp.route("/users")
def users_page():
    if _template_exists("users.html"):
        return render_template("users.html")
    return jsonify({"success": True, "endpoint": "/api/users"})


@web_bp.route("/logs")
def logs_page():
    if _template_exists("logs.html"):
        return render_template("logs.html")
    return jsonify({"success": True, "endpoint": "/api/logs"})
