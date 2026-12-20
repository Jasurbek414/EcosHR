"""HR operational routes: timesheet, dashboard summary, leaves, excused absences, penalties, documents."""

import datetime
import json
import os
import re
from flask import Blueprint, jsonify, request
from app.models.models import (
    AccessLog,
    ExcusedAbsence,
    HrDocument,
    LeaveRequest,
    Penalty,
    User,
    db,
)
from app.routes.api import BOT_DATA_FILE, _get_current_domain, _load_settings
from app.utils.security import require_admin, require_auth
from app.utils.timezone import now_tashkent_naive

hr_bp = Blueprint("hr", __name__)

UZ_WEEKDAYS = ["Yak", "Dush", "Sesh", "Chor", "Pay", "Juma", "Shan"]
UZ_MONTHS = ["yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avg", "sen", "okt", "noy", "dek"]


def _parse_hhmm(value: str | None, default_h: int = 9, default_m: int = 0) -> tuple[int, int]:
    try:
        parts = str(value or "").strip().split(":")
        return int(parts[0]), int(parts[1])
    except Exception:
        return default_h, default_m


def _date_range_list(start_str: str, end_str: str) -> list[datetime.date]:
    try:
        start_d = datetime.date.fromisoformat(start_str)
        end_d = datetime.date.fromisoformat(end_str)
    except Exception:
        today = now_tashkent_naive().date()
        start_d = today.replace(day=1)
        next_month = (start_d.replace(day=28) + datetime.timedelta(days=4)).replace(day=1)
        end_d = next_month - datetime.timedelta(days=1)
    if start_d > end_d:
        start_d, end_d = end_d, start_d
    # Cap at 93 days for performance
    days = []
    cur = start_d
    while cur <= end_d and len(days) < 93:
        days.append(cur)
        cur += datetime.timedelta(days=1)
    return days


def _date_in_range(day: datetime.date, start_str: str | None, end_str: str | None) -> bool:
    if not start_str:
        return False
    try:
        s = datetime.date.fromisoformat(start_str[:10])
        e = datetime.date.fromisoformat(end_str[:10]) if end_str else s
        return s <= day <= e
    except Exception:
        return False


