import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Navigation from '../components/Navigation';
import {
    BarChart2, ArrowLeft, RefreshCw, TrendingUp, Droplets,
    Activity, Sprout, DollarSign, Calendar
} from 'lucide-react';

const AnalyticsPage = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [analytics, setAnalytics] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchAnalytics = async () => {
        setIsLoading(true);
        const stored = sessionStorage.getItem('userProfile');
        let mobile = 'guest_farmer';
        if (stored) {
            try { mobile = JSON.parse(stored).mobile || 'guest_farmer'; } catch (e) {}
        }

        try {
            const res = await fetch(`/api/analytics/${mobile}`);
            if (res.ok) {
                const data = await res.json();
                setAnalytics(data);
            }
        } catch (e) {
            console.error("Analytics fetch error", e);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, []);

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="Farm Analytics & Metrics" />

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
                            <BarChart2 className="text-mitron-green" />
                            Farm Telemetry, Water & Growth Analytics
                        </h1>
                    </div>

                    <button
                        onClick={fetchAnalytics}
                        className="px-3.5 py-1.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold flex items-center gap-1.5"
                    >
                        <RefreshCw size={14} /> Refresh Charts
                    </button>
                </div>

                {analytics && (
                    <div className="space-y-6 animate-fade-in">
                        {/* Row 1: Soil Moisture & Water Consumption Trends */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Soil Moisture Chart */}
                            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                                <div className="flex justify-between items-center">
                                    <h3 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
                                        <Droplets size={16} className="text-blue-500" />
                                        7-Day Soil Moisture Curve
                                    </h3>
                                    <span className="text-xs text-green-600 font-bold">Target: 45%</span>
                                </div>

                                <div className="h-44 flex items-end justify-between gap-3 pt-6 pb-2 border-b border-gray-100 dark:border-gray-700">
                                    {analytics.soilMoistureTrend.map((pt, i) => (
                                        <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                                            <span className="text-[10px] font-bold text-gray-500">{pt.moisture}%</span>
                                            <div
                                                className="w-full max-w-[32px] bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-lg transition-all"
                                                style={{ height: `${pt.moisture * 1.6}%` }}
                                            />
                                            <span className="text-[11px] text-gray-400">{pt.day}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Water Consumption Chart */}
                            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                                <div className="flex justify-between items-center">
                                    <h3 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
                                        <Droplets size={16} className="text-cyan-500" />
                                        Daily Irrigation Water Volume (Liters)
                                    </h3>
                                    <span className="text-xs text-cyan-600 font-bold">Total: 1,880 L</span>
                                </div>

                                <div className="h-44 flex items-end justify-between gap-3 pt-6 pb-2 border-b border-gray-100 dark:border-gray-700">
                                    {analytics.waterUsage.map((pt, i) => (
                                        <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                                            <span className="text-[10px] font-bold text-gray-500">{pt.liters}L</span>
                                            <div
                                                className="w-full max-w-[32px] bg-gradient-to-t from-cyan-600 to-cyan-400 rounded-t-lg transition-all"
                                                style={{ height: `${(pt.liters / 450) * 100}%` }}
                                            />
                                            <span className="text-[11px] text-gray-400">{pt.day}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Row 2: Crop Growth Vigor Curve & Financial Overview */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Growth Curve */}
                            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                                <h3 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
                                    <Sprout size={16} className="text-mitron-green" />
                                    Crop Canopy Height & Growth Vigor
                                </h3>

                                <div className="space-y-3 pt-2">
                                    {analytics.cropGrowthCurve.map((stage, idx) => (
                                        <div key={idx} className="space-y-1">
                                            <div className="flex justify-between text-xs font-semibold">
                                                <span className="text-gray-700 dark:text-gray-200">{stage.stage} (Day {stage.days})</span>
                                                <span className="text-mitron-green font-bold">{stage.heightCm} cm • Vigor {stage.vigor}%</span>
                                            </div>
                                            <div className="w-full bg-gray-100 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
                                                <div
                                                    className="bg-mitron-green h-full rounded-full transition-all"
                                                    style={{ width: `${(stage.heightCm / 100) * 100}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Financial Performance */}
                            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4 flex flex-col justify-between">
                                <div>
                                    <h3 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
                                        <DollarSign size={16} className="text-green-600" />
                                        Season Financial Analytics
                                    </h3>
                                    <p className="text-xs text-gray-400 mt-1">Expenses vs Projected Harvest Value</p>

                                    <div className="grid grid-cols-2 gap-3 mt-4">
                                        <div className="p-4 bg-gray-50 dark:bg-gray-700/40 rounded-2xl">
                                            <span className="text-xs text-gray-400 block font-bold">Total Expenses</span>
                                            <span className="text-2xl font-black text-gray-800 dark:text-white mt-1 block">
                                                ₹{analytics.financialSummary.totalExpenses.toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="p-4 bg-green-50 dark:bg-green-950/40 rounded-2xl">
                                            <span className="text-xs text-green-700 dark:text-green-400 block font-bold">Projected Net Profit</span>
                                            <span className="text-2xl font-black text-green-700 dark:text-green-300 mt-1 block">
                                                ₹{analytics.financialSummary.netProfit.toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => navigate('/farm-economics')}
                                    className="w-full py-2.5 bg-mitron-green text-white font-bold rounded-xl text-xs hover:bg-mitron-dark transition text-center"
                                >
                                    Open Farm Economics Calculator →
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AnalyticsPage;
