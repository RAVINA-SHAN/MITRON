from routes import (
    auth,
    api,
    market,
    admin,
    irrigation,
    crops,
    disease,
    fertilizers,
    analytics,
    notifications,
    rag,
)
from sensor_manager import sensor_manager

import os
import certifi

from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv


# ============================================================
# LOAD ENVIRONMENT VARIABLES
# ============================================================

load_dotenv()


# ============================================================
# FASTAPI APPLICATION
# ============================================================

app = FastAPI()


# ============================================================
# CORS MIDDLEWARE
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# MONGODB CONNECTION
# ============================================================

MONGO_URI = os.getenv("MONGO_URI")

if not MONGO_URI:
    print("WARNING: MONGO_URI is not configured.")

client = AsyncIOMotorClient(
    MONGO_URI,
    tlsCAFile=certifi.where(),
)

db = client.mitron_db


# ============================================================
# STARTUP
# ============================================================

@app.on_event("startup")
async def startup_db_client():

    try:
        await client.admin.command("ping")
        print("Connected to MongoDB Atlas - Connection Verified")

    except Exception as e:
        print(f"MongoDB Connection Failed: {e}")

    # Start Sensor Manager
    try:
        sensor_manager.start()
        print("[SensorManager] Started")

    except Exception as e:
        print(f"[SensorManager] Start Failed: {e}")


# ============================================================
# SHUTDOWN
# ============================================================

@app.on_event("shutdown")
async def shutdown_db_client():

    try:
        client.close()
        print("MongoDB connection closed")

    except Exception as e:
        print(f"MongoDB shutdown error: {e}")

    try:
        sensor_manager.stop()
        print("[SensorManager] Stopped")

    except Exception as e:
        print(f"[SensorManager] Stop error: {e}")


# ============================================================
# API ROUTES
# ============================================================

app.include_router(
    auth.router,
    prefix="/api/auth",
    tags=["auth"],
)

app.include_router(
    api.router,
    prefix="/api",
    tags=["api"],
)

app.include_router(
    crops.router,
    prefix="/api",
    tags=["crops"],
)

app.include_router(
    irrigation.router,
    prefix="/api/irrigation",
    tags=["irrigation"],
)

app.include_router(
    disease.router,
    prefix="/api/disease",
    tags=["disease"],
)

app.include_router(
    fertilizers.router,
    prefix="/api/fertilizers",
    tags=["fertilizers"],
)

app.include_router(
    analytics.router,
    prefix="/api",
    tags=["analytics"],
)

app.include_router(
    notifications.router,
    prefix="/api/notifications",
    tags=["notifications"],
)

app.include_router(
    rag.router,
    prefix="/api/rag",
    tags=["rag"],
)

app.include_router(
    market.router,
    prefix="/api/market",
    tags=["market"],
)

app.include_router(
    admin.router,
    prefix="/api/admin",
    tags=["admin"],
)


# ============================================================
# MITRON REACT FRONTEND
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent

FRONTEND_DIST = BASE_DIR / "frontend" / "dist"


print(f"Frontend directory: {FRONTEND_DIST}")


# ============================================================
# SERVE REACT STATIC ASSETS
# ============================================================

if FRONTEND_DIST.exists():

    assets_dir = FRONTEND_DIST / "assets"

    if assets_dir.exists():

        app.mount(
            "/assets",
            StaticFiles(directory=str(assets_dir)),
            name="assets",
        )

        print("[Frontend] Assets mounted")


# ============================================================
# SERVE REACT APPLICATION
# ============================================================

if FRONTEND_DIST.exists():

    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):

        requested_file = FRONTEND_DIST / full_path

        # Serve an existing frontend file
        if full_path and requested_file.is_file():

            return FileResponse(
                str(requested_file)
            )

        # Serve React index.html
        index_file = FRONTEND_DIST / "index.html"

        if index_file.exists():

            return FileResponse(
                str(index_file)
            )

        return {
            "message": "MITRON frontend build not found"
        }

else:

    @app.get("/")
    async def frontend_not_built():

        return {
            "message": "MITRON API is Running (Python/FastAPI)",
            "warning": "React frontend build was not found.",
        }