# ─────────────────────────────────────────
# REAL DAVOMAT TABELI (TIMESHEET MATRIX)
# ─────────────────────────────────────────
@hr_bp.route("/api/attendance/timesheet", methods=["GET"])
@require_auth
def get_timesheet_matrix():
    """Haqiqiy User, AccessLog, LeaveRequest va ExcusedAbsence asosida Excel tabel matritsasi."""
    domain = _get_current_domain()
    today = now_tashkent_naive().date()

    default_start = today.replace(day=1).isoformat()
    next_m = (today.replace(day=28) + datetime.timedelta(days=4)).replace(day=1)
    default_end = (next_m - datetime.timedelta(days=1)).isoformat()

    start_str = request.args.get("start_date") or default_start
    end_str = request.args.get("end_date") or default_end
    days = _date_range_list(start_str, end_str)

    settings = _load_settings()
    schedule_cfg = settings.get("schedule_info", {})
    default_shift_start = schedule_cfg.get("startTime", "09:00")
    default_grace = int(schedule_cfg.get("lateGraceMinutes") or 5)

    users = User.query.filter(User.domain == domain).order_by(User.id.asc()).all()
    if not users:
        return jsonify({
            "success": True,
            "domain": domain,
            "startDate": days[0].isoformat(),
            "endDate": days[-1].isoformat(),
            "workingDaysCount": sum(1 for d in days if d.weekday() < 5),
            "employees": []
        })

    range_start_dt = datetime.datetime.combine(days[0], datetime.time.min)
    range_end_dt = datetime.datetime.combine(days[-1], datetime.time.max)

    logs = (
        AccessLog.query.filter(
            AccessLog.domain == domain,
            AccessLog.event_type != "heartbeat",
            AccessLog.event_time >= range_start_dt,
            AccessLog.event_time <= range_end_dt,
        )
        .order_by(AccessLog.event_time.asc())
        .all()
    )

    logs_by_emp_day: dict[tuple[str, str], list[datetime.datetime]] = {}
    for lg in logs:
        if not lg.event_time or not lg.employee_no:
            continue
        key = (str(lg.employee_no), lg.event_time.strftime("%Y-%m-%d"))
        logs_by_emp_day.setdefault(key, []).append(lg.event_time)

    approved_leaves = LeaveRequest.query.filter_by(domain=domain, status="Approved").all()
    approved_excused = ExcusedAbsence.query.filter_by(domain=domain, status="Approved").all()

    working_days_count = sum(1 for d in days if d.weekday() < 5)
    plan_hours_total = working_days_count * 8

    rows = []
    for u in users:
        emp_no = str(u.employee_no)
        sh_h, sh_m = _parse_hhmm(u.shift_start or default_shift_start, 9, 0)

        emp_leaves = [lv for lv in approved_leaves if str(lv.employee_no) == emp_no or lv.employee_name == u.name]
        emp_excused = [ex for ex in approved_excused if str(ex.employee_no) == emp_no or ex.employee_name == u.name]

        total_hours = 0.0
        total_late_min = 0
        late_count = 0
        present_days = 0
        leave_days = 0
        absent_days = 0
        daily_records = []

        for d in days:
            d_iso = d.isoformat()
            uz_dow = UZ_WEEKDAYS[(d.weekday() + 1) % 7]
            is_weekend = d.weekday() >= 5

            if is_weekend:
                daily_records.append({
                    "date": d_iso,
                    "dayNumber": d.day,
                    "dayOfWeek": uz_dow,
                    "isWeekend": True,
                    "status": "weekend",
                    "code": "D",
                    "label": "Dam olish",
                    "inTime": None,
                    "outTime": None,
                    "hours": 0,
                    "lateMinutes": 0
                })
                continue

            if any(_date_in_range(d, lv.start_date, lv.end_date) for lv in emp_leaves):
                total_hours += 8
                leave_days += 1
                daily_records.append({
                    "date": d_iso,
                    "dayNumber": d.day,
                    "dayOfWeek": uz_dow,
                    "isWeekend": False,
                    "status": "leave",
                    "code": "T",
                    "label": "Mehnat ta'tili",
                    "inTime": "—",
                    "outTime": "—",
                    "hours": 8,
                    "lateMinutes": 0
                })
                continue

            if any(_date_in_range(d, ex.start_date, ex.end_date) for ex in emp_excused):
                total_hours += 8
                leave_days += 1
                daily_records.append({
                    "date": d_iso,
                    "dayNumber": d.day,
                    "dayOfWeek": uz_dow,
                    "isWeekend": False,
                    "status": "excused",
                    "code": "S",
                    "label": "Sababli (Spravka)",
                    "inTime": "—",
                    "outTime": "—",
                    "hours": 8,
                    "lateMinutes": 0
                })
                continue

            times = logs_by_emp_day.get((emp_no, d_iso), [])
            if times:
                first_in = times[0]
                last_out = times[-1] if len(times) > 1 else None
                designated_start = first_in.replace(hour=sh_h, minute=sh_m, second=0, microsecond=0)

                if first_in <= designated_start:
                    effective_in = designated_start
                    late_mins = 0
                    is_late = False
                else:
                    effective_in = first_in
                    diff_m = int((first_in - designated_start).total_seconds() / 60.0)
                    late_mins = diff_m if diff_m > default_grace else 0
                    is_late = late_mins > 0

                if last_out:
                    worked_hrs = max(0.0, round((last_out - effective_in).total_seconds() / 3600.0, 1))
                elif d == today:
                    now_t = now_tashkent_naive()
                    worked_hrs = max(0.0, min(8.0, round((now_t - effective_in).total_seconds() / 3600.0, 1)))
                else:
                    worked_hrs = 8.0 if not is_late else max(1.0, round(8.0 - late_mins / 60.0, 1))

                total_hours += worked_hrs
                present_days += 1
                if is_late:
                    total_late_min += late_mins
                    late_count += 1

                daily_records.append({
                    "date": d_iso,
                    "dayNumber": d.day,
                    "dayOfWeek": uz_dow,
                    "isWeekend": False,
                    "status": "late" if is_late else "on_time",
                    "code": "K" if is_late else "V",
                    "label": f"{late_mins} daqiqa kechikkan" if is_late else "Vaqtida",
                    "inTime": first_in.strftime("%H:%M:%S"),
                    "outTime": last_out.strftime("%H:%M:%S") if last_out else ("Ishda" if d == today else "—"),
                    "hours": worked_hrs,
                    "lateMinutes": late_mins
                })
            else:
                if d >= today:
                    daily_records.append({
                        "date": d_iso,
                        "dayNumber": d.day,
                        "dayOfWeek": uz_dow,
                        "isWeekend": False,
                        "status": "pending",
                        "code": "—",
                        "label": "Kutilmoqda",
                        "inTime": None,
                        "outTime": None,
                        "hours": 0,
                        "lateMinutes": 0
                    })
                else:
                    absent_days += 1
                    daily_records.append({
                        "date": d_iso,
                        "dayNumber": d.day,
                        "dayOfWeek": uz_dow,
                        "isWeekend": False,
                        "status": "absent",
                        "code": "Q",
                        "label": "Kelmadi (Face ID qaydi yo'q)",
                        "inTime": None,
                        "outTime": None,
                        "hours": 0,
                        "lateMinutes": 0
                    })

        elapsed_workdays = sum(1 for d in days if d.weekday() < 5 and d < today)
        denom = max(1, elapsed_workdays if elapsed_workdays > 0 else working_days_count)
        attendance_rate = min(100.0, round(((present_days + leave_days) / denom) * 100.0, 1))

        rows.append({
            "id": emp_no,
            "name": u.name,
            "role": u.position or "Xodim",
            "department": u.department or "Umumiy",
            "avatar": f"/{u.face_image}" if u.face_image and not u.face_image.startswith("http") else u.face_image,
            "workMode": u.work_mode or "oybay",
            "dailyRecords": daily_records,
            "totalHoursWorked": round(total_hours, 1),
            "planHours": plan_hours_total,
            "hoursDiff": round(total_hours - plan_hours_total, 1),
            "totalLateMinutes": total_late_min,
            "lateCount": late_count,
            "presentDays": present_days,
            "leaveDays": leave_days,
            "absentDays": absent_days,
            "attendanceRate": attendance_rate
        })

    return jsonify({
        "success": True,
        "domain": domain,
        "startDate": days[0].isoformat(),
        "endDate": days[-1].isoformat(),
        "workingDaysCount": working_days_count,
        "employees": rows
    })


