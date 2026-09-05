from pydantic import BaseModel, Field, BeforeValidator, ConfigDict
from typing import Optional, List, Dict, Annotated
from bson import ObjectId
from datetime import datetime, timezone

# Represents an ObjectId field in the database.
# It will be represented as a `str` on the model so that it can be serialized to JSON.
PyObjectId = Annotated[str, BeforeValidator(str)]

class MongoModel(BaseModel):
    # The _id field will be mapped to `id` in the model
    id: Optional[PyObjectId] = Field(alias="_id", default=None)

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
    )

# --- Shared Sub-Models ---
class Location(BaseModel):
    state: Optional[str] = None
    district: Optional[str] = None
    taluk: Optional[str] = None
    village: Optional[str] = None
    pincode: Optional[str] = None

class Demographics(BaseModel):
    age: Optional[str] = None
    gender: Optional[str] = None
    category: Optional[str] = None # SC/ST/OBC/General
    incomeRange: Optional[str] = None

class FarmingProfile(BaseModel):
    farmerType: Optional[str] = None # Marginal, Small, etc.
    landArea: Optional[str] = None
    landOwnership: Optional[str] = None # Owned, Leased
    landRecordType: Optional[str] = None # Patta/Chitta
    irrigationType: Optional[str] = None
    primaryCrop: Optional[str] = None
    secondaryCrops: Optional[str] = None
    farmingSeason: Optional[str] = None
    farmingSubtypes: Optional[List[str]] = None # Dairy, Poultry etc
    organicFarming: Optional[str] = None

class FinancialProfile(BaseModel):
    hasBankAccount: Optional[str] = None
    bankLinkedAadhaar: Optional[str] = None
    kccStatus: Optional[str] = None # Yes/No/Applied
    loanTaken: Optional[str] = None
    loanAmount: Optional[str] = None

# --- Land Models ---
class Dimensions(BaseModel):
    length: Optional[float] = None
    width: Optional[float] = None

class Area(BaseModel):
    totalArea: Optional[float] = None
    areaUnit: Optional[str] = None # acres, hectares

class SoilProfile(BaseModel):
    soilType: Optional[str] = None
    soilPH: Optional[str] = None
    organicMatter: Optional[str] = None
    drainageCondition: Optional[str] = None
    irrigationAvailable: Optional[str] = None
    soilDepth: Optional[str] = None
    previousCrop: Optional[str] = None

class Land(MongoModel):
    userId: str # Reference to User ID as string
    landType: Optional[str] = None # wetland, dryland
    measurementType: Optional[str] = None # dimensions, area
    dimensions: Optional[Dimensions] = None
    area: Optional[Area] = None
    soilProfile: Optional[SoilProfile] = None
    location: Optional[Location] = None

class ActiveCrop(BaseModel):
    cropId: str
    cropName: str
    varietyId: str
    varietyName: str
    startDate: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    harvestDate: Optional[datetime] = None
    image: Optional[str] = None

# --- User Models ---
class UserBase(BaseModel):
    mobile: str
    aadhar: Optional[str] = None
    fullName: Optional[str] = None
    language: Optional[str] = "en"
    role: Optional[str] = "farmer"
    onboardingCompleted: bool = False
    
    # Detailed Profile
    location: Optional[Location] = None
    demographics: Optional[Demographics] = None
    farming: Optional[FarmingProfile] = None
    financials: Optional[FinancialProfile] = None
    soilProfile: Optional[SoilProfile] = None # Keeping for backward compat / direct access
    activeCrop: Optional[ActiveCrop] = None

class UserCreate(UserBase):
    pass

class UserDB(UserBase, MongoModel):
    pass

# --- Scheme Models ---
class Scheme(MongoModel):
    name: str
    description: Optional[str] = None
    eligibility: Optional[Dict] = None # minLandSize, etc.
    benefits: Optional[str] = None
    applicationProcess: Optional[List[str]] = None
    active: bool = True

# --- Chat Models ---

