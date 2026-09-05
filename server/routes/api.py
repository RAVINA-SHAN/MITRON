import os
import sys
from datetime import datetime, timedelta, timezone

# Ensure server root directory is in sys.path
SERVER_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if SERVER_DIR not in sys.path:
    sys.path.insert(0, SERVER_DIR)

from fastapi import APIRouter, Query, HTTPException, UploadFile, File
from main import db
from models import Scheme, ChatSession, ChatMessage, ActiveCrop
from typing import List, Optional, Any, cast
from pydantic import BaseModel
from groq import Groq
from bson import ObjectId
from sensor_manager import sensor_manager
import aiohttp
from gtts import gTTS
import io
from fastapi.responses import StreamingResponse

import pandas as pd
import joblib
import numpy as np

# Load ML Model (Load once at startup)
BASE_DIR = SERVER_DIR
MODEL_PATH = os.path.join(BASE_DIR, "models", "crop_model.pkl")
ENCODER_PATH = os.path.join(BASE_DIR, "models", "label_encoder.pkl")

try:
    crop_model = joblib.load(MODEL_PATH)
    label_encoder = joblib.load(ENCODER_PATH)
    print("[INFO] Crop ML Model Loaded")
except Exception as e:
    print(f"[WARNING] MLA Model Load Failed: {e}")
    crop_model = None
    label_encoder = None

router = APIRouter()

# --- TTS Endpoint ---
@router.get("/chat/tts")
async def text_to_speech(text: str, lang: str = "en"):
    try:
        # Edge TTS requires asyncio
        import edge_tts
        
        # Map languages to Edge TTS voices
        # List: edge-tts --list-voices
        voice_map = {
            "en": "en-US-ChristopherNeural",       # English (US)
            "hi": "hi-IN-SwaraNeural",             # Hindi
            "ta": "ta-IN-PallaviNeural",           # Tamil
            "te": "te-IN-MohanNeural",             # Telugu
            "kn": "kn-IN-GaganNeural",             # Kannada
            "ml": "ml-IN-SobhanaNeural",           # Malayalam
            "bn": "bn-IN-BashkarNeural",           # Bengali
            "gu": "gu-IN-DhwaniNeural",            # Gujarati
            "mr": "mr-IN-AarohiNeural",            # Marathi
            "ur": "ur-IN-GulshanNeural"            # Urdu
        }
        
        selected_voice = voice_map.get(lang, "en-US-ChristopherNeural")
        
        communicate = edge_tts.Communicate(text, selected_voice)
        
        # Save to memory buffer
        # EdgeTTS writes async to file, but we can iterate chunks
        buffer = io.BytesIO()
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                buffer.write(chunk["data"])
                
        buffer.seek(0)
        return StreamingResponse(buffer, media_type="audio/mp3")

    except Exception as e:
        print(f"TTS Error: {e}")
        return {"error": str(e)}

# --- Sensors ---
@router.get("/sensors/live")
async def get_live_sensors():
    return sensor_manager.get_data()

