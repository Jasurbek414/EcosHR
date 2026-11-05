from flask import Blueprint, render_template

web_bp = Blueprint("web", __name__)

@web_bp.route("/")
def dashboard():
    return render_template("dashboard.html")

@web_bp.route("/users")
def users_page():
    return render_template("users.html")

@web_bp.route("/logs")
def logs_page():
    return render_template("logs.html")