# ─────────────────────────────────────────
# REAL DASHBOARD & REPORTS SUMMARY
# ─────────────────────────────────────────
@hr_bp.route("/api/dashboard/summary", methods=["GET"])
@require_auth
def get_dashboard_summary():
    """Haqiqiy DB asosidagi Dashboard va Hisobotlar jamlanmasi."""
    domain = _get_current_domain()
    today = now_tashkent_naive().date()
    today_start = datetime.datetime.combine(today, datetime.time.min)
    today_end = datetime.datetime.combine(today, datetime.time.max)

    users = User.query.filter(User.domain == domain).all()
    total_employees = len(users)

    today_logs = AccessLog.query.filter(
        AccessLog.domain == domain,
        AccessLog.event_type != "heartbeat",
        AccessLog.event_time >= today_start,
        AccessLog.event_time <= today_end,
    ).order_by(AccessLog.event_time.asc()).all()

    first_in_by_emp: dict[str, datetime.datetime] = {}
    for lg in today_logs:
        if lg.employee_no and lg.employee_no not in first_in_by_emp and lg.event_time:
            first_in_by_emp[str(lg.employee_no)] = lg.event_time

    late_today = 0
    for emp_no, dt in first_in_by_emp.items():
        sh = dt.replace(hour=9, minute=0, second=0, microsecond=0)
        if (dt - sh).total_seconds() > 300:
            late_today += 1

    approved_leaves = LeaveRequest.query.filter_by(domain=domain, status="Approved").all()
    on_leave_today = sum(1 for lv in approved_leaves if _date_in_range(today, lv.start_date, lv.end_date))
    pending_leaves = LeaveRequest.query.filter_by(domain=domain, status="Pending").count()

    present_today = len(first_in_by_emp)
    absent_today = max(0, total_employees - present_today - on_leave_today)
    attendance_rate = round((present_today / total_employees) * 100.0, 1) if total_employees > 0 else 0.0

    # Weekly attendance for last 5 days
    weekly_attendance = []
    for offset in range(4, -1, -1):
        d = today - datetime.timedelta(days=offset)
        ds = datetime.datetime.combine(d, datetime.time.min)
        de = datetime.datetime.combine(d, datetime.time.max)
        day_logs = AccessLog.query.filter(
            AccessLog.domain == domain,
            AccessLog.event_type != "heartbeat",
            AccessLog.event_time >= ds,
            AccessLog.event_time <= de,
        ).order_by(AccessLog.event_time.asc()).all()
        day_emps: dict[str, datetime.datetime] = {}
        for lg in day_logs:
            if lg.employee_no and lg.employee_no not in day_emps and lg.event_time:
                day_emps[str(lg.employee_no)] = lg.event_time
        day_late = sum(1 for dt in day_emps.values() if (dt - dt.replace(hour=9, minute=0, second=0, microsecond=0)).total_seconds() > 300)
        cnt = len(day_emps)
        rate = round((cnt / total_employees) * 100.0, 1) if total_employees > 0 else 0.0
        uz_day = UZ_WEEKDAYS[(d.weekday() + 1) % 7]
        weekly_attendance.append({
            "day": uz_day,
            "fullDay": f"{d.strftime('%d.%m')} ({uz_day})" + (" — Bugun" if d == today else ""),
            "rate": rate,
            "count": cnt,
            "late": day_late,
            "isToday": d == today
        })

    # Department breakdown & real salary sum
    dept_map: dict[str, dict] = {}
    total_salary_sum = 0.0
    for u in users:
        dept = u.department or "Umumiy"
        sal = float(u.salary or 0.0)
        total_salary_sum += sal
        if dept not in dept_map:
            dept_map[dept] = {"name": dept, "count": 0, "salarySum": 0.0, "presentToday": 0}
        dept_map[dept]["count"] += 1
        dept_map[dept]["salarySum"] += sal
        if str(u.employee_no) in first_in_by_emp:
            dept_map[dept]["presentToday"] += 1

    colors = ["bg-indigo-500", "bg-cyan-500", "bg-purple-500", "bg-amber-500", "bg-emerald-500", "bg-rose-500"]
    department_stats = []
    for idx, (dname, info) in enumerate(dept_map.items()):
        pct = round((info["count"] / total_employees) * 100) if total_employees > 0 else 0
        sal_mln = round(info["salarySum"] / 1_000_000.0, 1)
        att_pct = round((info["presentToday"] / info["count"]) * 100.0, 1) if info["count"] > 0 else 0.0
        department_stats.append({
            "name": dname,
            "count": info["count"],
            "percent": pct,
            "budget": f"{sal_mln} mln",
            "salarySum": int(info["salarySum"]),
            "attendance": att_pct,
            "color": colors[idx % len(colors)]
        })

    penalties_sum = sum(float(p.amount or 0) for p in Penalty.query.filter_by(domain=domain, status="deducted").all())

    return jsonify({
        "success": True,
        "summary": {
            "totalEmployees": total_employees,
            "presentToday": present_today,
            "lateToday": late_today,
            "absentToday": absent_today,
            "onLeaveToday": on_leave_today,
            "pendingLeaves": pending_leaves,
            "attendanceRate": attendance_rate,
            "totalPayrollBudget": int(total_salary_sum),
            "averageSalary": int(total_salary_sum / total_employees) if total_employees > 0 else 0,
            "deductedPenalties": int(penalties_sum),
            "weeklyAttendance": weekly_attendance,
            "departmentStats": department_stats,
        }
    })