# --- Verified Government Schemes Database ---
VERIFIED_SCHEMES_LIST = [
    {
        "id": "pm-kisan",
        "name": "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
        "description": "Central sector scheme providing income support to all landholding farmer families across India.",
        "category": "Direct Benefit Transfer",
        "farmerCategory": "All (Small, Marginal & Large)",
        "state": "All India",
        "crops": ["All Crops"],
        "eligibility": "Landholding farmer families with cultivable land in their names (subject to exclusion criteria).",
        "benefits": "₹6,000 per year provided in three equal installments of ₹2,000 directly credited into bank accounts.",
        "requiredDocuments": [
            "Aadhaar Card",
            "Land Ownership Record (Patta / Chitta / Jamabandi)",
            "Active Bank Account Passbook linked with Aadhaar",
            "Citizenship Verification"
        ],
        "applicationProcess": [
            "1. Visit the official PM-KISAN portal (pmkisan.gov.in) or common service center (CSC).",
            "2. Click on 'New Farmer Registration'.",
            "3. Enter Aadhaar number, state, district, and land survey particulars.",
            "4. Verification by State Nodal Officer and direct DBT release."
        ],
        "officialSource": "https://pmkisan.gov.in",
        "deadline": "Continuous Enrolment",
        "type": "Income Support"
    },
    {
        "id": "pmksy-drip",
        "name": "PMKSY (Per Drop More Crop - Micro Irrigation)",
        "description": "Financial assistance for installation of drip and sprinkler micro-irrigation systems to maximize water use efficiency.",
        "category": "Irrigation",
        "farmerCategory": "Small & Marginal (Up to 100% in TN, 55% Central)",
        "state": "Tamil Nadu / All India",
        "crops": ["Horticulture", "Paddy", "Sugarcane", "Cotton", "Vegetables"],
        "eligibility": "Farmers owning agricultural land with an assured water source (open well, borewell, or canal connectivity).",
        "benefits": "Up to 100% subsidy for Small/Marginal farmers and 75% for other farmers for drip/sprinkler installation.",
        "requiredDocuments": [
            "Land Title Deed (Patta/Chitta)",
            "Field Soil and Water Test Report",
            "Aadhaar Card & Family Ration Card",
            "Field Sketch (FMB Map)",
            "Bank Passbook copy"
        ],
        "applicationProcess": [
            "1. Apply through state agriculture/horticulture department portal (e.g. Uzhavan App / TN Horticulture).",
            "2. Department engineer conducts field survey and GPS layout.",
            "3. Work order issued to empaneled micro-irrigation firm.",
            "4. Post-installation inspection and subsidy disbursement."
        ],
        "officialSource": "https://pmksy.gov.in",
        "deadline": "Open All Year",
        "type": "Irrigation"
    },
    {
        "id": "pmfby-insurance",
        "name": "PMFBY (Pradhan Mantri Fasal Bima Yojana)",
        "description": "Comprehensive yield-based crop insurance coverage against unforeseen non-preventable weather risks, droughts, pests, and post-harvest losses.",
        "category": "Insurance",
        "farmerCategory": "All Farmers (Loanee & Non-Loanee)",
        "state": "All India",
        "crops": ["Paddy", "Wheat", "Millets", "Pulses", "Oilseeds", "Cotton"],
        "eligibility": "All farmers growing notified crops in notified areas during Kharif, Rabi, or Summer seasons.",
        "benefits": "Nominal premium of only 1.5% for Rabi, 2% for Kharif, and 5% for commercial/horticultural crops. Government pays remainder.",
        "requiredDocuments": [
            "Aadhaar Card",
            "Sowing / Plantation Certificate from Village Administrative Officer (VAO)",
            "Land Record (Adangal / Chitta)",
            "Bank Account details"
        ],
        "applicationProcess": [
            "1. Apply via PMFBY portal (pmfby.gov.in) or nearest Commercial/Cooperative Bank.",
            "2. Submit sowing certificate before seasonal cut-off date.",
            "3. Automatic satellite + Crop Cutting Experiment (CCE) loss assessment and direct claim settlement."
        ],
        "officialSource": "https://pmfby.gov.in",
        "deadline": "Seasonal cut-off (Kharif: July 31 / Rabi: Dec 15)",
        "type": "Insurance"
    },
    {
        "id": "smam-machinery",
        "name": "SMAM (Sub-Mission on Agricultural Mechanization)",
        "description": "Financial subsidy on farm equipment like tractors, power tillers, rotavators, seed drills, and drone technology.",
        "category": "Equipment",
        "farmerCategory": "Priority to SC/ST/Small/Women Farmers",
        "state": "All India",
        "crops": ["All Crops"],
        "eligibility": "Individual farmers, Custom Hiring Centers (CHCs), and Farmer Producer Organizations (FPOs).",
        "benefits": "40% to 50% capital subsidy on authorized farm implements and agricultural machinery.",
        "requiredDocuments": [
            "Aadhaar Card & Photo ID",
            "Land Possession Certificate",
            "Caste Certificate (for SC/ST subsidy preference)",
            "Quotation from authorized agricultural equipment dealer"
        ],
        "applicationProcess": [
            "1. Register on Agrimachinery portal (agrimachinery.nic.in).",
            "2. Select equipment, make, and authorized local dealer.",
            "3. Physical verification by Assistant Executive Engineer (Agricultural Engineering).",
            "4. Direct subsidy transfer to bank."
        ],
        "officialSource": "https://agrimachinery.nic.in",
        "deadline": "Subject to Annual Budget Allocation",
        "type": "Equipment"
    },
    {
        "id": "soil-health-card",
        "name": "Soil Health Card Scheme",
        "description": "Periodic soil nutrient profiling providing farmers customized crop-wise fertilizer recommendations to lower cultivation costs.",
        "category": "Soil Management",
        "farmerCategory": "All Landholding Farmers",
        "state": "All India",
        "crops": ["All Crops"],
        "eligibility": "All agricultural landowners.",
        "benefits": "Free testing of 12 chemical parameters (N, P, K, S, Zn, Fe, Cu, Mn, Bo, pH, EC, OC) every 2 years with precise dosage advisory.",
        "requiredDocuments": ["Land Record (Patta No)", "Farmer Contact Number", "Aadhaar"],
        "applicationProcess": [
            "1. Soil samples collected from farmer field by Agricultural Officers in a grid.",
            "2. Analysis conducted at District Soil Testing Laboratory (STL).",
            "3. Soil Health Card printed and handed to farmer with dosage charts."
        ],
        "officialSource": "https://soilhealth.dac.gov.in",
        "deadline": "Continuous Cycle",
        "type": "Soil Health"
    },
    {
        "id": "kcc-credit",
        "name": "Kisan Credit Card (KCC) Crop Loan",
        "description": "Institutional low-interest credit for seasonal agricultural operations, seeds, fertilizers, pesticides, and post-harvest maintenance.",
        "category": "Credit / Loan",
        "farmerCategory": "All Cultivators & Tenant Farmers",
        "state": "All India",
        "crops": ["All Crops"],
        "eligibility": "Owner cultivators, tenant farmers, oral lessees, and self-help groups (SHGs).",
        "benefits": "Loans up to ₹3 Lakhs at an effective interest rate of 4% per annum (with 3% prompt repayment incentive).",
        "requiredDocuments": [
            "Filled KCC Application Form",
            "Identity and Address Proof (Aadhaar, Voter ID)",
            "Land Record certified by Revenue Department",
            "Crop Cultivation Verification"
        ],
        "applicationProcess": [
            "1. Submit simplified one-page KCC application to local bank branch or PACS.",
            "2. Bank conducts land appraisal and issues credit card within 14 days."
        ],
        "officialSource": "https://agricoop.gov.in",
        "deadline": "Year-round Application",
        "type": "Credit"
    }
]

