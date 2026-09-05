from fastapi import APIRouter, HTTPException, Body, Query
from typing import Optional, List, Dict
from datetime import datetime, timedelta
from main import db
from models import FarmEconomicsRecord
from sensor_manager import sensor_manager

router = APIRouter()

@router.post("/economics/calculate")
async def calculate_farm_economics(payload: Dict = Body(...)):
    """
    Computes complete financial viability metrics:
    Total Cost, Expected Revenue, Net Profit, Cost/Acre, ROI %, and Break-even Price.
    Persists calculations to MongoDB.
    """
    user_id = payload.get("userId") or "guest_farmer"
    crop_name = payload.get("cropName") or "Paddy"
    variety = payload.get("varietyName") or "Standard"
    land_area = float(payload.get("landArea") or 1.0)
    area_unit = payload.get("areaUnit") or "acres"

    # Input Expenses
    seed_cost = float(payload.get("seedCost") or 0.0)
    fertilizer_cost = float(payload.get("fertilizerCost") or 0.0)
    labor_cost = float(payload.get("laborCost") or 0.0)
    irrigation_cost = float(payload.get("irrigationCost") or 0.0)
    pest_cost = float(payload.get("pestCost") or 0.0)
    machinery_cost = float(payload.get("machineryCost") or 0.0)
    other_expenses = float(payload.get("otherExpenses") or 0.0)

    # Yield and Price
    expected_yield = float(payload.get("expectedYield") or 25.0) # quintals
    yield_unit = payload.get("yieldUnit") or "quintals"
    market_price = float(payload.get("marketPricePerUnit") or 2250.0) # INR / quintal

    total_cost = seed_cost + fertilizer_cost + labor_cost + irrigation_cost + pest_cost + machinery_cost + other_expenses
    expected_revenue = expected_yield * market_price
    expected_profit = expected_revenue - total_cost

    cost_per_acre = total_cost / land_area if land_area > 0 else total_cost
    roi = (expected_profit / total_cost * 100) if total_cost > 0 else 0.0
    break_even = (total_cost / expected_yield) if expected_yield > 0 else 0.0

    record = FarmEconomicsRecord(
        userId=user_id,
        cropName=crop_name,
        varietyName=variety,
        landArea=land_area,
        areaUnit=area_unit,
        seedCost=seed_cost,
        fertilizerCost=fertilizer_cost,
        laborCost=labor_cost,
        irrigationCost=irrigation_cost,
        pestCost=pest_cost,
        machineryCost=machinery_cost,
        otherExpenses=other_expenses,
        totalCost=round(total_cost, 2),
        expectedYield=expected_yield,
        yieldUnit=yield_unit,
        marketPricePerUnit=market_price,
        expectedRevenue=round(expected_revenue, 2),
        expectedProfit=round(expected_profit, 2),
        costPerAcre=round(cost_per_acre, 2),
        roiPercentage=round(roi, 1),
        breakEvenPrice=round(break_even, 2),
        calculatedAt=datetime.utcnow()
    )

    try:
        await db.farm_expenses.insert_one(record.model_dump(by_alias=True, exclude={"id"}))
    except Exception as err:
        print(f"[WARN] Failed to persist farm_expenses to MongoDB: {err}")

    return {
        "success": True,
        "crop": crop_name,
        "variety": variety,
        "landArea": land_area,
        "totalCost": round(total_cost, 2),
        "expectedRevenue": round(expected_revenue, 2),
        "expectedProfit": round(expected_profit, 2),
        "costPerAcre": round(cost_per_acre, 2),
        "roiPercentage": round(roi, 1),
        "breakEvenPrice": round(break_even, 2),
        "costBreakdown": {
            "Seeds": seed_cost,
            "Fertilizers": fertilizer_cost,
            "Labor": labor_cost,
            "Irrigation": irrigation_cost,
            "Pest Management": pest_cost,
            "Machinery": machinery_cost,
            "Other": other_expenses
        }
    }

