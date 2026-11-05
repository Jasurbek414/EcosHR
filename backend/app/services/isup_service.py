import socket
import threading
import time

class ISUP5Server:
    """
    Hikvision ISUP 5.0 (EHome 5.0) TCP Socket Server
    Port 7660 & 7661
    """
    def __init__(self, key="isup2026", cms_port=7660, alarm_port=7661, socketio=None):
        self.key = key
        self.cms_port = cms_port
        self.alarm_port = alarm_port
        self.socketio = socketio
        self.running = False
        self.connected_devices = {}

    def start(self):
        self.running = True
        threading.Thread(target=self._run_server, args=(self.cms_port, "CMS"), daemon=True).start()
        threading.Thread(target=self._run_server, args=(self.alarm_port, "Alarm"), daemon=True).start()
        print(f"[*] ISUP 5.0 Server started on ports {self.cms_port} & {self.alarm_port}")

    def _run_server(self, port, name):
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        sock.bind(("0.0.0.0", port))
        sock.listen(10)
        while self.running:
            try:
                conn, addr = sock.accept()
                threading.Thread(target=self._handle_client, args=(conn, addr, name), daemon=True).start()
            except Exception:
                pass

    def _handle_client(self, conn, addr, name):
        conn.settimeout(120)
        dev_id = f"{addr[0]}:{addr[1]}"
        print(f"[+] [{name}] Connected from {addr}")
        handshake_done = False
        try:
            while self.running:
                data = conn.recv(4096)
                if not data:
                    break
                
                print(f"[{name}] Recv {len(data)} bytes: {data.hex()}")
                
                # Agar 0x10 0x5a yoki 0x01 bilan boshlansa va hali javob berilmagan bo'lsa
                if (data.startswith(bytes.fromhex("105a")) or data.startswith(b"\x01\x01")) and not handshake_done:
                    # Hikvision ISUP 5.0 Success Acknowledgement: 20 04 01 00 00 01
                    resp = bytes.fromhex("200401000001")
                    conn.sendall(resp)
                    handshake_done = True
                    print(f"[{name}] Sent single ISUP ACK: {resp.hex()}")
                    
                    self.connected_devices[dev_id] = {
                        "ip": addr[0],
                        "status": "online",
                        "last_seen": time.time()
                    }
                    if self.socketio:
                        self.socketio.emit("device_status_update", {"status": "online", "device_id": dev_id})
                elif handshake_done:
                    # Heartbeat yoki Keep-alive
                    print(f"[{name}] Heartbeat / follow-up data: {data.hex()}")
                    # Heartbeat ack
                    resp = bytes.fromhex("200401000001")
                    try:
                        conn.sendall(resp)
                    except Exception:
                        pass
        except Exception as e:
            print(f"[-] [{name}] Socket exception: {e}")
        finally:
            conn.close()
            print(f"[-] [{name}] Disconnected: {dev_id}")
