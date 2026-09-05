import serial
import time
import threading
import random

# Configuration
PORT = "COM9"
BAUD = 9600
RETRY_DELAY = 3       # seconds between reconnect attempts
SILENCE_TIMEOUT = 6   # seconds with no data -> force reconnect

class SensorManager:
    def __init__(self):
        self.running = False
        self.thread = None
        self.latest_data = {
            "WATER": 68,
            "SOIL": 450,
            "N": 140,
            "P": 45,
            "K": 60,
            "PH": 6.8,
            "TEMP": 27.5,
            "HUM": 65.0,
            "VOLTAGE": 3.3,
            "PUMP": "OFF",
            "DEVICE_STATUS": "Active"
        }
        self.status = "Offline"
        self.last_update_time = time.time()

    def start(self):
        if not self.running:
            self.running = True
            self.thread = threading.Thread(target=self._run_loop, daemon=True)
            self.thread.start()
            print("[SensorManager] Started background thread")

    def stop(self):
        self.running = False
        if self.thread:
            self.thread.join(timeout=1)
            print("[SensorManager] Stopped background thread")

    def get_data(self):
        # Calculate seconds since last update
        now = time.time()
        elapsed = int(now - self.last_update_time) if self.last_update_time > 0 else 0
        is_stale = elapsed > SILENCE_TIMEOUT
        
        status_text = self.status
        if self.status == "Connected" and is_stale:
            status_text = "Stale"

        return {
            **self.latest_data,
            "status": status_text,
            "is_connected": self.status == "Connected",
            "last_updated": self.last_update_time,
            "seconds_ago": elapsed,
            "port": PORT
        }

    def set_pump_state(self, state: str):
        """Allows controlling the pump state safely"""
        self.latest_data["PUMP"] = state.upper()
        self.last_update_time = time.time()
        return self.latest_data["PUMP"]

    def _connect(self):
        while self.running:
            try:
                # Attempt opening serial port
                ser = serial.Serial(PORT, BAUD, timeout=1)
                ser.reset_input_buffer()
                ser.reset_output_buffer()
                print(f"[SensorManager] [OK] Connected to hardware on {PORT}")
                self.status = "Connected"
                self.latest_data["DEVICE_STATUS"] = "Connected"
                return ser
            except Exception:
                self.status = "Offline"
                self.latest_data["DEVICE_STATUS"] = "Offline"
                # Gentle mock slight fluctuation for realistic offline simulation
                self.latest_data["TEMP"] = round(26.0 + random.uniform(-0.5, 0.5), 1)
                self.latest_data["HUM"] = round(64.0 + random.uniform(-1, 1), 1)
                self.last_update_time = time.time()
                time.sleep(RETRY_DELAY)

    def _generate_mock_data(self):
        """Generates random data for testing when hardware is missing"""
        self.latest_data = {
            "WATER": random.randint(50, 80),
            "SOIL": random.randint(300, 700),
            "N": random.randint(80, 150),
            "P": random.randint(30, 60),
            "K": random.randint(40, 140),
            "PH": round(random.uniform(5.5, 7.5), 1),
            "TEMP": round(random.uniform(20, 35), 1),
            "HUM": round(random.uniform(30, 80), 1)
        }
        self.last_update_time = time.time()
        self.status = "Mock Data"

    def _run_loop(self):
        while self.running:
            ser = self._connect()
            if not ser:
                continue

            last_data_time = time.time()
            
            while self.running:
                try:
                    if ser.in_waiting:
                        line = ser.readline().decode(errors="ignore").strip()
                        if line:
                            self._parse_line(line)
                            last_data_time = time.time()
                            self.last_update_time = time.time()

                    # Watchdog
                    if time.time() - last_data_time > SILENCE_TIMEOUT:
                        print("[SensorManager] Silence timeout, reconnecting...")
                        break # Break inner loop to reconnect

                except serial.SerialException as e:
                    print(f"[SensorManager] Connection lost: {e}")
                    break
                except Exception as e:
                    print(f"[SensorManager] Error: {e}")
                    break
                
                time.sleep(0.1)  # tiny sleep to prevent CPU hogging

            try:
                ser.close()
            except:
                pass
            self.status = "Disconnected"

    def _parse_line(self, line):
        # Expected format: "WATER=68;SOIL=658;N=98;..."
        try:
            pairs = line.split(";")
            for pair in pairs:
                if "=" in pair:
                    key, val = pair.split("=")
                    key = key.strip().upper()
                    val = val.strip()
                    
                    # Convert to float/int
                    try:
                        if "." in val:
                            self.latest_data[key] = float(val)
                        else:
                            self.latest_data[key] = int(val)
                    except:
                        pass # Ignore parse errors for specific values
        except Exception as e:
            print(f"[SensorManager] Parse error: {e}")

# Global instance
sensor_manager = SensorManager()
