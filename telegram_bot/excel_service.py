# telegram_bot/excel_service.py
import os
import calendar
import datetime
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

try:
    from .db_service import get_all_employees, get_db_connection, DEFAULT_SHIFT_START, LATE_GRACE_MINUTES, get_monthly_summary
except ImportError:
    from db_service import get_all_employees, get_db_connection, DEFAULT_SHIFT_START, LATE_GRACE_MINUTES, get_monthly_summary

EXCEL_TEMP_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "reports")
os.makedirs(EXCEL_TEMP_DIR, exist_ok=True)

MONTH_NAMES_UZ = [
    "", "Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun",
    "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"
]

def _apply_border(ws, min_row, min_col, max_row, max_col):
    thin = Side(border_style="thin", color="CCCCCC")
    border = Border(left=thin, right=thin, top=thin, bottom=thin)
    for r in range(min_row, max_row + 1):
        for c in range(min_col, max_col + 1):
            ws.cell(row=r, column=c).border = border

def generate_attendance_excel(year=None, month=None):
    now = datetime.datetime.now()
    year = year or now.year
    month = month or now.month
    month_name = MONTH_NAMES_UZ[month]
    days_in_month = calendar.monthrange(year, month)[1]

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = f"Tabel_{month_name}_{year}"
    ws.views.sheetView[0].showGridLines = True

    # 1. Sarlavha
    ws.merge_cells("A1:AK1")
    title_cell = ws["A1"]
    title_cell.value = f"«ecosHR (Orient Tech MCHJ)» — {month_name.upper()} {year} OYI ISH VAQTI DAVOMAT TABELI"
    title_cell.font = Font(name="Segoe UI", size=15, bold=True, color="1E3A8A")
    title_cell.alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[1].height = 35

    ws.merge_cells("A2:AK2")
    sub_cell = ws["A2"]
    sub_cell.value = f"Generatsiya vaqti: {now.strftime('%d.%m.%Y %H:%M')} | Face ID avtomatlashtirilgan hisoboti"
    sub_cell.font = Font(name="Segoe UI", size=10, italic=True, color="6B7280")
    sub_cell.alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[2].height = 20

    # 2. Ustun sarlavhalari
    headers = ["№", "F.I.SH", "ID", "Bo'lim"]
    for d in range(1, days_in_month + 1):
        headers.append(str(d))
    headers.extend(["Jami Kun", "Jami Soat", "Kechikish (daq)"])

    ws.row_dimensions[4].height = 28
    for col_idx, h_text in enumerate(headers, 1):
        cell = ws.cell(row=4, column=col_idx, value=h_text)
        cell.font = Font(name="Segoe UI", size=10, bold=True, color="FFFFFF")
        cell.fill = PatternFill(start_color="1E3A8A", end_color="1E3A8A", fill_type="solid")
        cell.alignment = Alignment(horizontal="center", vertical="center")

    # 3. Ma'lumotlarni yig'ish
    employees = get_all_employees()
    month_prefix = f"{year:04d}-{month:02d}"

    conn = get_db_connection()
    try:
        logs = conn.execute(
            "SELECT employee_no, event_time FROM access_logs WHERE event_type != 'heartbeat' AND event_time LIKE ? ORDER BY event_time ASC",
            (f"{month_prefix}%",)
        ).fetchall()
    finally:
        conn.close()

    # Loglarni xodim va sana bo'yicha guruhlash: { emp_no: { day_int: [times] } }
    emp_days = {}
    for l in logs:
        emp = str(l["employee_no"])
        try:
            dt = datetime.datetime.fromisoformat(l["event_time"].replace("Z", ""))
            day = dt.day
            if emp not in emp_days:
                emp_days[emp] = {}
            if day not in emp_days[emp]:
                emp_days[emp][day] = []
            emp_days[emp][day].append(dt)
        except Exception:
            pass

    shift_h, shift_m = map(int, DEFAULT_SHIFT_START.split(":"))

    row_idx = 5
    for idx, emp in enumerate(employees, 1):
        emp_no = str(emp["employee_no"])
        name = emp["name"]
        dept = emp.get("department") or "Umumiy"

        ws.cell(row=row_idx, column=1, value=idx).alignment = Alignment(horizontal="center", vertical="center")
        ws.cell(row=row_idx, column=2, value=name).alignment = Alignment(horizontal="left", vertical="center")
        ws.cell(row=row_idx, column=3, value=emp_no).alignment = Alignment(horizontal="center", vertical="center")
        ws.cell(row=row_idx, column=4, value=dept).alignment = Alignment(horizontal="center", vertical="center")

        total_days = 0
        total_hours = 0.0
        total_late = 0

        # Har bir kun uchun
        for day in range(1, days_in_month + 1):
            col = 4 + day
            cell = ws.cell(row=row_idx, column=col)
            weekday = calendar.weekday(year, month, day) # 5 = Shanba, 6 = Yakshanba
            is_weekend = weekday in [5, 6]

            times = emp_days.get(emp_no, {}).get(day, [])
            if times:
                total_days += 1
                first_in = times[0]
                last_out = times[-1] if len(times) > 1 else first_in
                shift_start = first_in.replace(hour=shift_h, minute=shift_m, second=0, microsecond=0)

                # Qoida: erta kelish hisobga olinmaydi
                effective_in = shift_start if first_in <= shift_start else first_in
                if first_in > shift_start:
                    diff = int((first_in - shift_start).total_seconds() / 60.0)
                    if diff > LATE_GRACE_MINUTES:
                        total_late += diff

                mins = max(0, int((last_out - effective_in).total_seconds() / 60.0))
                h = round(mins / 60.0, 1)
                total_hours += h

                cell.value = f"{h}s" if h > 0 else "K"
                cell.alignment = Alignment(horizontal="center", vertical="center")
                cell.fill = PatternFill(start_color="DCFCE7", end_color="DCFCE7", fill_type="solid") # Yashil
                cell.font = Font(name="Segoe UI", size=9, bold=True, color="166534")
            else:
                if is_weekend:
                    cell.value = "D"
                    cell.fill = PatternFill(start_color="F1F5F9", end_color="F1F5F9", fill_type="solid")
                    cell.font = Font(name="Segoe UI", size=9, color="94A3B8")
                else:
                    cell.value = "-"
                    cell.font = Font(name="Segoe UI", size=9, color="CBD5E1")
                cell.alignment = Alignment(horizontal="center", vertical="center")

        # Jami ustunlar
        c_days = ws.cell(row=row_idx, column=5 + days_in_month, value=total_days)
        c_days.alignment = Alignment(horizontal="center", vertical="center")
        c_days.font = Font(name="Segoe UI", size=10, bold=True)

        c_hours = ws.cell(row=row_idx, column=6 + days_in_month, value=round(total_hours, 1))
        c_hours.alignment = Alignment(horizontal="center", vertical="center")
        c_hours.font = Font(name="Segoe UI", size=10, bold=True, color="1E3A8A")

        c_late = ws.cell(row=row_idx, column=7 + days_in_month, value=total_late)
        c_late.alignment = Alignment(horizontal="center", vertical="center")
        c_late.font = Font(name="Segoe UI", size=10, bold=True, color="DC2626" if total_late > 0 else "16A34A")

        ws.row_dimensions[row_idx].height = 22
        row_idx += 1

    # Chegaralarni o'rnatish
    _apply_border(ws, 4, 1, row_idx - 1, 7 + days_in_month)

    # Ustun kengliklari
    ws.column_dimensions["A"].width = 5
    ws.column_dimensions["B"].width = 24
    ws.column_dimensions["C"].width = 10
    ws.column_dimensions["D"].width = 18
    for d in range(1, days_in_month + 1):
        ws.column_dimensions[get_column_letter(4 + d)].width = 4.8
    ws.column_dimensions[get_column_letter(5 + days_in_month)].width = 11
    ws.column_dimensions[get_column_letter(6 + days_in_month)].width = 11
    ws.column_dimensions[get_column_letter(7 + days_in_month)].width = 16

    filepath = os.path.join(EXCEL_TEMP_DIR, f"ecosHR_Davomat_{year}_{month:02d}.xlsx")
    wb.save(filepath)
    return filepath