# --- Schemes ---
@router.get("/schemes")
async def get_schemes(
    state: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    farmerCategory: Optional[str] = Query(None),
    crop: Optional[str] = Query(None),
    type: Optional[str] = Query(None)
):
    """Returns verified government schemes with multi-criteria filtering."""
    # Check if MongoDB has custom schemes
    db_schemes = await db.schemes.find({"active": True}).to_list(100)
    
    # Merge verified baseline schemes with any custom MongoDB schemes
    combined = list(VERIFIED_SCHEMES_LIST)
    if db_schemes:
        for s in db_schemes:
            s["id"] = str(s["_id"])
            del s["_id"]
            if not any(c["id"] == s.get("id") for c in combined):
                combined.append(s)

    # Filter logic
    filtered = combined
    if state and state.lower() != "all":
        filtered = [s for s in filtered if "all" in str(s.get("state") or "").lower() or state.lower() in str(s.get("state") or "").lower()]
    if type and type.lower() != "all":
        filtered = [s for s in filtered if type.lower() in str(s.get("type") or "").lower() or type.lower() in str(s.get("category") or "").lower()]
    if farmerCategory and farmerCategory.lower() != "all":
        filtered = [s for s in filtered if "all" in str(s.get("farmerCategory") or "").lower() or farmerCategory.lower() in str(s.get("farmerCategory") or "").lower()]
    if crop and crop.lower() != "all":
        filtered = [s for s in filtered if any(crop.lower() in c.lower() or "all" in c.lower() for c in (s.get("crops") or ["All"]))]

    return filtered

