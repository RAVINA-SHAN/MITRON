import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Navigation from '../components/Navigation';
import {
    Cpu, ArrowLeft, RefreshCw, Activity, Droplets, Zap,
    Radio, AlertTriangle, CheckCircle2, ShieldAlert
} from 'lucide-react';

const IoTSensorsPage = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [sensorData, setSensorData] = useState({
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
        status: "Checking COM9...",
        is_connected: false,
        seconds_ago: 0,
        port: "COM9"
    });

    const [isRefreshing, setIsRefreshing] = useState(false);

    const fetchSensors = async () => {
        setIsRefreshing(true);
        try {
            const res = await fetch('/api/sensors/live');
            if (res.ok) {
                const data = await res.json();
                setSensorData(data);
            }
        } catch (e) {
            console.error("Sensor fetch error", e);
        } finally {
            setIsRefreshing(false);
        }
    };

    useEffect(() => {
        fetchSensors();
        const interval = setInterval(fetchSensors, 3000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="IoT Hardware & COM9 Telemetry" />

            <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="text-xs font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1 hover:text-mitron-green mb-1"
                        >
                            <ArrowLeft size={14} /> Back to Dashboard
                        </button>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <Cpu className="text-mitron-green" />
                            Real-time IoT Sensor Hardware Telemetry
                        </h1>
                    </div>

                    <button
                        onClick={fetchSensors}
                        className="px-3.5 py-1.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold flex items-center gap-1.5"
                    >
                        <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} /> Ping Hardware Node
                    </button>
                </div>

                {/* Node Status Hero Card (Requirement 4) */}
                <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <Radio size={20} className={sensorData.is_connected ? 'text-green-500 animate-pulse' : 'text-amber-500'} />
                            <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">
                                {sensorData.is_connected ? 'Sensor Node: CONNECTED' : 'Sensor Node: OFFLINE (SIMULATED FALLBACK)'}
                            </h2>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            Serial Communication Channel: <strong>{sensorData.port} @ 9600 Baud</strong> • Hardware: ESP32 Aries V2
                        </p>
                    </div>

                    <div className="text-right text-xs text-gray-500">
                        <span className="block font-bold">Last Updated:</span>
                        <span className="font-extrabold text-mitron-green dark:text-green-400 text-sm">
                            {sensorData.seconds_ago ? `${sensorData.seconds_ago} seconds ago` : 'Real-time Live Stream'}
                        </span>
                    </div>
                </div>

                {/* Sensor Grid with 9 Telemetry Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {/* Soil Moisture */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <span className="text-xs text-gray-400 font-bold block mb-1">Soil Moisture</span>
                        <span className="text-3xl font-black text-green-600 dark:text-green-400 block my-1">
                            {sensorData.SOIL !== undefined ? sensorData.SOIL : '--'}
                        </span>
                        <span className="text-[11px] text-gray-400">Capacitive probe unit</span>
                    </div>

                    {/* pH */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <span className="text-xs text-gray-400 font-bold block mb-1">Soil pH Level</span>
                        <span className="text-3xl font-black text-blue-600 dark:text-blue-400 block my-1">
                            {sensorData.PH !== undefined ? sensorData.PH : '--'}
                        </span>
                        <span className="text-[11px] text-gray-400">Electrochemical probe</span>
                    </div>

                    {/* Nitrogen */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <span className="text-xs text-gray-400 font-bold block mb-1">Nitrogen (N)</span>
                        <span className="text-3xl font-black text-purple-600 dark:text-purple-400 block my-1">
                            {sensorData.N !== undefined ? sensorData.N : '--'}
                        </span>
                        <span className="text-[11px] text-gray-400">mg/kg soil content</span>
                    </div>

                    {/* Phosphorus */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <span className="text-xs text-gray-400 font-bold block mb-1">Phosphorus (P)</span>
                        <span className="text-3xl font-black text-indigo-600 dark:text-indigo-400 block my-1">
                            {sensorData.P !== undefined ? sensorData.P : '--'}
                        </span>
                        <span className="text-[11px] text-gray-400">mg/kg soil content</span>
                    </div>

                    {/* Potassium */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <span className="text-xs text-gray-400 font-bold block mb-1">Potassium (K)</span>
                        <span className="text-3xl font-black text-orange-600 dark:text-orange-400 block my-1">
                            {sensorData.K !== undefined ? sensorData.K : '--'}
                        </span>
                        <span className="text-[11px] text-gray-400">mg/kg soil content</span>
                    </div>

                    {/* Temperature */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <span className="text-xs text-gray-400 font-bold block mb-1">Ambient Temperature</span>
                        <span className="text-3xl font-black text-amber-600 dark:text-amber-400 block my-1">
                            {sensorData.TEMP !== undefined ? `${sensorData.TEMP}°C` : '--'}
                        </span>
                        <span className="text-[11px] text-gray-400">DHT22 Ambient Sensor</span>
                    </div>

                    {/* Humidity */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <span className="text-xs text-gray-400 font-bold block mb-1">Air Humidity</span>
                        <span className="text-3xl font-black text-blue-500 block my-1">
                            {sensorData.HUM !== undefined ? `${sensorData.HUM}%` : '--'}
                        </span>
                        <span className="text-[11px] text-gray-400">Relative Humidity</span>
                    </div>

                    {/* Water Level */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <span className="text-xs text-gray-400 font-bold block mb-1">Water Storage Level</span>
                        <span className="text-3xl font-black text-cyan-600 dark:text-cyan-400 block my-1">
                            {sensorData.WATER !== undefined ? `${sensorData.WATER}%` : '--'}
                        </span>
                        <span className="text-[11px] text-gray-400">Ultrasonic Tank Probe</span>
                    </div>

                    {/* Voltage & Pump State */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <span className="text-xs text-gray-400 font-bold block mb-1">Bus Voltage</span>
                        <span className="text-3xl font-black text-gray-800 dark:text-gray-200 block my-1">
                            {sensorData.VOLTAGE || 3.3}V
                        </span>
                        <span className="text-[11px] text-gray-400">Solar / Battery Supply</span>
                    </div>

                    {/* Pump State */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <span className="text-xs text-gray-400 font-bold block mb-1">Relay Pump Status</span>
                        <span className={`text-3xl font-black block my-1 ${
                            sensorData.PUMP === 'ON' ? 'text-green-600 animate-pulse' : 'text-gray-600 dark:text-gray-300'
                        }`}>
                            {sensorData.PUMP || 'OFF'}
                        </span>
                        <span className="text-[11px] text-gray-400">Relay Switch 1</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default IoTSensorsPage;