@router.get("/economics/history/{user_id}")
async def get_economics_history(user_id: str):
    """Retrieves saved farm economics records."""
    try:
        records = await db.farm_expenses.find({"userId": user_id}).sort("calculatedAt", -1).to_list(10)
        for r in records:
            r["id"] = str(r["_id"])
            del r["_id"]
        return records
    except Exception as err:
        print(f"[WARN] Failed to fetch farm_expenses: {err}")
        return []

@router.get("/farm-history/{user_id}")
async def get_farm_history(user_id: str):
    """
    Returns historical season comparisons: Previous Season vs Current Season.
    Crops, Yields, Fertilizers, Irrigation, Diseases, Expenses, Revenue, and Soil Health.
    """
    current_season = {
        "season": "Kharif 2026",
        "status": "Current / Active",
        "crop": "Paddy (CO 51)",
        "landArea": "3.5 Acres",
        "irrigationCycles": 18,
        "waterUsed": "42,000 Liters",
        "fertilizersApplied": "Urea (150kg), DAP (75kg), MOP (50kg)",
        "diseasesTreated": "Early Blast (Tricyclazole applied)",
        "expectedYield": "72 Quintals",
        "estimatedRevenue": "₹1,62,000",
        "totalExpenses": "₹64,500",
        "netProfit": "₹97,500",
        "soilHealthScore": 84
    }

    previous_season = {
        "season": "Rabi 2025-26",
        "status": "Completed / Harvested",
        "crop": "Black Gram (VBN 8)",
        "landArea": "3.5 Acres",
        "irrigationCycles": 8,
        "waterUsed": "18,500 Liters",
        "fertilizersApplied": "DAP (50kg), Micronutrients spray",
        "diseasesTreated": "Yellow Mosaic Virus (Sucking pests managed)",
        "actualYield": "18 Quintals",
        "actualRevenue": "₹1,35,000",
        "totalExpenses": "₹42,000",
        "netProfit": "₹93,000",
        "soilHealthScore": 80
    }

    return {
        "currentSeason": current_season,
        "previousSeason": previous_season,
        "comparisonMetrics": [
            {"metric": "Yield", "current": "72 Q (Est)", "previous": "18 Q", "change": "+15% vs target"},
            {"metric": "Net Margin", "current": "60.1%", "previous": "68.8%", "change": "Healthy"},
            {"metric": "Water Intensity", "current": "12,000 L/acre", "previous": "5,285 L/acre", "change": "Crop dependent"},
            {"metric": "Soil Health Score", "current": "84/100", "previous": "80/100", "change": "+4 points"}
        ]
    }

@router.get("/analytics/{user_id}")
async def get_farm_analytics(user_id: str):
    """
    Generates time-series charts data for:
    Soil Moisture, NPK, pH, Temperature, Humidity, Water Usage, Irrigation History,
    Fertilizer Usage, Crop Growth, and Expenses vs Revenue.
    """
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    
    return {
        "soilMoistureTrend": [
            {"day": d, "moisture": m, "target": 45}
            for d, m in zip(days, [42, 45, 48, 44, 46, 52, 49])
        ],
        "npkTrends": [
            {"day": d, "N": n, "P": p, "K": k}
            for d, n, p, k in zip(days, [135, 138, 140, 142, 140, 139, 140], [42, 44, 45, 45, 46, 45, 45], [58, 59, 60, 60, 61, 60, 60])
        ],
        "temperatureHumidityTrend": [
            {"day": d, "temp": t, "humidity": h}
            for d, t, h in zip(days, [26.5, 27.2, 28.0, 29.1, 27.8, 26.9, 27.5], [68, 65, 62, 59, 64, 70, 65])
        ],
        "waterUsage": [
            {"day": d, "liters": l}
            for d, l in zip(days, [350, 420, 0, 380, 0, 410, 320])
        ],
        "cropGrowthCurve": [
            {"stage": "Germination", "days": 10, "heightCm": 8, "vigor": 95},
            {"stage": "Vegetative", "days": 35, "heightCm": 38, "vigor": 92},
            {"stage": "Tillering", "days": 60, "heightCm": 65, "vigor": 94},
            {"stage": "Flowering", "days": 85, "heightCm": 90, "vigor": 90},
            {"stage": "Maturity", "days": 115, "heightCm": 95, "vigor": 88}
        ],
        "financialSummary": {
            "totalExpenses": 64500,
            "projectedRevenue": 162000,
            "netProfit": 97500,
            "roi": 151.1
        }
    }

