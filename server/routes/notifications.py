from fastapi import APIRouter, HTTPException, Path
from typing import List, Dict, Optional
from datetime import datetime, timedelta
from bson import ObjectId
from main import db
from models import NotificationRecord

router = APIRouter()

DEFAULT_NOTIFICATIONS = [
    {
        "title": "🌧️ Weather Alert",
        "message": "Moderate rainfall expected tomorrow evening (18mm). You can postpone planned irrigation.",
        "type": "WEATHER",
        "severity": "info",
        "read": False,
        "timeAgo": "2 hours ago"
    },
    {
        "title": "💧 Irrigation Alert",
        "message": "Soil moisture is currently at 38%, approaching the 40% crop trigger threshold.",
        "type": "IRRIGATION",
        "severity": "warning",
        "read": False,
        "timeAgo": "4 hours ago"
    },
    {
        "title": "🧪 Fertilizer Milestone Due",
        "message": "Vegetative stage booster: Apply split dose of Urea (35 kg/acre) within the next 3 days.",
        "type": "FERTILIZER",
        "severity": "info",
        "read": False,
        "timeAgo": "1 day ago"
    },
    {
        "title": "📈 Mandi Price Spike",
        "message": "Paddy prices increased by ₹85/quintal at Madurai Mandi today.",
        "type": "MARKET",
        "severity": "success",
        "read": True,
        "timeAgo": "1 day ago"
    },
    {
        "title": "🌾 Harvest Approaching",
        "message": "Crop maturity assessment scheduled. Harvest anticipated in approximately 25 days.",
        "type": "HARVEST",
        "severity": "info",
        "read": True,
        "timeAgo": "3 days ago"
    }
]

@router.get("/{user_id}")
async def get_user_notifications(user_id: str):
    """Fetches user notifications, falling back to default operational alerts if new account."""
    cursor = db.notifications.find({"userId": user_id}).sort("createdAt", -1)
    notes = await cursor.to_list(50)

    if not notes:
        # Seed initial realistic notifications for user experience
        now = datetime.utcnow()
        for idx, d in enumerate(DEFAULT_NOTIFICATIONS):
            doc = {
                "userId": user_id,
                "title": d["title"],
                "message": d["message"],
                "type": d["type"],
                "severity": d["severity"],
                "read": d["read"],
                "createdAt": now - timedelta(hours=idx * 6)
            }
            await db.notifications.insert_one(doc)

        cursor = db.notifications.find({"userId": user_id}).sort("createdAt", -1)
        notes = await cursor.to_list(50)

    for n in notes:
        n["id"] = str(n["_id"])
        del n["_id"]

    return notes

@router.patch("/{notification_id}/read")
async def mark_notification_read(notification_id: str):
    """Marks a notification as read."""
    try:
        res = await db.notifications.update_one(
            {"_id": ObjectId(notification_id)},
            {"$set": {"read": True}}
        )
        if res.matched_count == 0:
            raise HTTPException(status_code=404, detail="Notification not found")
        return {"success": True, "id": notification_id}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
