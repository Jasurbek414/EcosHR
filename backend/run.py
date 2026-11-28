from app import create_app, socketio
from app.services.isup_service import ISUP5Server
import os

app = create_app()

if __name__ == "__main__":
    host = os.getenv("SERVER_HOST", "0.0.0.0")
    port = int(os.getenv("SERVER_PORT", 8080))
    isup_key = os.getenv("ISUP_KEY", "isup2026")
    
    # ISUP 5.0 TCP Serverni ishga tushirish (7660 va 7661 portlarda)
    isup_server = ISUP5Server(key=isup_key, socketio=socketio, app=app)
    isup_server.start()
    app.isup_server = isup_server
    
    print(f"""
╔══════════════════════════════════════════╗
║   Hikvision Face ID Server              ║
║   Web Dashboard: http://{host}:{port}     ║
║   ISUP 5.0 CMS:  Port 7660               ║
║   ISUP 5.0 Alarm: Port 7661              ║
║   ISUP Key: {isup_key}                  ║
╚══════════════════════════════════════════╝
    """)
    socketio.run(app, host=host, port=port, debug=False)