# ─────────────────────────────────────────
# ARIZALAR (LEAVE REQUESTS) CRUD
# ─────────────────────────────────────────
@hr_bp.route("/api/leaves", methods=["GET"])
@require_auth
def list_leaves():
    domain = _get_current_domain()
    db_leaves = [lv.to_dict() for lv in LeaveRequest.query.filter_by(domain=domain).order_by(LeaveRequest.id.desc()).all()]

    # Merge legacy Telegram bot_data.json leaves (for backward compatibility with telegram_bot)
    if os.path.exists(BOT_DATA_FILE):
        try:
            with open(BOT_DATA_FILE, "r", encoding="utf-8") as f:
                tg_leaves = json.load(f).get("leave_requests", [])
            existing_reasons = {(l["employeeName"], l["reason"]) for l in db_leaves}
            for item in reversed(tg_leaves):
                tg_domain = (item.get("domain") or "orient-tech").lower()
                if tg_domain != domain:
                    continue
                if (item.get("name"), item.get("text")) in existing_reasons:
                    continue
                st_raw = str(item.get("status", "pending")).lower()
                st_norm = "Approved" if st_raw == "approved" else ("Rejected" if st_raw == "rejected" else "Pending")
                db_leaves.append({
                    "id": f"TG-{item.get('id')}",
                    "dbId": item.get("id"),
                    "domain": tg_domain,
                    "employeeId": str(item.get("emp_no") or ""),
                    "employeeName": item.get("name") or "Xodim",
                    "role": "Xodim (Telegram)",
                    "department": "Telegram Bot",
                    "type": "Telegram orqali ariza",
                    "dates": item.get("created_at") or "Yaqinda",
                    "daysCount": 1,
                    "substituteEmployee": "—",
                    "payType": "Kelishilgan tartibda",
                    "reason": item.get("text") or "",
                    "documentAttached": None,
                    "status": st_norm,
                    "source": "telegram",
                    "createdAt": item.get("created_at") or ""
                })
        except Exception:
            pass

    return jsonify({"success": True, "leaves": db_leaves})


