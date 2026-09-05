import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Navigation from '../components/Navigation';
import {
    Activity, ArrowLeft, RefreshCw, Calendar, Sprout,
    CheckCircle2, DollarSign, Droplets, TestTube, ShieldAlert
} from 'lucide-react';

const FarmHistoryPage = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [historyData, setHistoryData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchHistory = async () => {
        setIsLoading(true);
        const stored = sessionStorage.getItem('userProfile');
        let mobile = 'guest_farmer';
        if (stored) {
            try { mobile = JSON.parse(stored).mobile || 'guest_farmer'; } catch (e) {}
        }

        try {
            const res = await fetch(`/api/farm-history/${mobile}`);
            if (res.ok) {
                const data = await res.json();
                setHistoryData(data);
            }
        } catch (e) {
            console.error("History fetch error", e);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="Farm History & Comparison" />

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
                            Farm History: Season-over-Season Comparison
                        </h1>
                    </div>

                    <button
                        onClick={fetchHistory}
                        className="px-3.5 py-1.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold flex items-center gap-1.5"
                    >
                        <RefreshCw size={14} /> Refresh History
                    </button>
                </div>

                {historyData && (
                    <div className="space-y-6 animate-fade-in">
                        {/* Comparison Highlights Bar (Requirement 25) */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {historyData.comparisonMetrics.map((m, i) => (
                                <div key={i} className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                                    <span className="text-xs text-gray-400 font-bold block">{m.metric}</span>
                                    <div className="flex items-baseline gap-2 my-1">
                                        <span className="text-xl font-extrabold text-gray-800 dark:text-white">{m.current}</span>
                                        <span className="text-xs text-gray-400">vs {m.previous}</span>
                                    </div>
                                    <span className="text-[10px] text-green-600 dark:text-green-400 font-bold">{m.change}</span>
                                </div>
                            ))}
                        </div>

                        {/* Season Comparison Cards (Current vs Previous) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Current Season */}
                            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border-2 border-mitron-green space-y-4">
                                <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-gray-700">
                                    <div>
                                        <span className="text-xs font-bold uppercase tracking-wider text-mitron-green">
                                            {historyData.currentSeason.status}
                                        </span>
                                        <h3 className="text-xl font-black text-gray-900 dark:text-white">
                                            {historyData.currentSeason.season}
                                        </h3>
                                    </div>
                                    <span className="text-xs bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300 px-3 py-1 rounded-full font-bold">
                                        Score: {historyData.currentSeason.soilHealthScore}/100
                                    </span>
                                </div>

                                <div className="space-y-2.5 text-xs text-gray-700 dark:text-gray-300">
                                    <p><strong>Planted Crop:</strong> {historyData.currentSeason.crop}</p>
                                    <p><strong>Cultivated Area:</strong> {historyData.currentSeason.landArea}</p>
                                    <p><strong>Irrigation Cycles:</strong> {historyData.currentSeason.irrigationCycles} ({historyData.currentSeason.waterUsed})</p>
                                    <p><strong>Fertilizers Applied:</strong> {historyData.currentSeason.fertilizersApplied}</p>
                                    <p><strong>Diseases Managed:</strong> {historyData.currentSeason.diseasesTreated}</p>
                                    <p><strong>Expected Harvest:</strong> {historyData.currentSeason.expectedYield}</p>
                                    <div className="pt-2 border-t border-gray-100 dark:border-gray-700 flex justify-between font-bold text-sm">
                                        <span>Net Financial Profit:</span>
                                        <span className="text-green-600">{historyData.currentSeason.netProfit}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Previous Season */}
                            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 space-y-4 opacity-90">
                                <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-gray-700">
                                    <div>
                                        <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                                            {historyData.previousSeason.status}
                                        </span>
                                        <h3 className="text-xl font-black text-gray-800 dark:text-white">
                                            {historyData.previousSeason.season}
                                        </h3>
                                    </div>
                                    <span className="text-xs bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 px-3 py-1 rounded-full font-bold">
                                        Score: {historyData.previousSeason.soilHealthScore}/100
                                    </span>
                                </div>

                                <div className="space-y-2.5 text-xs text-gray-700 dark:text-gray-300">
                                    <p><strong>Planted Crop:</strong> {historyData.previousSeason.crop}</p>
                                    <p><strong>Cultivated Area:</strong> {historyData.previousSeason.landArea}</p>
                                    <p><strong>Irrigation Cycles:</strong> {historyData.previousSeason.irrigationCycles} ({historyData.previousSeason.waterUsed})</p>
                                    <p><strong>Fertilizers Applied:</strong> {historyData.previousSeason.fertilizersApplied}</p>
                                    <p><strong>Diseases Managed:</strong> {historyData.previousSeason.diseasesTreated}</p>
                                    <p><strong>Actual Harvest:</strong> {historyData.previousSeason.actualYield}</p>
                                    <div className="pt-2 border-t border-gray-100 dark:border-gray-700 flex justify-between font-bold text-sm">
                                        <span>Actual Net Profit:</span>
                                        <span className="text-gray-900 dark:text-white">{historyData.previousSeason.netProfit}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FarmHistoryPage;
