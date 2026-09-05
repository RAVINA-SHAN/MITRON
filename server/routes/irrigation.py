from fastapi import APIRouter, HTTPException, Query, Body
from typing import List, Dict, Optional
from datetime import datetime, timedelta
from main import db
from models import IrrigationEntry
from sensor_manager import sensor_manager

router = APIRouter()

# Global irrigation state
irrigation_state = {
    "mode": "AUTO", # AUTO or MANUAL
    "moisture_threshold": 40, # %
    "last_irrigation_duration": "45 mins",
    "water_consumption_today": 320, # Liters
    "next_scheduled": "Today, 4:30 PM"
}

@router.get("/status")
async def get_smart_irrigation_status(mobile: Optional[str] = None):
    """
    Returns full telemetry and smart recommendation for the irrigation system:
    - Soil moisture, threshold, pump status, water level, mode, and AI reasoning.
    """
    sensor_data = sensor_manager.get_data()

    soil_raw = sensor_data.get("SOIL", 450)
    # Convert raw to percentage approx (0-1024 -> 0-100% moisture)
    moisture_pct = round(min(100, max(0, (soil_raw / 800) * 100)), 1)
    water_level = sensor_data.get("WATER", 68)
    pump_state = sensor_data.get("PUMP", "OFF")

    threshold = irrigation_state["moisture_threshold"]
    mode = irrigation_state["mode"]

    # AI Recommendation Logic
    rain_probability = 15 # Can be informed by weather
    if rain_probability > 60:
        ai_recommendation = "🌧️ High rain probability (65%) detected in your area. Irrigation can be postponed to conserve water."
        irrigation_needed = False
    elif moisture_pct < threshold:
        ai_recommendation = f"⚠️ Soil moisture ({moisture_pct}%) is below your crop threshold ({threshold}%). Irrigation is recommended."
        irrigation_needed = True
    elif moisture_pct > 75:
        ai_recommendation = f"💧 Soil moisture is high ({moisture_pct}%). Avoid over-irrigation to prevent root rot."
        irrigation_needed = False
    else:
        ai_recommendation = f"✅ Soil moisture is at optimal level ({moisture_pct}%). Next scheduled irrigation is at {irrigation_state['next_scheduled']}."
        irrigation_needed = False

    return {
        "currentSoilMoisture": moisture_pct,
        "rawSoilReading": soil_raw,
        "moistureThreshold": threshold,
        "pumpStatus": pump_state,
        "waterLevel": water_level,
        "mode": mode,
        "nextIrrigation": irrigation_state["next_scheduled"],
        "irrigationDuration": irrigation_state["last_irrigation_duration"],
        "waterConsumption": f"{irrigation_state['water_consumption_today']} Liters",
        "rainProbability": rain_probability,
        "irrigationNeeded": irrigation_needed,
        "aiRecommendation": ai_recommendation,
        "sensorStatus": sensor_data.get("status"),
        "lastUpdated": sensor_data.get("last_updated")
    }

@router.post("/pump")
async def toggle_pump(payload: Dict = Body(...)):
    """
    Toggles the pump state safely with confirmation.
    Payload: {"action": "START" | "STOP", "confirmed": true, "durationMinutes": 30}
    """
    action = payload.get("action", "").upper()
    confirmed = payload.get("confirmed", False)

    if action not in ["START", "STOP"]:
        raise HTTPException(status_code=400, detail="Action must be 'START' or 'STOP'")

    if action == "START" and not confirmed:
        raise HTTPException(status_code=400, detail="Confirmation required to activate the physical irrigation pump.")

    new_state = "ON" if action == "START" else "OFF"
    sensor_manager.set_pump_state(new_state)

    # Log action to MongoDB
    await db.sensor_readings.insert_one({
        "event": "PUMP_CONTROL",
        "action": action,
        "newState": new_state,
        "timestamp": datetime.utcnow()
    })

    return {
        "success": True,
        "pumpStatus": new_state,
        "message": f"Irrigation pump turned {new_state} successfully."
    }

@router.post("/mode")
async def set_irrigation_mode(payload: Dict = Body(...)):
    """Sets mode to AUTO or MANUAL."""
    mode = payload.get("mode", "AUTO").upper()
    if mode not in ["AUTO", "MANUAL"]:
        raise HTTPException(status_code=400, detail="Mode must be 'AUTO' or 'MANUAL'")

    irrigation_state["mode"] = mode
    return {"success": True, "mode": mode}

@router.get("/my-schedule")
async def get_my_irrigation_schedule(mobile: str):
    """
    Fetch irrigation schedule for a specific user (Farmer).
    Returns Current, Upcoming, and History.
    """
    if not mobile:
        raise HTTPException(status_code=400, detail="Mobile number is required")

    cursor = db.irrigation_entries.find({"mobile": mobile})
    entries = await cursor.to_list(length=1000)
    
    current_schedule = None
    upcoming = []
    history = []
    
    now = datetime.now()
    
    for entry in entries:
        date_str = entry.get("date")
        start_str = entry.get("startTime")
        end_str = entry.get("endTime")
        
        try:
            try:
                entry_date = datetime.strptime(date_str, "%Y-%m-%d").date()
            except:
                 history.append(serialize_entry(entry, "completed"))
                 continue

            if entry_date < now.date():
                history.append(serialize_entry(entry, "completed"))
            elif entry_date > now.date():
                upcoming.append(serialize_entry(entry, "upcoming"))
            else:
                status = "upcoming"
                try: 
                    t_start = datetime.strptime(start_str, "%I:%M %p").time()
                    t_end = datetime.strptime(end_str, "%I:%M %p").time()
                    
                    dt_start = datetime.combine(entry_date, t_start)
                    dt_end = datetime.combine(entry_date, t_end)
                    
                    if dt_start <= now <= dt_end:
                        status = "active"
                        current_schedule = serialize_entry(entry, "active")
                    elif now < dt_start:
                        status = "upcoming"
                        upcoming.insert(0, serialize_entry(entry, "upcoming"))
                    else:
                        status = "completed"
                        history.insert(0, serialize_entry(entry, "completed"))
                except:
                    upcoming.append(serialize_entry(entry, "upcoming"))
                    
        except Exception as e:
            print(f"Error parsing entry {entry}: {e}")
            history.append(serialize_entry(entry, "unknown"))

    return {
        "current": current_schedule,
        "upcoming": upcoming,
        "history": history
    }

def serialize_entry(entry, status):
    entry["id"] = str(entry["_id"])
    del entry["_id"]
    entry["status"] = status
    return entry
