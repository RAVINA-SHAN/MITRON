import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useVoice } from '../context/VoiceContext';
import {
    Sprout, MapPin, Ruler, RefreshCw, Calendar, Droplets, Thermometer,
    Cloud, TestTube, ChevronRight, Droplet, Lightbulb, AlertTriangle,
    ShieldAlert, Activity, CheckCircle2, ArrowRight, Bell, Zap, Cpu
} from 'lucide-react';
import { cropDatabase, calculateSoilSuitability, getSoilMatchDetails } from '../utils/cropData';
import Chatbot from '../components/Chatbot';
import Navigation from '../components/Navigation';
import { useCrop } from '../context/CropContext';

const Dashboard = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const { speak } = useVoice();
    const { activeCrop } = useCrop();

    const [userProfile, setUserProfile] = useState(null);
    const [availableCrops, setAvailableCrops] = useState([]);
    const [irrigationSummary, setIrrigationSummary] = useState(null);

    // Real-time IoT Sensor Data
    const [liveSensorData, setLiveSensorData] = useState({
        WATER: 68,
        SOIL: 450,
        N: 140,
        P: 45,
        K: 60,
        PH: 6.8,
        TEMP: 27.5,
        HUM: 65.0,
        VOLTAGE: 3.3,
        PUMP: "OFF",
        status: "Checking...",
        is_connected: false,
        seconds_ago: 0
    });

    // Dynamic Farm Health Score
    const [farmHealth, setFarmHealth] = useState({
        score: 82,
        rating: "Good",
        factors: [],
        summary: "Farm conditions are stable with healthy soil moisture and balanced NPK."
    });

    // Weather & Alerts
    const [weatherData, setWeatherData] = useState({
        locationName: "Loading weather...",
        temperature: 28.5,
        feelsLike: 31.0,
        humidity: 65,
        rainfall: 0,
        rainProbability: 20,
        rainfallSource: "NASA / Open-Meteo",
        alerts: []
    });

    // Today's Farming Tasks
    const [todayTasks, setTodayTasks] = useState([
        { id: '1', title: 'Irrigation Check', desc: 'Inspect drip lines for CO 51 plot', status: 'upcoming', priority: 'high', time: '10:00 AM' },
        { id: '2', title: 'NPK Top Dressing', desc: 'Prepare split urea application (35kg/acre)', status: 'pending', priority: 'medium', time: '4:00 PM' },
        { id: '3', title: 'Pest Scouting', desc: 'Monitor leaf tips for yellow stem borer', status: 'completed', priority: 'low', time: '7:30 AM' }
    ]);

    // Notifications & Alerts Feed
    const [alertsFeed, setAlertsFeed] = useState([
        { id: 'a1', title: '🌧️ Weather Alert', message: 'Rainfall expected in 24h. Postpone irrigation.', type: 'weather', severity: 'info' },
        { id: 'a2', title: '💧 Irrigation Notice', message: 'Soil moisture is at 42%, approaching threshold.', type: 'irrigation', severity: 'warning' },
        { id: 'a3', title: '🧪 Fertilizer Due', message: 'Vegetative booster due within 3 days.', type: 'fertilizer', severity: 'info' }
    ]);

    // 1. Fetch Live IoT Sensors (COM9)
    const fetchSensors = async () => {
        try {
            const res = await fetch('/api/sensors/live');
            if (res.ok) {
                const data = await res.json();
                setLiveSensorData(data);
            }
        } catch (err) {
            console.error("Sensor fetch error", err);
        }
    };

    // 2. Fetch Farm Health Score
    const fetchFarmHealth = async () => {
        try {
            const res = await fetch('/api/farm-health');
            if (res.ok) {
                const data = await res.json();
                setFarmHealth(data);
            }
        } catch (err) {
            console.error("Health score fetch error", err);
        }
    };

    useEffect(() => {
        fetchSensors();
        fetchFarmHealth();
        const sensorInterval = setInterval(fetchSensors, 4000);
        const healthInterval = setInterval(fetchFarmHealth, 15000);
        return () => {
            clearInterval(sensorInterval);
            clearInterval(healthInterval);
        };
    }, []);

    // 3. Mount User Profile & Context
    useEffect(() => {
        const storedProfile = sessionStorage.getItem('userProfile');
        if (!storedProfile) {
            navigate('/profile-setup');
            return;
        }

        try {
            const profile = JSON.parse(storedProfile);
            setUserProfile(profile);

            // Fetch Irrigation Schedule for user
            if (profile.mobile) {
                fetch(`/api/irrigation/my-schedule?mobile=${profile.mobile}`)
                    .then(res => res.json())
                    .then(data => setIrrigationSummary(data))
                    .catch(e => console.error("Irrigation fetch error", e));

                fetch(`/api/notifications/${profile.mobile}`)
                    .then(res => res.json())
                    .then(notes => {
                        if (Array.isArray(notes) && notes.length > 0) {
                            setAlertsFeed(notes.slice(0, 3));
                        }
                    })
                    .catch(() => {});
            }

            // Available crops
            const locationKey = `IN-${profile.state || 'Tamil Nadu'}`;
            const baseCrops = cropDatabase[locationKey] || cropDatabase.default;
            const processed = baseCrops.map(crop => ({
                ...crop,
                suitability: calculateSoilSuitability(crop, profile),
                soilMatch: getSoilMatchDetails(crop, profile)
            })).sort((a, b) => b.suitability - a.suitability);
            setAvailableCrops(processed);

            // Weather details
            fetch('/api/weather/details?lat=9.9252&lon=78.1198&location=' + encodeURIComponent(profile.district || 'Madurai'))
                .then(res => res.json())
                .then(w => {
                    if (w && w.temperature) {
                        setWeatherData({
                            locationName: w.location,
                            temperature: w.temperature,
                            feelsLike: w.feelsLike,
                            humidity: w.humidity,
                            rainfall: w.rainfall,
                            rainProbability: w.rainProbability,
                            rainfallSource: "Open-Meteo & NASA",
                            alerts: w.alerts || []
                        });
                    }
                })
                .catch(() => {});

        } catch (e) {
            console.error("Profile parse error", e);
        }
    }, [navigate]);

    if (!userProfile) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-mitron-light dark:bg-gray-900 text-mitron-green font-bold text-lg">
                {t('loading') || 'Loading VAYON...'}
            </div>
        );
    }

    // Determine Irrigation Card Display
    const getIrrigationDisplay = () => {
        if (!irrigationSummary) return { title: "Checking schedule...", time: "Loading...", status: "checking" };
        if (irrigationSummary.current) {
            return {
                title: "Active Irrigation Turn",
                time: `${irrigationSummary.current.startTime} - ${irrigationSummary.current.endTime}`,
                status: "active",
                officer: irrigationSummary.current.officer
            };
        } else if (irrigationSummary.upcoming && irrigationSummary.upcoming.length > 0) {
            const next = irrigationSummary.upcoming[0];
            return {
                title: `Next Turn: ${next.date}`,
                time: `${next.startTime}`,
                status: "upcoming",
                officer: next.officer
            };
        }
        return { title: t('noUpcomingTurns') || "No upcoming turns", time: "On Demand", status: "idle" };
    };

    const irrDisplay = getIrrigationDisplay();
    const activeCropDisplay = activeCrop || {
        cropName: userProfile.farming?.primaryCrop || "Paddy (Rice)",
        varietyName: "CO 51",
        stage: "Vegetative Growth",
        landArea: userProfile.landArea || "3.5",
        landUnit: userProfile.landUnit || "Acres"
    };

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            {/* Top Navigation */}
            <Navigation title="Smart Agriculture Dashboard" />

            <div className="p-3 md:p-5 max-w-7xl mx-auto space-y-4">

                {/* Top Row: Farmer Profile & Farm Health Score */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Farmer Welcome & Location Card */}
                    <div className="md:col-span-2 bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border-l-4 border-mitron-green flex flex-col justify-between">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                            <div>
                                <span className="text-xs font-bold uppercase tracking-wider text-mitron-green dark:text-green-400">
                                    VAYON Farmer Hub
                                </span>
                                <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white mt-0.5">
                                    {t('welcomeUser') || 'Welcome'}, {userProfile.fullName || 'Farmer'}!
                                </h1>
                                <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-1">
                                    <MapPin size={13} className="text-red-500" />
                                    {userProfile.district || 'Madurai'}, {userProfile.state || 'Tamil Nadu'}
                                    <span className="mx-1">•</span>
                                    <Ruler size={13} className="text-blue-500" />
                                    {userProfile.landArea || '3.5'} {userProfile.landUnit || 'Acres'}
                                </p>
                            </div>

                            {/* Active Crop Pill */}
                            <div className="bg-green-50 dark:bg-green-950/60 border border-green-200 dark:border-green-800 px-3 py-1.5 rounded-xl flex items-center gap-2">
                                <Sprout className="text-mitron-green dark:text-green-400" size={20} />
                                <div>
                                    <span className="text-[10px] text-gray-500 dark:text-gray-400 block uppercase font-bold">Current Crop</span>
                                    <span className="text-xs font-bold text-gray-800 dark:text-green-200">
                                        {activeCropDisplay.cropName} ({activeCropDisplay.varietyName})
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Quick Status Bar inside Welcome */}
                        <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-gray-100 dark:border-gray-700/60 text-center">
                            <div className="p-1.5 bg-gray-50 dark:bg-gray-700/40 rounded-lg">
                                <span className="text-[10px] text-gray-400 dark:text-gray-400 block">Growth Stage</span>
                                <span className="text-xs font-bold text-gray-700 dark:text-gray-200 truncate block">
                                    {activeCropDisplay.stage || "Vegetative Growth"}
                                </span>
                            </div>
                            <div className="p-1.5 bg-gray-50 dark:bg-gray-700/40 rounded-lg">
                                <span className="text-[10px] text-gray-400 dark:text-gray-400 block">Irrigation Mode</span>
                                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 block">
                                    AUTO (Smart Drip)
                                </span>
                            </div>
                            <div className="p-1.5 bg-gray-50 dark:bg-gray-700/40 rounded-lg">
                                <span className="text-[10px] text-gray-400 dark:text-gray-400 block">Next Harvest</span>
                                <span className="text-xs font-bold text-green-700 dark:text-green-400 block">
                                    ~45 Days
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* FARM HEALTH SCORE CARD (Requirement 3) */}
                    <div className="bg-gradient-to-br from-green-800 to-mitron-dark text-white rounded-2xl p-5 shadow-lg relative overflow-hidden flex flex-col justify-between">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Activity size={120} />
                        </div>
                        <div className="relative z-10">
                            <div className="flex justify-between items-center">
                                <span className="text-xs uppercase tracking-wider text-green-200 font-semibold flex items-center gap-1.5">
                                    <Activity size={14} className="text-green-400" />
                                    Farm Health Index
                                </span>
                                <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full text-white font-bold">
                                    AI Agronomic Score
                                </span>
                            </div>

                            <div className="my-3 flex items-baseline gap-3">
                                <span className="text-5xl font-extrabold tracking-tight">{farmHealth.score}</span>
                                <span className="text-xl font-medium text-green-200">/ 100</span>
                                <span className="ml-auto text-xs px-2.5 py-1 rounded-full bg-green-400/25 border border-green-300/40 font-bold uppercase text-green-200">
                                    {farmHealth.rating}
                                </span>
                            </div>

                            <p className="text-xs text-green-100 leading-relaxed line-clamp-2">
                                {farmHealth.summary}
                            </p>
                        </div>

                        <div className="relative z-10 mt-3 pt-2 border-t border-white/15 flex items-center justify-between text-[11px] text-green-200">
                            <span>Evaluated from NPK, pH & Moisture</span>
                            <button
                                onClick={() => navigate('/soil-health')}
                                className="font-bold underline hover:text-white flex items-center gap-0.5"
                            >
                                Details <ChevronRight size={12} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* REAL-TIME IoT SENSORS (Requirement 4: COM9 Integration) */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 md:p-5 shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 mb-3 border-b border-gray-100 dark:border-gray-700 gap-2">
                        <div className="flex items-center gap-2">
                            <Cpu className="text-mitron-green dark:text-green-400" size={20} />
                            <div>
                                <h3 className="font-bold text-gray-800 dark:text-white text-sm md:text-base flex items-center gap-2">
                                    Real-time IoT Field Sensor Node
                                    <span className="text-[11px] font-normal text-gray-400">(Port COM9)</span>
                                </h3>
                            </div>
                        </div>

                        {/* Connection Status Badge */}
                        <div className="flex items-center gap-2">
                            <div className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                                liveSensorData.is_connected
                                    ? 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300'
                                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            }`}>
                                <span className={`h-2 w-2 rounded-full ${
                                    liveSensorData.is_connected ? 'bg-green-500 animate-pulse' : 'bg-amber-500'
                                }`} />
                                <span>{liveSensorData.is_connected ? 'SENSOR NODE CONNECTED' : 'SENSOR NODE OFFLINE (SIMULATED)'}</span>
                            </div>

                            <button
                                onClick={fetchSensors}
                                className="p-1 text-gray-400 hover:text-mitron-green transition"
                                title="Refresh Sensor Data"
                            >
                                <RefreshCw size={15} />
                            </button>
                        </div>
                    </div>

                    {/* Sensor Metric Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                        {/* 1. Soil Moisture */}
                        <div className="bg-green-50 dark:bg-white/5 p-3 rounded-xl border border-green-100 dark:border-white/10 text-center">
                            <span className="text-[11px] text-gray-500 dark:text-gray-400 block font-medium">Soil Moisture</span>
                            <span className="text-xl font-extrabold text-green-700 dark:text-green-400 block my-1">
                                {liveSensorData.SOIL !== undefined ? liveSensorData.SOIL : '--'}
                            </span>
                            <span className="text-[10px] text-gray-400 block">Raw capacitive</span>
                        </div>

                        {/* 2. Soil pH */}
                        <div className="bg-blue-50 dark:bg-white/5 p-3 rounded-xl border border-blue-100 dark:border-white/10 text-center">
                            <span className="text-[11px] text-gray-500 dark:text-gray-400 block font-medium">Soil pH</span>
                            <span className="text-xl font-extrabold text-blue-700 dark:text-blue-400 block my-1">
                                {liveSensorData.PH !== undefined ? liveSensorData.PH : '--'}
                            </span>
                            <span className="text-[10px] text-gray-400 block">Ideal: 6.5 - 7.2</span>
                        </div>

                        {/* 3. Nitrogen (N) */}
                        <div className="bg-purple-50 dark:bg-white/5 p-3 rounded-xl border border-purple-100 dark:border-white/10 text-center">
                            <span className="text-[11px] text-gray-500 dark:text-gray-400 block font-medium">Nitrogen (N)</span>
                            <span className="text-xl font-extrabold text-purple-700 dark:text-purple-400 block my-1">
                                {liveSensorData.N !== undefined ? liveSensorData.N : '--'}
                            </span>
                            <span className="text-[10px] text-gray-400 block">mg/kg (Soil)</span>
                        </div>

                        {/* 4. Phosphorus (P) */}
                        <div className="bg-indigo-50 dark:bg-white/5 p-3 rounded-xl border border-indigo-100 dark:border-white/10 text-center">
                            <span className="text-[11px] text-gray-500 dark:text-gray-400 block font-medium">Phosphorus (P)</span>
                            <span className="text-xl font-extrabold text-indigo-700 dark:text-indigo-400 block my-1">
                                {liveSensorData.P !== undefined ? liveSensorData.P : '--'}
                            </span>
                            <span className="text-[10px] text-gray-400 block">mg/kg (Soil)</span>
                        </div>

                        {/* 5. Potassium (K) */}
                        <div className="bg-orange-50 dark:bg-white/5 p-3 rounded-xl border border-orange-100 dark:border-white/10 text-center">
                            <span className="text-[11px] text-gray-500 dark:text-gray-400 block font-medium">Potassium (K)</span>
                            <span className="text-xl font-extrabold text-orange-700 dark:text-orange-400 block my-1">
                                {liveSensorData.K !== undefined ? liveSensorData.K : '--'}
                            </span>
                            <span className="text-[10px] text-gray-400 block">mg/kg (Soil)</span>
                        </div>

                        {/* 6. Temperature */}
                        <div className="bg-amber-50 dark:bg-white/5 p-3 rounded-xl border border-amber-100 dark:border-white/10 text-center">
                            <span className="text-[11px] text-gray-500 dark:text-gray-400 block font-medium">Temperature</span>
                            <span className="text-xl font-extrabold text-amber-700 dark:text-amber-400 block my-1">
                                {liveSensorData.TEMP !== undefined ? `${liveSensorData.TEMP}°C` : '--'}
                            </span>
                            <span className="text-[10px] text-gray-400 block">Canopy temp</span>
                        </div>

                        {/* 7. Water Level */}
                        <div className="bg-cyan-50 dark:bg-white/5 p-3 rounded-xl border border-cyan-100 dark:border-white/10 text-center">
                            <span className="text-[11px] text-gray-500 dark:text-gray-400 block font-medium">Water Tank</span>
                            <span className="text-xl font-extrabold text-cyan-700 dark:text-cyan-400 block my-1">
                                {liveSensorData.WATER !== undefined ? `${liveSensorData.WATER}%` : '--'}
                            </span>
                            <span className="text-[10px] text-gray-400 block">Tank level</span>
                        </div>

                        {/* 8. Pump State */}
                        <div className="bg-gray-50 dark:bg-white/5 p-3 rounded-xl border border-gray-200 dark:border-white/10 text-center">
                            <span className="text-[11px] text-gray-500 dark:text-gray-400 block font-medium">Pump State</span>
                            <span className={`text-xl font-extrabold block my-1 ${
                                liveSensorData.PUMP === 'ON' ? 'text-green-600 animate-pulse' : 'text-gray-600 dark:text-gray-300'
                            }`}>
                                {liveSensorData.PUMP || 'OFF'}
                            </span>
                            <span className="text-[10px] text-gray-400 block">
                                {liveSensorData.VOLTAGE ? `${liveSensorData.VOLTAGE}V bus` : 'Standby'}
                            </span>
                        </div>
                    </div>

                    <div className="mt-3 flex justify-between items-center text-[11px] text-gray-400 dark:text-gray-500">
                        <span>Last Updated: {liveSensorData.seconds_ago ? `${liveSensorData.seconds_ago} seconds ago` : 'Live'}</span>
                        <button
                            onClick={() => navigate('/iot-sensors')}
                            className="text-mitron-green dark:text-green-400 font-bold hover:underline"
                        >
                            Open IoT Sensor Console →
                        </button>
                    </div>
                </div>

                {/* Primary Action Row: Irrigation Turnover & Recommended Crops */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Blue Irrigation Turnover Card */}
                    <div
                        onClick={() => navigate('/smart-irrigation')}
                        className="md:col-span-2 bg-gradient-to-r from-blue-600 to-blue-500 dark:from-blue-700 dark:to-blue-900 rounded-2xl p-5 text-white shadow-lg cursor-pointer transform transition hover:scale-[1.01] hover:shadow-xl relative overflow-hidden flex flex-col justify-between"
                    >
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Droplets size={120} />
                        </div>

                        <div className="relative z-10">
                            <div className="flex justify-between items-start mb-2">
                                <h2 className="text-xs uppercase tracking-wider font-semibold text-blue-100 flex items-center gap-1.5">
                                    <Droplet size={16} className="text-cyan-300" />
                                    {t('irrigationTurnOver') || 'Smart Irrigation Turn Over'}
                                </h2>
                                <span className="bg-white/20 text-xs px-2.5 py-0.5 rounded-full font-bold">
                                    Mode: AUTO
                                </span>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-2">
                                <div>
                                    <p className="text-blue-100 text-sm mb-1">{irrDisplay.title}</p>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-4xl font-extrabold">{irrDisplay.time}</span>
                                    </div>
                                    {irrDisplay.officer && (
                                        <div className="mt-3 flex items-center gap-2 text-xs bg-black/20 w-fit px-3 py-1 rounded-full border border-white/10">
                                            <span>Assigned by {irrDisplay.officer}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="bg-white/10 backdrop-blur-xs p-3 rounded-xl border border-white/10 min-w-[140px]">
                                    <p className="text-xs text-blue-200 mb-1">{t('status') || 'Status'}</p>
                                    <div className="flex items-center gap-2">
                                        <span className="relative flex h-3 w-3">
                                            {irrDisplay.status === 'active' && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>}
                                            <span className={`relative inline-flex rounded-full h-3 w-3 ${irrDisplay.status === 'active' ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                                        </span>
                                        <span className="font-bold text-base capitalize">{irrDisplay.status}</span>
                                    </div>
                                    <div className="mt-2 text-xs flex items-center gap-1 text-blue-100">
                                        <span>Manage Irrigation</span> <ChevronRight size={12} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Green Recommended Crops Card */}
                    <div
                        onClick={() => navigate('/recommended-crops')}
                        className="bg-mitron-green text-white p-5 rounded-2xl shadow-md flex flex-col justify-between cursor-pointer hover:bg-mitron-dark transition-all group"
                    >
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-xs text-green-200 uppercase tracking-wider font-semibold">AI Decision Engine</span>
                                <div className="bg-white/20 p-2 rounded-full transform group-hover:rotate-12 transition">
                                    <Sprout size={20} />
                                </div>
                            </div>
                            <h3 className="font-bold text-xl">{t('recommendedCrops') || 'Recommended Crops'}</h3>
                            <p className="text-xs text-green-100 mt-1">
                                {availableCrops.length} crops match your real-time soil & weather profile.
                            </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-white/20 flex justify-between items-center text-xs font-bold">
                            <span>Explore ML Predictions</span>
                            <ArrowRight size={16} className="group-hover:translate-x-1 transition" />
                        </div>
                    </div>
                </div>

                {/* Weather & Alerts Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Personalized Farming Advice & Weather */}
                    <div className="md:col-span-2 bg-gradient-to-br from-white to-green-50 dark:from-gray-800 dark:to-gray-800/80 rounded-2xl p-5 shadow-sm border border-green-100 dark:border-gray-700">
                        <div className="flex justify-between items-center mb-4">
                            <div className="flex items-center gap-2">
                                <Lightbulb className="text-amber-500" size={22} />
                                <h3 className="font-bold text-gray-900 dark:text-white">
                                    {t('personalizedAdvice') || 'Personalized Farming Advice'}
                                </h3>
                            </div>
                            <button
                                onClick={() => navigate('/weather')}
                                className="text-xs text-mitron-green dark:text-green-400 font-bold hover:underline"
                            >
                                Full Forecast →
                            </button>
                        </div>

                        {/* Weather mini metrics */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                            <div className="bg-orange-50 dark:bg-white/5 p-2.5 rounded-xl text-center border border-orange-100 dark:border-white/5">
                                <span className="text-xs text-gray-500 dark:text-gray-400 block">{t('temperature') || 'Temperature'}</span>
                                <p className="font-extrabold text-lg text-orange-600 dark:text-orange-300">
                                    {weatherData.temperature}°C
                                </p>
                                <span className="text-[10px] text-gray-400 block">Feels like {weatherData.feelsLike}°C</span>
                            </div>
                            <div className="bg-blue-50 dark:bg-white/5 p-2.5 rounded-xl text-center border border-blue-100 dark:border-white/5">
                                <span className="text-xs text-gray-500 dark:text-gray-400 block">{t('humidity') || 'Humidity'}</span>
                                <p className="font-extrabold text-lg text-blue-600 dark:text-blue-300">
                                    {liveSensorData.HUM ? liveSensorData.HUM : weatherData.humidity}%
                                </p>
                                <span className="text-[10px] text-gray-400 block">Live Sensor</span>
                            </div>
                            <div className="bg-cyan-50 dark:bg-white/5 p-2.5 rounded-xl text-center border border-cyan-100 dark:border-white/5">
                                <span className="text-xs text-gray-500 dark:text-gray-400 block">Rain Probability</span>
                                <p className="font-extrabold text-lg text-cyan-600 dark:text-cyan-300">
                                    {weatherData.rainProbability}%
                                </p>
                                <span className="text-[10px] text-gray-400 block">Rainfall: {weatherData.rainfall} mm</span>
                            </div>
                            <div className="bg-green-50 dark:bg-white/5 p-2.5 rounded-xl text-center border border-green-100 dark:border-white/5">
                                <span className="text-xs text-gray-500 dark:text-gray-400 block">Moisture Status</span>
                                <p className="font-extrabold text-lg text-green-600 dark:text-green-300">
                                    Optimal
                                </p>
                                <span className="text-[10px] text-gray-400 block">45% Target</span>
                            </div>
                        </div>

                        {/* AI Recommendation Quote */}
                        <div className="bg-white dark:bg-gray-700/50 p-3.5 rounded-xl border border-green-200 dark:border-green-800 flex items-start gap-3">
                            <span className="text-2xl">🌱</span>
                            <div>
                                <p className="text-xs font-bold text-mitron-green dark:text-green-400 uppercase">AI Recommendation</p>
                                <p className="text-xs text-gray-700 dark:text-gray-200 leading-relaxed mt-0.5">
                                    "Your soil moisture (450 raw / ~56%) is currently adequate. With a 20% rain probability tomorrow, keep pump on AUTO standby. Begin preparing split urea top-dressing for vegetative canopy expansion."
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Today's Farming Tasks & Quick Actions */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <Calendar size={18} className="text-mitron-green" />
                                    Today's Tasks
                                </h3>
                                <button
                                    onClick={() => navigate('/crop-calendar')}
                                    className="text-xs text-mitron-green font-bold hover:underline"
                                >
                                    Calendar →
                                </button>
                            </div>

                            <div className="space-y-2.5">
                                {todayTasks.map((task) => (
                                    <div
                                        key={task.id}
                                        className="p-2.5 bg-gray-50 dark:bg-gray-700/40 rounded-xl border border-gray-100 dark:border-gray-700 flex items-start justify-between gap-2"
                                    >
                                        <div className="flex items-start gap-2">
                                            <CheckCircle2 size={16} className={task.status === 'completed' ? 'text-green-500 mt-0.5' : 'text-gray-300 dark:text-gray-500 mt-0.5'} />
                                            <div>
                                                <h4 className={`text-xs font-bold ${task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-800 dark:text-gray-200'}`}>
                                                    {task.title}
                                                </h4>
                                                <p className="text-[11px] text-gray-500 dark:text-gray-400">{task.desc}</p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-semibold text-gray-400 whitespace-nowrap">{task.time}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Quick 4-box Navigation for Essential Agricultural Features */}
                        <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
                            <button
                                onClick={() => navigate('/disease-detection')}
                                className="p-2 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-red-100 transition"
                            >
                                <ShieldAlert size={15} /> Leaf Doctor
                            </button>
                            <button
                                onClick={() => navigate('/fertilizer-recommendation')}
                                className="p-2 bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-green-100 transition"
                            >
                                <TestTube size={15} /> Fertilizer Guide
                            </button>
                            <button
                                onClick={() => navigate('/market')}
                                className="p-2 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-purple-100 transition"
                            >
                                <Zap size={15} /> Mandi Prices
                            </button>
                            <button
                                onClick={() => navigate('/farm-economics')}
                                className="p-2 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-blue-100 transition"
                            >
                                <Activity size={15} /> Farm ROI
                            </button>
                        </div>
                    </div>
                </div>

                {/* Floating AI Chatbot Assistant */}
                <Chatbot />
            </div>
        </div>
    );
};

export default Dashboard;