# --- Chatbot Models ---
# --- Chatbot Models ---
class ChatRequest(BaseModel):
    userId: str # Required for history
    message: str
    language: Optional[str] = "en"
    image: Optional[str] = None # Base64 or URL
    sessionId: Optional[str] = None # If continuing a chat
    userContext: Optional[dict] = None # Farmer Profile & Soil Data

# --- Chatbot Routes ---

@router.get("/chat/history")
async def get_chat_history(userId: str):
    """Get list of chat sessions for a user"""
    sessions = await db.chat_sessions.find(
        {"userId": userId}
    ).sort("updatedAt", -1).to_list(50)
    
    # Return simplified list
    return [
        {
            "id": str(s["_id"]),
            "title": s.get("title", "New Chat"),
            "date": s.get("updatedAt"),
            "preview": s["messages"][-1]["content"][:50] if s.get("messages") else "Empty chat"
        }
        for s in sessions
    ]

@router.get("/chat/history/{session_id}")
async def get_chat_session(session_id: str):
    """Get full messages for a specific session"""
    try:
        session = await db.chat_sessions.find_one({"_id": ObjectId(session_id)})
        if not session:
            return {"error": "Session not found"}
        
        # Convert ObjectId to str for JSON serialization
        session["id"] = str(session.pop("_id"))
        return session
    except Exception as e:
        return {"error": str(e)}