def generate_payroll_excel(year=None, month=None):
    now = datetime.datetime.now()
    year = year or now.year
    month = month or now.month
    month_name = MONTH_NAMES_UZ[month]

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = f"Vedomost_{month_name}_{year}"
    ws.views.sheetView[0].showGridLines = True

    # Sarlavha
    ws.merge_cells("A1:I1")
    title_cell = ws["A1"]
    title_cell.value = f"«ecosHR (Orient Tech MCHJ)» — {month_name.upper()} {year} OYI ISH HAQI TO'LOV VEDOMOSTI"
    title_cell.font = Font(name="Segoe UI", size=14, bold=True, color="1E3A8A")
    title_cell.alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[1].height = 32

    headers = [
        "№", "Xodim F.I.SH", "Bo'lim", "Asosiy Oklad (so'm)", 
        "Ishlangan kun", "KPI & Bonus (so'm)", "Kechikish Jarimasi", 
        "Qo'lga Tegadigan (Netto)", "Imzo"
    ]

    ws.row_dimensions[3].height = 26
    for col_idx, h_text in enumerate(headers, 1):
        cell = ws.cell(row=3, column=col_idx, value=h_text)
        cell.font = Font(name="Segoe UI", size=10, bold=True, color="FFFFFF")
        cell.fill = PatternFill(start_color="1E3A8A", end_color="1E3A8A", fill_type="solid")
        cell.alignment = Alignment(horizontal="center", vertical="center")

    employees = get_all_employees()
    row_idx = 4
    total_base_sum = 0
    total_bonus_sum = 0
    total_penalty_sum = 0
    total_net_sum = 0

    for idx, emp in enumerate(employees, 1):
        name = emp["name"]
        dept = emp.get("department") or "Umumiy"
        base_salary = float(emp.get("salary") or 4500000)
        
        # Maosh hisob-kitobi
        # already imported above
        summary = get_monthly_summary(emp["employee_no"], year, month)
        work_days = summary["work_days"]
        late_mins = summary["total_late_min"]

        earned_base = (base_salary / 22.0) * min(22, max(1, work_days))
        kpi_bonus = base_salary * 0.15 if late_mins == 0 and work_days >= 15 else 0.0
        penalty = late_mins * 1500
        net_pay = max(0, earned_base + kpi_bonus - penalty)

        total_base_sum += earned_base
        total_bonus_sum += kpi_bonus
        total_penalty_sum += penalty
        total_net_sum += net_pay

        ws.cell(row=row_idx, column=1, value=idx).alignment = Alignment(horizontal="center", vertical="center")
        ws.cell(row=row_idx, column=2, value=name).alignment = Alignment(horizontal="left", vertical="center")
        ws.cell(row=row_idx, column=3, value=dept).alignment = Alignment(horizontal="center", vertical="center")
        
        c_base = ws.cell(row=row_idx, column=4, value=round(earned_base))
        c_base.number_format = "#,##0"
        c_base.alignment = Alignment(horizontal="right", vertical="center")

        ws.cell(row=row_idx, column=5, value=work_days).alignment = Alignment(horizontal="center", vertical="center")

        c_bonus = ws.cell(row=row_idx, column=6, value=round(kpi_bonus))
        c_bonus.number_format = "#,##0"
        c_bonus.alignment = Alignment(horizontal="right", vertical="center")
        c_bonus.font = Font(color="16A34A", bold=True)

        c_pen = ws.cell(row=row_idx, column=7, value=round(penalty))
        c_pen.number_format = "#,##0"
        c_pen.alignment = Alignment(horizontal="right", vertical="center")
        c_pen.font = Font(color="DC2626")

        c_net = ws.cell(row=row_idx, column=8, value=round(net_pay))
        c_net.number_format = "#,##0"
        c_net.alignment = Alignment(horizontal="right", vertical="center")
        c_net.font = Font(bold=True, color="1E3A8A")

        ws.cell(row=row_idx, column=9, value="").alignment = Alignment(horizontal="center", vertical="center")

        ws.row_dimensions[row_idx].height = 22
        row_idx += 1

    # Jami qatori
    ws.cell(row=row_idx, column=2, value="JAMI:").font = Font(name="Segoe UI", size=11, bold=True)
    ws.cell(row=row_idx, column=4, value=round(total_base_sum)).number_format = "#,##0"
    ws.cell(row=row_idx, column=6, value=round(total_bonus_sum)).number_format = "#,##0"
    ws.cell(row=row_idx, column=7, value=round(total_penalty_sum)).number_format = "#,##0"
    c_tot_net = ws.cell(row=row_idx, column=8, value=round(total_net_sum))
    c_tot_net.number_format = "#,##0"
    c_tot_net.font = Font(name="Segoe UI", size=11, bold=True, color="1E3A8A")
    ws.row_dimensions[row_idx].height = 25

    _apply_border(ws, 3, 1, row_idx, 9)

    ws.column_dimensions["A"].width = 5
    ws.column_dimensions["B"].width = 24
    ws.column_dimensions["C"].width = 18
    ws.column_dimensions["D"].width = 20
    ws.column_dimensions["E"].width = 14
    ws.column_dimensions["F"].width = 18
    ws.column_dimensions["G"].width = 18
    ws.column_dimensions["H"].width = 22
    ws.column_dimensions["I"].width = 16

    filepath = os.path.join(EXCEL_TEMP_DIR, f"ecosHR_Maosh_Vedomost_{year}_{month:02d}.xlsx")
    wb.save(filepath)
    return filepath
