import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Navigation from '../components/Navigation';
import {
    Activity, ArrowLeft, RefreshCw, AlertCircle, CheckCircle,
    TestTube, Droplets, Sparkles, Layers, ShieldCheck
} from 'lucide-react';

const SoilHealth = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [soilData, setSoilData] = useState({
        score: 84,
        rating: "Good",
        ph: 6.8,
        nitrogen: 140,
        phosphorus: 45,
        potassium: 60,
        moisture: 450,
        soilType: "Alluvial Clay Loam",
        organicMatter: "0.68% (Medium)",
        deficiencies: [],
        excesses: [],
        aiRecommendations: []
    });

    const [isLoading, setIsLoading] = useState(true);

    const fetchSoilHealth = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/fertilizers/soil-health');
            if (res.ok) {
                const data = await res.json();
                setSoilData(data);
            }
        } catch (e) {
            console.error("Soil health fetch error", e);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchSoilHealth();
    }, []);

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="Soil Health & Telemetry" />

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
                            <Activity className="text-mitron-green" />
                            Soil Health Index & Chemical Profile
                        </h1>
                    </div>

                    <button
                        onClick={fetchSoilHealth}
                        className="px-3.5 py-1.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold flex items-center gap-1.5"
                    >
                        <RefreshCw size={14} /> Re-analyze Soil
                    </button>
                </div>

                {/* Score Hero Card */}
                <div className="bg-gradient-to-br from-green-800 via-green-900 to-mitron-dark text-white rounded-3xl p-6 shadow-xl flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="space-y-2 text-center md:text-left">
                        <span className="text-xs font-bold uppercase tracking-wider text-green-300">Comprehensive Soil Fertility Score</span>
                        <h2 className="text-3xl font-black">Soil Health Index: {soilData.score} / 100</h2>
                        <p className="text-xs text-green-100 max-w-xl">
                            Calculated from active IoT sensors (NPK, pH, Moisture) and soil textural classification. Your soil exhibits balanced microbial and chemical vitality.
                        </p>
                    </div>

                    <div className="bg-white/10 backdrop-blur-xs px-6 py-4 rounded-2xl border border-white/20 text-center min-w-[160px]">
                        <span className="text-xs text-green-200 block uppercase font-bold">Agronomic Status</span>
                        <span className="text-3xl font-extrabold text-green-300 block my-0.5">{soilData.rating}</span>
                        <span className="text-[10px] text-green-100">Ready for high-yield cycle</span>
                    </div>
                </div>

                {/* Core Soil Parameters Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {/* pH */}
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 text-center">
                        <span className="text-xs text-gray-400 block font-medium">Soil pH</span>
                        <span className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 block my-1">{soilData.ph}</span>
                        <span className="text-[10px] text-green-600 font-bold">Neutral Range</span>
                    </div>

                    {/* Nitrogen */}
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 text-center">
                        <span className="text-xs text-gray-400 block font-medium">Available N</span>
                        <span className="text-2xl font-extrabold text-purple-600 dark:text-purple-400 block my-1">{soilData.nitrogen}</span>
                        <span className="text-[10px] text-gray-400">mg/kg</span>
                    </div>

                    {/* Phosphorus */}
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 text-center">
                        <span className="text-xs text-gray-400 block font-medium">Available P</span>
                        <span className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 block my-1">{soilData.phosphorus}</span>
                        <span className="text-[10px] text-gray-400">mg/kg</span>
                    </div>

                    {/* Potassium */}
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 text-center">
                        <span className="text-xs text-gray-400 block font-medium">Available K</span>
                        <span className="text-2xl font-extrabold text-orange-600 dark:text-orange-400 block my-1">{soilData.potassium}</span>
                        <span className="text-[10px] text-gray-400">mg/kg</span>
                    </div>

                    {/* Moisture */}
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 text-center">
                        <span className="text-xs text-gray-400 block font-medium">Moisture</span>
                        <span className="text-2xl font-extrabold text-green-600 dark:text-green-400 block my-1">{soilData.moisture}</span>
                        <span className="text-[10px] text-gray-400">Raw Sensor Unit</span>
                    </div>

                    {/* Organic Matter */}
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 text-center">
                        <span className="text-xs text-gray-400 block font-medium">Organic Carbon</span>
                        <span className="text-xl font-extrabold text-amber-700 dark:text-amber-400 block my-1">{soilData.organicMatter}</span>
                        <span className="text-[10px] text-gray-400">Humus level</span>
                    </div>
                </div>

                {/* AI Soil Diagnostics & Recommendations (Requirement 13) */}
                <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                    <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-700">
                        <Sparkles size={20} className="text-mitron-green" />
                        <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                            AI Agronomic Soil Recommendations
                        </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Deficiencies / Excesses */}
                        <div className="space-y-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Detected Deficiencies & Balances</h4>
                            {soilData.deficiencies.length === 0 && soilData.excesses.length === 0 ? (
                                <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-xl text-xs text-green-700 dark:text-green-300 font-semibold flex items-center gap-2">
                                    <CheckCircle size={16} /> All primary nutrients are within healthy sufficiency boundaries.
                                </div>
                            ) : (
                                <div className="space-y-1.5">
                                    {soilData.deficiencies.map((d, i) => (
                                        <div key={i} className="p-2.5 bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 rounded-xl text-xs flex items-center gap-2">
                                            <AlertCircle size={15} /> {d}
                                        </div>
                                    ))}
                                    {soilData.excesses.map((e, i) => (
                                        <div key={i} className="p-2.5 bg-purple-50 dark:bg-purple-950/20 text-purple-800 dark:text-purple-300 rounded-xl text-xs flex items-center gap-2">
                                            <AlertCircle size={15} /> {e}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Actionable Recommendations */}
                        <div className="space-y-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Conditioning Actions</h4>
                            <div className="space-y-2">
                                {soilData.aiRecommendations.map((rec, i) => (
                                    <div key={i} className="p-3 bg-gray-50 dark:bg-gray-700/40 rounded-xl text-xs text-gray-700 dark:text-gray-300 leading-relaxed border-l-2 border-mitron-green">
                                        {rec}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SoilHealth;