@hr_bp.route("/api/leaves", methods=["POST"])
@require_auth
def create_leave():
    domain = _get_current_domain()
    data = request.get_json(silent=True) or dict(request.form)
    emp_no = str(data.get("employeeId") or data.get("employee_no") or "").strip()
    emp_name = str(data.get("employeeName") or "").strip()
    if not emp_name and emp_no:
        u = User.query.filter_by(employee_no=emp_no, domain=domain).first()
        if u:
            emp_name = u.name
    if not emp_name:
        return jsonify({"success": False, "error": "Xodim ma'lumoti ko'rsatilishi shart"}), 400

    start_date = str(data.get("startDate") or now_tashkent_naive().strftime("%Y-%m-%d"))
    end_date = str(data.get("endDate") or start_date)
    try:
        s_dt = datetime.date.fromisoformat(start_date[:10])
        e_dt = datetime.date.fromisoformat(end_date[:10])
        days_count = max(1, (e_dt - s_dt).days + 1)
    except Exception:
        days_count = int(data.get("daysCount") or 1)

    lv = LeaveRequest(
        domain=domain,
        employee_no=emp_no,
        employee_name=emp_name,
        role=data.get("role") or "Xodim",
        department=data.get("department") or "Umumiy",
        request_type=data.get("type") or "Mehnat ta'tili",
        start_date=start_date,
        end_date=end_date,
        days_count=days_count,
        dates_label=data.get("dates") or f"{start_date} — {end_date} ({days_count} kun)",
        substitute_employee=data.get("substituteEmployee") or "Mavjud emas",
        pay_type=data.get("payType") or "Pullik (Oylik saqlanadi)",
        reason=data.get("reason") or "",
        document_name=data.get("documentAttached"),
        status=data.get("status") or "Pending",
        source="web",
    )
    db.session.add(lv)
    db.session.commit()
    return jsonify({"success": True, "leave": lv.to_dict()})


@hr_bp.route("/api/leaves/<req_id>/decision", methods=["POST"])
@require_admin
def decide_leave(req_id):
    domain = _get_current_domain()
    data = request.get_json(silent=True) or dict(request.form)
    raw_status = str(data.get("status", "Approved")).strip()
    norm_status = "Approved" if raw_status.lower() == "approved" else ("Rejected" if raw_status.lower() == "rejected" else raw_status)
    reject_reason = data.get("rejectReason")

    # 1. Check TG-<id> or numeric Telegram bot_data.json
    if str(req_id).startswith("TG-") or str(req_id).isdigit():
        num_id = int(str(req_id).replace("TG-", ""))
        if not str(req_id).startswith("TG-"):
            # Try SQLite first when numeric
            lv = LeaveRequest.query.filter_by(id=num_id, domain=domain).first()
            if lv:
                lv.status = norm_status
                if reject_reason:
                    lv.reject_reason = reject_reason
                db.session.commit()
                return jsonify({"success": True, "leave": lv.to_dict()})

        # Telegram bot_data.json update + notify
        if os.path.exists(BOT_DATA_FILE):
            with open(BOT_DATA_FILE, "r", encoding="utf-8") as f:
                bdata = json.load(f)
            target = next((l for l in bdata.get("leave_requests", []) if int(l.get("id", -1)) == num_id), None)
            if target:
                target["status"] = norm_status.lower()
                with open(BOT_DATA_FILE, "w", encoding="utf-8") as f:
                    json.dump(bdata, f, ensure_ascii=False, indent=2)
                token = _load_settings().get("telegram_bot", {}).get("bot_token")
                chat_id = target.get("chat_id")
                if token and chat_id:
                    status_text = "✅ <b>MA'QULLANDI</b>" if norm_status == "Approved" else "❌ <b>RAD ETILDI</b>"
                    msg = (
                        f"🔔 <b>ARIZANGIZ KO'RIB CHIQILDI</b>\n\n"
                        f"Hurmatli <b>{target.get('name')}</b>!\n"
                        f"Sizning <i>«{target.get('text')}»</i> mazmunidagi arizangiz ma'muriyat tomonidan {status_text}."
                    )
                    try:
                        import requests as req
                        req.post(f"https://api.telegram.org/bot{token}/sendMessage", json={"chat_id": chat_id, "text": msg, "parse_mode": "HTML"}, timeout=3)
                    except Exception:
                        pass
                return jsonify({"success": True, "leave": target})

    # 2. Standard ARZ-<id> SQLite lookup
    clean_id = int(str(req_id).replace("ARZ-", "")) if str(req_id).replace("ARZ-", "").isdigit() else -1
    lv = LeaveRequest.query.filter_by(id=clean_id, domain=domain).first()
    if not lv:
        return jsonify({"success": False, "error": "Bunday ariza topilmadi"}), 404

    lv.status = norm_status
    if reject_reason is not None:
        lv.reject_reason = reject_reason
    db.session.commit()
    return jsonify({"success": True, "leave": lv.to_dict()})