class ChatMessage(BaseModel):
    role: str # "user" or "assistant"
    content: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatSession(MongoModel):
    userId: str
    title: Optional[str] = "New Chat"
    messages: List[ChatMessage] = []
    createdAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updatedAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class IrrigationEntry(MongoModel):
    sno: Optional[int] = None
    mobile: str
    aadhaar: Optional[str] = None
    userName: Optional[str] = None
    date: str # YYYY-MM-DD format commonly used in Excel
    startTime: str
    endTime: str
    department: str = "District Irrigation Office"
    officer: str = "Admin"
    status: str = "upcoming" # upcoming, active, completed
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# --- Extended VAYON Models ---

class CalendarTask(BaseModel):
    id: str = Field(default_factory=lambda: str(ObjectId()))
    dayNum: int
    date: str
    stage: str
    activity: str
    description: str
    status: str = "upcoming" # upcoming, pending, completed, overdue
    priority: str = "medium" # high, medium, low
    completedAt: Optional[datetime] = None
    notes: Optional[str] = None

class CropCycle(MongoModel):
    userId: str
    cropId: str
    cropName: str
    varietyId: Optional[str] = None
    varietyName: Optional[str] = None
    landArea: Optional[float] = 1.0
    landAreaUnit: Optional[str] = "acres"
    sowingDate: str
    irrigationType: Optional[str] = "Drip Irrigation"
    language: Optional[str] = "en"
    durationDays: int = 120
    expectedHarvestDate: Optional[str] = None
    status: str = "active" # active, harvested, cancelled
    stages: List[Dict] = []
    tasks: List[CalendarTask] = []
    createdAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updatedAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SoilAnalysisRecord(MongoModel):
    userId: str
    score: int
    rating: str
    ph: float
    nitrogen: float
    phosphorus: float
    potassium: float
    soilMoisture: float
    soilType: Optional[str] = None
    deficiencies: List[str] = []
    excesses: List[str] = []
    recommendations: List[str] = []
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DiseasePredictionRecord(MongoModel):
    userId: Optional[str] = None
    crop: str
    disease: str
    confidence: float
    symptoms: str
    organicManagement: str
    chemicalManagement: str
    prevention: str
    imageUrl: Optional[str] = None
    severity: str = "medium"
    detectedAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FarmEconomicsRecord(MongoModel):
    userId: str
    cropName: str
    varietyName: Optional[str] = None
    landArea: float = 1.0
    areaUnit: str = "acres"
    seedCost: float = 0.0
    fertilizerCost: float = 0.0
    laborCost: float = 0.0
    irrigationCost: float = 0.0
    pestCost: float = 0.0
    machineryCost: float = 0.0
    otherExpenses: float = 0.0
    totalCost: float = 0.0
    expectedYield: float = 0.0
    yieldUnit: str = "quintals"
    marketPricePerUnit: float = 0.0
    expectedRevenue: float = 0.0
    expectedProfit: float = 0.0
    costPerAcre: float = 0.0
    roiPercentage: float = 0.0
    breakEvenPrice: float = 0.0
    calculatedAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class NotificationRecord(MongoModel):
    userId: str
    title: str
    message: str
    type: str = "SYSTEM" # IRRIGATION, WEATHER, DISEASE, FERTILIZER, CROP_CALENDAR, HARVEST, MARKET, SYSTEM
    severity: str = "info" # info, warning, success, error
    read: bool = False
    link: Optional[str] = None
    createdAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RagDocument(MongoModel):
    title: str
    category: str
    source: Optional[str] = "ICAR/TNAU"
    content: str
    chunks: List[str] = []
    uploadedBy: Optional[str] = "Admin"
    createdAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SensorReadingLog(MongoModel):
    water: float = 0
    soil: float = 0
    n: float = 0
    p: float = 0
    k: float = 0
    ph: float = 0
    temp: float = 0
    hum: float = 0
    voltage: float = 3.3
    pumpState: str = "OFF"
    deviceStatus: str = "Connected"
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