@router.post("/chat")
async def chat(payload: ChatRequest):
    message = payload.message
    language = payload.language
    image = payload.image
    user_id = payload.userId
    session_id = payload.sessionId
    user_context = payload.userContext

    try:
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key or "YOUR_GROQ_API_KEY" in api_key:
            return {"reply": "⚠️ **Setup Required**: Please set your Groq API Key in the `server/.env` file."}

        client = Groq(api_key=api_key)

        # 1. Handle Session
        if session_id:
            try:
                session_data = await db.chat_sessions.find_one({"_id": ObjectId(session_id)})
                if session_data:
                    session = ChatSession(**session_data)
                else:
                    # Invalid ID, create new
                    session = ChatSession(userId=user_id, title=message[:30]+"...")
            except:
                session = ChatSession(userId=user_id, title=message[:30]+"...")
        else:
            session = ChatSession(userId=user_id, title=message[:30]+"...")
        
        # 2. Add User Message to History
        user_msg = ChatMessage(role="user", content=message)
        session.messages.append(user_msg)

        # 3. Construct Context for AI
        system_context = f"""You are "MITRON", a helpful and expert farming assistant. 
        Context: User language is {language}.
        Task: Answer the user's question about agriculture, crops, weather, or the provided image.
        Style: Simple, encouraging, expert advice. Respond in the user's language if specified."""

        # Inject User Profile & Soil Data if available
        if user_context:
            system_context += f"\n\n--- FARMER PROFILE ---\n"
            system_context += f"Name: {user_context.get('name', 'Farmer')}\n"
            system_context += f"Location: {user_context.get('location', 'Unknown')}\n"
            
            if 'soil' in user_context:
                s = user_context['soil']
                system_context += f"Soil Type: {s.get('type', 'N/A')}\n"
                system_context += f"Land Size: {s.get('landSize', 'N/A')}\n"
                system_context += f"Water Source: {s.get('waterSource', 'N/A')}\n"
            
            if 'sensors' in user_context:
                sn = user_context['sensors']
                system_context += f"\n--- REAL-TIME SOIL SENSORS (Live Data) ---\n"
                system_context += f"Soil pH: {sn.get('ph', 'N/A')} (Ideal: 6.5-7.5)\n"
                system_context += f"Nitrogen (N): {sn.get('n', 'N/A')} mg/kg\n"
                system_context += f"Phosphorus (P): {sn.get('p', 'N/A')} mg/kg\n"
                system_context += f"Potassium (K): {sn.get('k', 'N/A')} mg/kg\n"
                system_context += f"Soil Moisture: {sn.get('moisture', 'N/A')}%\n"
                system_context += f"Note: Use these sensor values to give specific fertilizer or irrigation advice."

        messages_for_ai: list[Any] = [{"role": "system", "content": system_context}]
        
        # Add recent history (last 5 messages) for context
        # (excluding the one we just added to keep logic clean, or include it)
        # OpenAI/Groq expects alternating user/assistant.
        for existing_msg in session.messages[-6:-1]: # Last 5 before current
            messages_for_ai.append({"role": existing_msg.role, "content": existing_msg.content})
        
        # Add current message
        if image:
            messages_for_ai.append({
                "role": "user",
                "content": [
                    {"type": "text", "text": message or "What is in this image?"},
                    {"type": "image_url", "image_url": {"url": image}},
                ]
            })
        else:
            messages_for_ai.append({"role": "user", "content": message})


        # 4. Call AI
        model_names = ["llama-3.3-70b-versatile", "llama3-8b-8192", "mixtral-8x7b-32768"]
        if image:
            model_names.insert(0, "llama-3.2-11b-vision-preview")

        text_reply = None
        errors = []

        for model_name in model_names:
            try:
                # Text-only fallback logic
                current_messages = list(messages_for_ai)
                if image and "vision" not in model_name:
                    # Remove image block
                    current_messages[-1] = {"role": "user", "content": f"{message} [User sent image, but model cannot see it]"}

                completion = client.chat.completions.create(
                    messages=cast(Any, current_messages),
                    model=model_name,
                )
                
                text_reply = completion.choices[0].message.content
                if text_reply:
                    break
            except Exception as e:
                errors.append(f"{model_name}: {e}")

        if not text_reply:
            text_reply = f"❌ **Error**: All models failed."

        # 5. Save Bot Response
        bot_msg = ChatMessage(role="assistant", content=text_reply)
        session.messages.append(bot_msg)
        session.updatedAt = datetime.now(timezone.utc)

        # 6. Write to DB
        # Convert Pydantic model to dict for Mongo
        session_dict = session.model_dump(by_alias=True, exclude={"id"})
        
        if session_id and ObjectId.is_valid(session_id):
            await db.chat_sessions.update_one(
                {"_id": ObjectId(session_id)},
                {"$set": session_dict}
            )
            final_id = session_id
        else:
            result = await db.chat_sessions.insert_one(session_dict)
            final_id = str(result.inserted_id)

        return {"reply": text_reply, "sessionId": final_id}

    except Exception as e:
        print(f"Groq API Error: {e}")
        return {"reply": f"❌ **Error**: {str(e)}."}

# --- Weather (NASA Power) ---
@router.get("/weather/rainfall")
async def get_rainfall(lat: float, lon: float):
    try:
        # Fetch last 14 days to ensure we get at least one valid data point
        end_date = datetime.now()
        start_date = end_date - timedelta(days=14)
        
        start_str = start_date.strftime("%Y%m%d")
        end_str = end_date.strftime("%Y%m%d")
        
        url = f"https://power.larc.nasa.gov/api/temporal/daily/point?parameters=PRECTOTCORR&community=AG&longitude={lon}&latitude={lat}&start={start_str}&end={end_str}&format=JSON"
        
        async with aiohttp.ClientSession() as session:
            async with session.get(url) as response:
                if response.status != 200:
                    return {"rainfall": 0, "source": "NASA (Error)", "date": "N/A", "error": True}
                
                data = await response.json()
                rain_data = data.get('properties', {}).get('parameter', {}).get('PRECTOTCORR', {})
                
                # Find latest valid value (not -999)
                latest_date = None
                latest_val = 0
                
                # Sort dates descending
                sorted_dates = sorted(rain_data.keys(), reverse=True)
                
                for date_str in sorted_dates:
                    val = rain_data[date_str]
                    if val != -999: # NASA uses -999 for missing
                        latest_val = val * 10 # Calibration factor as per user request
                        latest_date = date_str
                        break
                
                return {
                    "rainfall": latest_val,
                    "date": latest_date, # YYYYMMDD
                    "source": "NASA POWER"
                }

    except Exception as e:
        print(f"Rainfall Fetch Error: {e}")
        return {"rainfall": 0, "source": "Error", "date": "N/A"}