# ─────────────────────────────────────────
# SABABLI QOLDIRISHLAR (EXCUSED ABSENCES) CRUD
# ─────────────────────────────────────────
@hr_bp.route("/api/excused", methods=["GET"])
@require_auth
def list_excused():
    domain = _get_current_domain()
    items = ExcusedAbsence.query.filter_by(domain=domain).order_by(ExcusedAbsence.id.desc()).all()
    return jsonify({"success": True, "excused": [x.to_dict() for x in items]})


@hr_bp.route("/api/excused", methods=["POST"])
@require_auth
def create_excused():
    domain = _get_current_domain()
    data = request.get_json(silent=True) or dict(request.form)
    emp_no = str(data.get("employeeId") or "").strip()
    emp_name = str(data.get("employeeName") or "").strip()
    if not emp_name and emp_no:
        u = User.query.filter_by(employee_no=emp_no, domain=domain).first()
        if u:
            emp_name = u.name
    if not emp_name:
        return jsonify({"success": False, "error": "Xodim tanlanishi shart"}), 400

    item = ExcusedAbsence(
        domain=domain,
        employee_no=emp_no,
        employee_name=emp_name,
        role=data.get("role") or "Mutaxassis",
        department=data.get("department") or "Umumiy",
        reason_category=data.get("reasonCategory") or "Tibbiy ma'lumotnoma",
        start_date=data.get("startDate") or now_tashkent_naive().strftime("%Y-%m-%d"),
        end_date=data.get("endDate") or data.get("startDate") or now_tashkent_naive().strftime("%Y-%m-%d"),
        duration_days=int(data.get("durationDays") or 1),
        document_number=data.get("documentNumber") or "",
        document_type=data.get("documentType") or "Spravka",
        pay_status=data.get("payStatus") or "paid",
        legal_article=data.get("legalArticle") or "",
        notes=data.get("notes") or "",
        document_attached=data.get("documentAttached"),
        status=data.get("status") or "Approved"
    )
    db.session.add(item)
    db.session.commit()
    return jsonify({"success": True, "excused": item.to_dict()})


@hr_bp.route("/api/excused/<item_id>", methods=["PUT", "POST"])
@require_admin
def update_excused(item_id):
    domain = _get_current_domain()
    clean_id = int(str(item_id).replace("SBB-", "")) if str(item_id).replace("SBB-", "").isdigit() else -1
    item = ExcusedAbsence.query.filter_by(id=clean_id, domain=domain).first()
    if not item:
        return jsonify({"success": False, "error": "Topilmadi"}), 404
    data = request.get_json(silent=True) or {}
    if "status" in data:
        item.status = data["status"]
    if "notes" in data:
        item.notes = data["notes"]
    db.session.commit()
    return jsonify({"success": True, "excused": item.to_dict()})


# ─────────────────────────────────────────
# JARIMALAR (PENALTIES) CRUD
# ─────────────────────────────────────────
@hr_bp.route("/api/penalties", methods=["GET"])
@require_auth
def list_penalties():
    domain = _get_current_domain()
    items = Penalty.query.filter_by(domain=domain).order_by(Penalty.id.desc()).all()
    return jsonify({"success": True, "penalties": [p.to_dict() for p in items]})


@hr_bp.route("/api/penalties", methods=["POST"])
@require_admin
def create_penalty():
    domain = _get_current_domain()
    data = request.get_json(silent=True) or dict(request.form)
    emp_no = str(data.get("employeeId") or "").strip()
    emp_name = str(data.get("employeeName") or "").strip()
    dept = data.get("department")
    if emp_no:
        u = User.query.filter_by(employee_no=emp_no, domain=domain).first()
        if u:
            emp_name = emp_name or u.name
            dept = dept or u.department
    if not emp_no or not emp_name:
        return jsonify({"success": False, "error": "Xodim ko'rsatilishi shart"}), 400

    p = Penalty(
        domain=domain,
        employee_no=emp_no,
        employee_name=emp_name,
        department=dept or "Umumiy",
        reason=data.get("reason") or "Intizomiy jarima",
        penalty_type=data.get("type") or "Kechikish",
        amount=float(data.get("amount") or 0),
        date_str=data.get("date") or now_tashkent_naive().strftime("%Y-%m-%d %H:%M"),
        status=data.get("status") or "pending",
        author=data.get("author") or "Buxgalteriya / HR",
        notes=data.get("notes") or ""
    )
    db.session.add(p)
    db.session.commit()
    return jsonify({"success": True, "penalty": p.to_dict()})


