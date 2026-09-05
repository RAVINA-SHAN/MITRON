import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Navigation from '../components/Navigation';
import {
    TestTube, ArrowLeft, RefreshCw, Calculator, Sparkles,
    ShieldCheck, DollarSign, Calendar, Info, Layers
} from 'lucide-react';

const FertilizerRecommendation = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [crop, setCrop] = useState('rice');
    const [variety, setVariety] = useState('CO 51');
    const [stage, setStage] = useState('Vegetative Growth');
    const [landArea, setLandArea] = useState(3.5);
    const [areaUnit, setAreaUnit] = useState('acres');

    const [isLoading, setIsLoading] = useState(false);
    const [recommendationsData, setRecommendationsData] = useState(null);

    const cropsList = [
        { id: 'rice', name: 'Paddy / Rice' },
        { id: 'wheat', name: 'Wheat' },
        { id: 'cotton', name: 'Cotton' },
        { id: 'maize', name: 'Maize' },
        { id: 'tomato', name: 'Tomato' },
        { id: 'mango', name: 'Mango' },
        { id: 'muskmelon', name: 'Muskmelon' }
    ];

    const stagesList = [
        'Land Preparation / Basal',
        'Vegetative Growth',
        'Panicle Initiation / Flowering',
        'Fruit / Grain Filling',
        'Maturation Stage'
    ];

    const fetchRecommendation = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/fertilizers/recommend', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    crop,
                    variety,
                    growthStage: stage,
                    landArea: parseFloat(landArea) || 1.0,
                    landAreaUnit: areaUnit
                })
            });
            if (res.ok) {
                const data = await res.json();
                setRecommendationsData(data);
            }
        } catch (e) {
            console.error("Fertilizer fetch error", e);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        // Load user profile defaults if present
        const stored = sessionStorage.getItem('userProfile');
        if (stored) {
            try {
                const p = JSON.parse(stored);
                if (p.landArea) setLandArea(parseFloat(p.landArea));
                if (p.landUnit) setAreaUnit(p.landUnit);
            } catch (e) {}
        }
        fetchRecommendation();
    }, [crop, stage]);

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="Fertilizer Advisory" />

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
                            <TestTube className="text-mitron-green" />
                            Dynamic Soil-Tested Fertilizer Recommendations
                        </h1>
                    </div>

                    <button
                        onClick={() => navigate('/soil-health')}
                        className="px-3.5 py-1.5 bg-green-100 text-mitron-dark dark:bg-green-950 dark:text-green-300 font-bold text-xs rounded-xl hover:bg-green-200 transition"
                    >
                        View Soil Health Card →
                    </button>
                </div>

                {/* Input Controls Bar */}
                <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Crop */}
                    <div>
                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                            Target Crop
                        </label>
                        <select
                            value={crop}
                            onChange={(e) => setCrop(e.target.value)}
                            className="w-full p-2.5 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white rounded-xl border border-gray-200 dark:border-gray-600 text-xs font-bold outline-none"
                        >
                            {cropsList.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>

                    {/* Growth Stage */}
                    <div>
                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                            Growth Stage
                        </label>
                        <select
                            value={stage}
                            onChange={(e) => setStage(e.target.value)}
                            className="w-full p-2.5 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white rounded-xl border border-gray-200 dark:border-gray-600 text-xs font-bold outline-none"
                        >
                            {stagesList.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    {/* Land Area */}
                    <div>
                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                            Land Area ({areaUnit})
                        </label>
                        <input
                            type="number"
                            step="0.5"
                            value={landArea}
                            onChange={(e) => setLandArea(e.target.value)}
                            className="w-full p-2.5 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white rounded-xl border border-gray-200 dark:border-gray-600 text-xs font-bold outline-none"
                        />
                    </div>

                    {/* Action Button */}
                    <div className="flex items-end">
                        <button
                            onClick={fetchRecommendation}
                            disabled={isLoading}
                            className="w-full py-2.5 bg-mitron-green hover:bg-mitron-dark text-white rounded-xl font-bold text-xs shadow-sm flex items-center justify-center gap-2"
                        >
                            {isLoading ? <RefreshCw size={14} className="animate-spin" /> : <Calculator size={14} />}
                            Re-calculate Doses
                        </button>
                    </div>
                </div>

                {recommendationsData && (
                    <div className="space-y-6 animate-fade-in">
                        {/* Live Sensor Soil Context Banner */}
                        <div className="bg-gradient-to-r from-green-800 to-mitron-dark text-white p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                                <Sparkles size={20} className="text-green-300" />
                                <div>
                                    <h3 className="font-bold text-sm">Real-time Soil Telemetry Grounding</h3>
                                    <p className="text-xs text-green-100">
                                        Calculated from live sensor readings: N={recommendationsData.soilTestValues.N} mg/kg • P={recommendationsData.soilTestValues.P} mg/kg • K={recommendationsData.soilTestValues.K} mg/kg • pH={recommendationsData.soilTestValues.ph}
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className="text-[10px] uppercase font-bold text-green-200 block">Est. Fertilizer Cost</span>
                                <span className="text-xl font-extrabold text-green-300">₹{recommendationsData.totalEstimatedCost}</span>
                            </div>
                        </div>

                        {/* 1. Verified Agronomic Recommendations (Requirement 12) */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="text-mitron-green" size={20} />
                                <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                                    Verified Agronomic Fertilizer Schedule
                                </h3>
                                <span className="text-xs bg-green-100 text-mitron-dark dark:bg-green-950 dark:text-green-300 px-2 py-0.5 rounded-full font-bold">
                                    TNAU / ICAR Formulas
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {recommendationsData.verifiedRecommendations.map((fert, idx) => (
                                    <div
                                        key={idx}
                                        className="bg-white dark:bg-gray-800 rounded-3xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col justify-between space-y-3"
                                    >
                                        <div>
                                            <div className="flex justify-between items-start mb-2">
                                                <div>
                                                    <h4 className="font-extrabold text-lg text-gray-900 dark:text-white">{fert.fertilizer}</h4>
                                                    <span className="text-xs font-semibold text-gray-400">{fert.category}</span>
                                                </div>
                                                <span className="bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 px-2 py-1 rounded-lg text-xs font-bold">
                                                    NPK: {fert.npk}
                                                </span>
                                            </div>

                                            <div className="bg-gray-50 dark:bg-gray-700/40 p-3 rounded-xl my-2 space-y-1">
                                                <div className="flex justify-between text-xs">
                                                    <span className="text-gray-500 dark:text-gray-400">Total Dose ({landArea} {areaUnit}):</span>
                                                    <span className="font-extrabold text-green-700 dark:text-green-400">{fert.recommendedQuantity}</span>
                                                </div>
                                                <div className="flex justify-between text-xs">
                                                    <span className="text-gray-500 dark:text-gray-400">Application Rate:</span>
                                                    <span className="font-semibold text-gray-700 dark:text-gray-300">{fert.dosePerHa}</span>
                                                </div>
                                                <div className="flex justify-between text-xs">
                                                    <span className="text-gray-500 dark:text-gray-400">Cost:</span>
                                                    <span className="font-bold text-gray-800 dark:text-gray-200">{fert.estimatedCost}</span>
                                                </div>
                                            </div>

                                            <div className="space-y-1 text-xs text-gray-600 dark:text-gray-300">
                                                <p><strong>Timing:</strong> {fert.timing}</p>
                                                <p><strong>Method:</strong> {fert.applicationMethod}</p>
                                            </div>
                                        </div>

                                        <div className="pt-2 border-t border-gray-100 dark:border-gray-700">
                                            <p className="text-[11px] text-gray-500 dark:text-gray-400 italic">
                                                <strong>Reason:</strong> {fert.reason}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* 2. AI Suggestions (Secondary / Trace Nutrients / pH Amendments) */}
                        <div className="space-y-3 pt-2">
                            <div className="flex items-center gap-2">
                                <Sparkles className="text-amber-500" size={20} />
                                <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                                    AI Soil Conditioning & Micronutrient Suggestions
                                </h3>
                                <span className="text-xs bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-2 py-0.5 rounded-full font-bold">
                                    Adaptive AI Logic
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {recommendationsData.aiSuggestions.map((item, idx) => (
                                    <div
                                        key={idx}
                                        className="bg-amber-50/40 dark:bg-amber-950/20 rounded-3xl p-5 border border-amber-200 dark:border-amber-900/60 space-y-2"
                                    >
                                        <div className="flex justify-between items-start">
                                            <h4 className="font-bold text-base text-gray-900 dark:text-white">{item.fertilizer}</h4>
                                            <span className="text-xs font-bold text-amber-700 dark:text-amber-400">{item.estimatedCost}</span>
                                        </div>
                                        <p className="text-xs text-gray-600 dark:text-gray-300">{item.reason}</p>
                                        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 pt-1">
                                            <span><strong>Dose:</strong> {item.recommendedQuantity}</span>
                                            <span><strong>Timing:</strong> {item.timing}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FertilizerRecommendation;
