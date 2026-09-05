import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Navigation from '../components/Navigation';
import {
    CloudSun, ArrowLeft, RefreshCw, Thermometer, Droplets, Wind,
    CloudRain, AlertTriangle, Lightbulb, Compass, Sun
} from 'lucide-react';

const WeatherPage = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [weather, setWeather] = useState({
        location: "Madurai, Tamil Nadu",
        temperature: 28.5,
        feelsLike: 31.0,
        humidity: 65,
        windSpeed: 12.4,
        windSpeedUnit: "km/h",
        rainProbability: 20,
        rainfall: 0.0,
        rainfallUnit: "mm",
        alerts: [],
        aiRecommendation: "Stable agricultural weather. Ideal for vegetative growth and normal maintenance operations.",
        forecast: []
    });

    const [isLoading, setIsLoading] = useState(true);

    const fetchWeather = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/weather/details?lat=9.9252&lon=78.1198&location=Madurai, Tamil Nadu');
            if (res.ok) {
                const data = await res.json();
                setWeather(data);
            }
        } catch (e) {
            console.error("Weather fetch error", e);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchWeather();
    }, []);

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="Weather & Agronomic Forecast" />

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
                            <CloudSun className="text-amber-500" />
                            Weather Intelligence & Climate Advisory
                        </h1>
                    </div>

                    <button
                        onClick={fetchWeather}
                        className="px-3.5 py-1.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold flex items-center gap-1.5"
                    >
                        <RefreshCw size={14} /> Update Forecast
                    </button>
                </div>

                {/* Hero Card */}
                <div className="bg-gradient-to-br from-amber-600 via-orange-600 to-amber-700 text-white rounded-3xl p-6 shadow-xl flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 relative overflow-hidden">
                    <div className="space-y-3 z-10">
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-200 block">
                            Field Location: {weather.location}
                        </span>
                        <div className="flex items-baseline gap-4">
                            <span className="text-6xl font-black">{weather.temperature}°C</span>
                            <span className="text-lg text-amber-100">Feels like {weather.feelsLike}°C</span>
                        </div>
                        <p className="text-xs text-amber-100 max-w-xl leading-relaxed">
                            {weather.aiRecommendation}
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 z-10 w-full lg:w-auto">
                        <div className="bg-black/20 backdrop-blur-xs p-3.5 rounded-2xl border border-white/20 text-center min-w-[120px]">
                            <span className="text-[11px] text-amber-200 block font-semibold">Relative Humidity</span>
                            <span className="text-2xl font-extrabold text-white block my-0.5">{weather.humidity}%</span>
                            <span className="text-[10px] text-amber-200">Optimal Canopy</span>
                        </div>
                        <div className="bg-black/20 backdrop-blur-xs p-3.5 rounded-2xl border border-white/20 text-center min-w-[120px]">
                            <span className="text-[11px] text-amber-200 block font-semibold">Rain Probability</span>
                            <span className="text-2xl font-extrabold text-white block my-0.5">{weather.rainProbability}%</span>
                            <span className="text-[10px] text-amber-200">{weather.rainfall} mm expected</span>
                        </div>
                    </div>
                </div>

                {/* Alerts Section (Requirement 14) */}
                {weather.alerts && weather.alerts.length > 0 && (
                    <div className="space-y-2">
                        {weather.alerts.map((alert, idx) => (
                            <div
                                key={idx}
                                className={`p-4 rounded-2xl flex items-start gap-3 border ${
                                    alert.severity === 'warning'
                                        ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 text-amber-900 dark:text-amber-200'
                                        : 'bg-blue-50 dark:bg-blue-950/40 border-blue-300 text-blue-900 dark:text-blue-200'
                                }`}
                            >
                                <AlertTriangle className="shrink-0 mt-0.5" size={18} />
                                <div>
                                    <h4 className="font-bold text-xs uppercase tracking-wider">{alert.type}</h4>
                                    <p className="text-xs mt-0.5">{alert.message}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* 7-Day Agronomic Forecast Grid */}
                <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                        <Calendar size={18} className="text-mitron-green" />
                        7-Day Agricultural Weather Outlook
                    </h3>

                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                        {weather.forecast.map((day, idx) => (
                            <div
                                key={idx}
                                className="bg-gray-50 dark:bg-gray-700/40 p-3.5 rounded-2xl text-center border border-gray-100 dark:border-gray-700 flex flex-col justify-between space-y-2"
                            >
                                <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{day.day}</span>
                                <div className="my-1">
                                    {day.rainProb > 40 ? (
                                        <CloudRain className="mx-auto text-blue-500" size={24} />
                                    ) : (
                                        <Sun className="mx-auto text-amber-500" size={24} />
                                    )}
                                </div>
                                <div>
                                    <span className="text-sm font-extrabold text-gray-900 dark:text-white block">
                                        {day.maxTemp}°C
                                    </span>
                                    <span className="text-[10px] text-gray-400 block">
                                        Min: {day.minTemp}°C
                                    </span>
                                </div>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold inline-block ${
                                    day.rainProb > 40
                                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                                        : 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300'
                                }`}>
                                    {day.rainProb}% Rain
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WeatherPage;