@hr_bp.route("/api/penalties/<item_id>", methods=["PUT", "POST"])
@require_admin
def update_penalty(item_id):
    domain = _get_current_domain()
    clean_id = int(str(item_id).replace("JRM-", "")) if str(item_id).replace("JRM-", "").isdigit() else -1
    p = Penalty.query.filter_by(id=clean_id, domain=domain).first()
    if not p:
        return jsonify({"success": False, "error": "Jarima topilmadi"}), 404
    data = request.get_json(silent=True) or {}
    if "status" in data:
        p.status = data["status"]
    if "amount" in data:
        p.amount = float(data["amount"])
    if "notes" in data:
        p.notes = data["notes"]
    db.session.commit()
    return jsonify({"success": True, "penalty": p.to_dict()})


@hr_bp.route("/api/penalties/<item_id>", methods=["DELETE"])
@require_admin
def delete_penalty(item_id):
    domain = _get_current_domain()
    clean_id = int(str(item_id).replace("JRM-", "")) if str(item_id).replace("JRM-", "").isdigit() else -1
    p = Penalty.query.filter_by(id=clean_id, domain=domain).first()
    if p:
        db.session.delete(p)
        db.session.commit()
    return jsonify({"success": True})


# ─────────────────────────────────────────
# HUJJATLAR (HR DOCUMENTS) CRUD & UPLOAD
# ─────────────────────────────────────────
@hr_bp.route("/api/documents", methods=["GET"])
@require_auth
def list_documents():
    domain = _get_current_domain()
    emp_no = request.args.get("employee_no")
    query = HrDocument.query.filter_by(domain=domain)
    if emp_no:
        query = query.filter_by(employee_no=str(emp_no))
    docs = query.order_by(HrDocument.id.desc()).all()
    return jsonify({"success": True, "documents": [d.to_dict() for d in docs]})


@hr_bp.route("/api/documents", methods=["POST"])
@require_auth
def create_document():
    domain = _get_current_domain()
    data = request.get_json(silent=True) or dict(request.form)

    emp_no = str(data.get("employeeId") or data.get("employee_no") or "").strip()
    emp_name = str(data.get("employeeName") or "").strip()
    if not emp_name and emp_no:
        u = User.query.filter_by(employee_no=emp_no, domain=domain).first()
        if u:
            emp_name = u.name
    if not emp_name:
        emp_name = "Umumiy kompaniya hujjati"

    file_path = ""
    file_size = data.get("fileSize") or "—"
    doc_type = str(data.get("type") or data.get("name") or "").strip()

    if "file" in request.files:
        f = request.files["file"]
        if f and f.filename:
            orig = re.sub(r'[^a-zA-Z0-9._-]', '_', f.filename)
            if not doc_type:
                doc_type = f.filename
            save_dir = os.path.join("static", "uploads", "docs")
            os.makedirs(save_dir, exist_ok=True)
            stored_name = f"{domain}_{int(now_tashkent_naive().timestamp())}_{orig}"
            full_path = os.path.join(save_dir, stored_name)
            f.save(full_path)
            size_bytes = os.path.getsize(full_path)
            file_size = f"{round(size_bytes / (1024 * 1024), 2)} MB" if size_bytes >= 1024 * 1024 else f"{max(1, round(size_bytes / 1024))} KB"
            file_path = f"/static/uploads/docs/{stored_name}"

    if not doc_type:
        return jsonify({"success": False, "error": "Hujjat nomi yoki fayli majburiy"}), 400

    doc_no = data.get("docNumber") or f"DOC-{now_tashkent_naive().strftime('%Y')}/{int(now_tashkent_naive().timestamp()) % 10000}"
    doc = HrDocument(
        domain=domain,
        doc_number=doc_no,
        employee_no=emp_no,
        employee_name=emp_name,
        doc_type=doc_type,
        category=data.get("category") or "Mehnat shartnomasi",
        start_date=data.get("startDate") or now_tashkent_naive().strftime("%d.%m.%Y"),
        end_date=data.get("endDate") or "Muddatsiz",
        file_path=file_path,
        file_size=file_size,
        sign_status=data.get("signStatus") or "Tasdiqlangan",
        uploader=data.get("uploader") or "HR Administrator",
        status="active"
    )
    db.session.add(doc)
    db.session.commit()
    return jsonify({"success": True, "document": doc.to_dict()})


