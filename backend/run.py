from app import create_app, socketio
from app.services.isup_service import ISUP5Server
import os

app = create_app()

if __name__ == "__main__":
    host = os.getenv("SERVER_HOST", "0.0.0.0")
    port = int(os.getenv("SERVER_PORT", 8080))
    isup_key = os.getenv("ISUP_KEY", "Ecos2026")
    cms_port = int(os.getenv("ISUP_CMS_PORT", 7670))
    alarm_port = int(os.getenv("ISUP_ALARM_PORT", 7671))

    # EcosHR mustaqil ISUP 5.0 TCP/UDP Serverni ishga tushirish (7670 va 7671 portlarda)
    isup_server = ISUP5Server(
        key=isup_key,
        cms_port=cms_port,
        alarm_port=alarm_port,
        socketio=socketio,
        app=app
    )
    isup_server.start()
    app.isup_server = isup_server

    print(f"""
╔══════════════════════════════════════════╗
║   Hikvision Face ID Server (EcosHR)     ║
║   Web Dashboard: http://{host}:{port}     ║
║   ISUP 5.0 CMS:  Port {cms_port}              ║
║   ISUP 5.0 Alarm: Port {alarm_port}             ║
║   ISUP Key: {isup_key}                  ║
╚══════════════════════════════════════════╝
    """)
    socketio.run(app, host=host, port=port, debug=False)