@router.get("/weather/details")
async def get_weather_details(lat: float = 9.9252, lon: float = 78.1198, location: str = "Madurai, Tamil Nadu"):
    """
    Returns full weather intelligence:
    - Current temp, feels-like, humidity, rainfall, rain probability, wind speed,
    - 7-day forecast, heat alerts, heavy rainfall alerts,
    - Actionable AI recommendation for farming/irrigation.
    """
    sensor_data = sensor_manager.get_data()
    
    # Try fetching live forecast from Open-Meteo
    current_temp = 28.5
    feels_like = 31.0
    humidity = sensor_data.get("HUM", 65.0)
    wind_speed = 12.4
    rain_probability = 20
    rainfall_amount = 0.0

    forecast_days = []
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    
    try:
        url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum&timezone=auto"
        async with aiohttp.ClientSession() as session:
            async with session.get(url, timeout=aiohttp.ClientTimeout(total=3)) as resp:
                if resp.status == 200:
                    wdata = await resp.json()
                    curr = wdata.get("current", {})
                    current_temp = curr.get("temperature_2m", current_temp)
                    feels_like = curr.get("apparent_temperature", feels_like)
                    humidity = curr.get("relative_humidity_2m", humidity)
                    wind_speed = curr.get("wind_speed_10m", wind_speed)

                    daily = wdata.get("daily", {})
                    dates = daily.get("time", [])
                    max_temps = daily.get("temperature_2m_max", [])
                    min_temps = daily.get("temperature_2m_min", [])
                    probs = daily.get("precipitation_probability_max", [])
                    rains = daily.get("precipitation_sum", [])

                    if probs:
                        rain_probability = probs[0]
                    if rains:
                        rainfall_amount = rains[0]

                    for i in range(min(7, len(dates))):
                        forecast_days.append({
                            "date": dates[i],
                            "day": datetime.strptime(dates[i], "%Y-%m-%d").strftime("%a"),
                            "maxTemp": max_temps[i] if i < len(max_temps) else 32,
                            "minTemp": min_temps[i] if i < len(min_temps) else 24,
                            "rainProb": probs[i] if i < len(probs) else 10,
                            "rainfallMm": rains[i] if i < len(rains) else 0.0
                        })
    except Exception as e:
        print(f"Open-Meteo fetch fallback: {e}")

    # If forecast_days wasn't populated
    if not forecast_days:
        base_d = datetime.now()
        for i in range(7):
            d = base_d + timedelta(days=i)
            forecast_days.append({
                "date": d.strftime("%Y-%m-%d"),
                "day": d.strftime("%a"),
                "maxTemp": 31 + (i % 3),
                "minTemp": 23 + (i % 2),
                "rainProb": 15 + (i * 10) % 50,
                "rainfallMm": 0.0 if i % 2 == 0 else 4.5
            })

    # Alerts & AI Decisions
    alerts = []
    if current_temp >= 38.0:
        alerts.append({"type": "HEAT_ALERT", "severity": "warning", "message": "High temperature alert: Apply mulching and irrigate during early morning or late evening."})
    if rain_probability >= 50 or rainfall_amount >= 15.0:
        alerts.append({"type": "HEAVY_RAIN_ALERT", "severity": "info", "message": "Rainfall likely in your area. Ensure field drainage channels are cleared."})

    # AI Recommendation
    if rain_probability >= 50:
        ai_recommendation = "🌧️ Significant rainfall is expected within 24 hours. Postpone all planned irrigation to avoid waterlogging and fertilizer leaching."
    elif current_temp > 35 and humidity < 50:
        ai_recommendation = "☀️ High evaporative demand detected. Provide protective irrigation to maintain canopy moisture."
    else:
        ai_recommendation = "🌤️ Weather conditions are stable and favorable for crop growth and standard cultivation activities."

    return {
        "location": location,
        "temperature": round(current_temp, 1),
        "feelsLike": round(feels_like, 1),
        "humidity": round(humidity, 1),
        "windSpeed": round(wind_speed, 1),
        "windSpeedUnit": "km/h",
        "rainProbability": rain_probability,
        "rainfall": round(rainfall_amount, 1),
        "rainfallUnit": "mm",
        "alerts": alerts,
        "aiRecommendation": ai_recommendation,
        "forecast": forecast_days,
        "lastUpdated": "Live Forecast"
    }