@hr_bp.route("/api/documents/<path:item_id>", methods=["DELETE"])
@require_admin
def delete_document(item_id):
    domain = _get_current_domain()
    clean_id = int(str(item_id).replace("DOC-", "")) if str(item_id).replace("DOC-", "").isdigit() else -1
    doc = HrDocument.query.filter_by(id=clean_id, domain=domain).first()
    if not doc:
        doc = HrDocument.query.filter_by(doc_number=str(item_id), domain=domain).first()
    if doc:
        if doc.file_path:
            disk_path = doc.file_path.lstrip("/")
            if os.path.exists(disk_path):
                try:
                    os.remove(disk_path)
                except Exception:
                    pass
        db.session.delete(doc)
        db.session.commit()
    return jsonify({"success": True})


# ─────────────────────────────────────────
# MOBIL GPS CHECK-IN / CHECK-OUT (GEOFENCING)
# ─────────────────────────────────────────
def _haversine_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    import math
    r = 6371000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return r * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


@hr_bp.route("/api/attendance/checkin", methods=["POST"])
@require_auth
def gps_checkin():
    """Mobil ilovadan GPS koordinatalari orqali kelish/ketishni qayd etish."""
    from app import socketio
    from app.utils.security import get_authenticated_payload

    domain = _get_current_domain()
    payload = get_authenticated_payload() or {}
    data = request.get_json(silent=True) or dict(request.form)

    emp_no = str(data.get("employee_no") or payload.get("username") or "").strip()
    if not emp_no:
        return jsonify({"success": False, "error": "Xodim raqami (employee_no) majburiy"}), 400

    try:
        lat = float(data.get("latitude"))
        lon = float(data.get("longitude"))
    except (TypeError, ValueError):
        return jsonify({"success": False, "error": "Yaroqli GPS koordinatalari (latitude, longitude) yuborilmadi"}), 400

    settings = _load_settings()
    comp_cfg = settings.get("company_settings", {}).get(domain, {}) if isinstance(settings.get("company_settings"), dict) else {}
    mob_cfg = comp_cfg.get("mobile_integration")
    if mob_cfg is None and domain == "orient-tech":
        mob_cfg = settings.get("mobile_integration", {})
    mob_cfg = mob_cfg or {}
    distance_m = None

    if mob_cfg.get("geofenceEnabled"):
        coords_raw = str(mob_cfg.get("officeCoords") or "").strip()
        try:
            parts = [float(x.strip()) for x in coords_raw.split(",")]
            if len(parts) == 2:
                max_radius = float(mob_cfg.get("officeRadius") or 150)
                distance_m = round(_haversine_meters(lat, lon, parts[0], parts[1]), 1)
                if distance_m > max_radius:
                    return jsonify({
                        "success": False,
                        "error": f"Siz ofis hududidan tashqaridasiz ({int(distance_m)}m > ruxsat etilgan {int(max_radius)}m).",
                        "distance_meters": distance_m,
                        "allowed_radius": max_radius
                    }), 403
        except Exception:
            pass

    user = User.query.filter_by(employee_no=emp_no, domain=domain).first()
    emp_name = user.name if user else str(data.get("name") or payload.get("fullName") or emp_no)
    action_type = str(data.get("type") or "check_in").lower()
    ev_label = "GPS Check-out (Chiqish)" if "out" in action_type or "exit" in action_type else "GPS Check-in (Kirish)"

    event_dt = now_tashkent_naive()
    log = AccessLog(
        employee_no=emp_no,
        name=emp_name,
        event_type=ev_label,
        event_time=event_dt,
        similarity=100.0,
        image_path=f"/{user.face_image}" if user and user.face_image else None,
        raw_data=json.dumps({"source": "mobile_gps", "lat": lat, "lon": lon, "distance_m": distance_m, "note": data.get("note", "")}),
        domain=domain
    )
    db.session.add(log)
    db.session.commit()

    log_dict = log.to_dict()
    try:
        socketio.emit("new_access_log", log_dict, to=f"company:{domain}")
    except Exception:
        pass

    return jsonify({
        "success": True,
        "message": f"{ev_label} muvaffaqiyatli qayd etildi!",
        "distance_meters": distance_m,
        "log": log_dict
    })