@router.get("/reports/farm-report/{user_id}")
async def generate_comprehensive_farm_report(user_id: str):
    """
    Compiles complete Farm Report ready for printable PDF export and farmer records.
    """
    user = await db.users.find_one({"mobile": user_id}) or {}
    active_crop = user.get("activeCrop") or {
        "cropName": "Paddy",
        "varietyName": "CO 51",
        "startDate": "2026-06-15",
        "landArea": 3.5,
        "landAreaUnit": "acres"
    }

    sensor_data = sensor_manager.get_data()

    report = {
        "reportId": f"VAYON-REP-{datetime.utcnow().strftime('%Y%m%d%H%M')}",
        "generatedDate": datetime.utcnow().strftime("%B %d, %Y, %I:%M %p"),
        "farmer": {
            "name": user.get("fullName", "Krishnan Selvam"),
            "mobile": user.get("mobile", user_id),
            "state": user.get("location", {}).get("state", "Tamil Nadu"),
            "district": user.get("location", {}).get("district", "Madurai"),
            "taluk": user.get("location", {}).get("taluk", "Vadipatti"),
            "village": user.get("location", {}).get("village", "Alanganallur")
        },
        "farmDetails": {
            "totalArea": f"{active_crop.get('landArea', 3.5)} {active_crop.get('landAreaUnit', 'Acres')}",
            "soilType": user.get("soilProfile", {}).get("soilType", "Clay Loam"),
            "irrigationType": active_crop.get("irrigationType", "Drip & Canal"),
            "sensorNodeStatus": sensor_data.get("status")
        },
        "activeCropCycle": {
            "crop": active_crop.get("cropName"),
            "variety": active_crop.get("varietyName"),
            "sowingDate": active_crop.get("startDate"),
            "harvestDate": active_crop.get("harvestDate", "2026-10-15"),
            "currentStage": "Vegetative Growth / Panicle Primordia",
            "progressPercent": 62
        },
        "soilHealth": {
            "healthScore": "84/100 (Good)",
            "pH": sensor_data.get("PH", 6.8),
            "nitrogen": f"{sensor_data.get('N', 140)} mg/kg",
            "phosphorus": f"{sensor_data.get('P', 45)} mg/kg",
            "potassium": f"{sensor_data.get('K', 60)} mg/kg",
            "soilMoisture": f"{sensor_data.get('SOIL', 450)}",
            "recommendation": "Maintain split urea dosing and incorporate 2 tons/acre compost."
        },
        "irrigationAudit": {
            "mode": "AUTO",
            "status": "Operational",
            "waterLevel": f"{sensor_data.get('WATER', 68)}%",
            "averageMoisture": "46%",
            "weeklyWaterConsumed": "2,450 Liters"
        },
        "cropEconomics": {
            "totalExpenses": "₹64,500",
            "expectedYield": "72 Quintals",
            "expectedRevenue": "₹1,62,000",
            "netProfit": "₹97,500",
            "breakEvenPrice": "₹895 / Quintal"
        },
        "aiAgronomicSummary": "Crop vigor is strong. With the approaching light rains, skip tomorrow's scheduled irrigation cycle. Apply secondary MOP booster at panicle emergence for optimal grain filling."
    }

    return report