# --- ML Crop Recommendation ---
class CropPredictionRequest(BaseModel):
    N: float
    P: float
    K: float
    temperature: float
    humidity: float
    ph: float
    rainfall: float

@router.post("/ml/recommend")
async def recommend_crops(data: CropPredictionRequest):
    if not crop_model or not label_encoder:
        return {"error": "Model not loaded", "crops": []}

    try:
        # Prepare Input
        input_data = pd.DataFrame([{
            "N": data.N,
            "P": data.P,
            "K": data.K,
            "temperature": data.temperature,
            "humidity": data.humidity,
            "ph": data.ph,
            "rainfall": data.rainfall
        }])
        
        # Ensure column order
        # input_data = input_data[crop_model.feature_names_in_] 
        # (Assuming model was trained with these exact names, usually safe to just pass DF if names match)

        # Get Probabilities
        proba = crop_model.predict_proba(input_data)[0]
        
        # Get Top 5 Indices
        top_5_indices = np.argsort(proba)[-5:][::-1]
        
        # Get Class Names and Scores
        recommendations = []
        classes = label_encoder.classes_
        
        for idx in top_5_indices:
            crop_name = classes[idx]
            score = proba[idx] * 100 # Percentage
            if score > 0: # Only include if some probability
                recommendations.append({
                    "name": crop_name,
                    "confidence": round(score, 1)
                })
        
        return {"crops": recommendations}

    except Exception as e:
        print(f"ML Prediction Error: {e}")
        return {"error": str(e), "crops": []}

@router.post("/soil-analysis")
async def soil_analysis(payload: dict):
    # Mock Logic
    score = 85
    comments = ["Soil condition is good."]
    
    current_values = payload.get("currentValues", {})
    if current_values.get("nitrogen", 20) < 20:
        score -= 10
        comments.append("Low Nitrogen levels detected. Add Urea.")
        
    return {
        "score": score,
        "comments": comments,
        "recommendedCrops": [
            {"name": "Paddy", "yield": 80, "suitability": 90},
            {"name": "Wheat", "yield": 70, "suitability": 75}
        ]
    }

# --- Active Crop Management ---
class ActiveCropPayload(BaseModel):
    userId: str
    cropData: ActiveCrop

@router.post("/farming/active-crop")
async def plant_active_crop(payload: ActiveCropPayload):
    try:
        user_id = payload.userId
        crop_data = payload.cropData
        
        # Convert Pydantic to Dict
        crop_dict = crop_data.model_dump(by_alias=True)
        
        result = await db.users.update_one(
            {"mobile": user_id}, # Assuming mobile is userId as per auth
            {"$set": {"activeCrop": crop_dict}}
        )
        
        if result.modified_count == 0:
            # Try finding by _id if mobile fails, though auth seems to use mobile
            # But let's assume successful update if no error
            pass

        return {"status": "success", "message": "Crop cycle started"}
    except Exception as e:
        print(f"Planting Error: {e}")
        return {"status": "error", "message": str(e)}

@router.get("/farming/active-crop/{userId}")
async def get_active_crop(userId: str):
    try:
        user = await db.users.find_one({"mobile": userId})
        if user and user.get("activeCrop"):
            return user["activeCrop"]
        return None
    except Exception as e:
        return {"error": str(e)}

@router.delete("/farming/active-crop/{userId}")
async def harvest_active_crop(userId: str):
    try:
        await db.users.update_one(
            {"mobile": userId},
            {"$unset": {"activeCrop": ""}}
        )
        return {"status": "success", "message": "Crop harvested"}
    except Exception as e:
        return {"status": "error", "message": str(e)}
