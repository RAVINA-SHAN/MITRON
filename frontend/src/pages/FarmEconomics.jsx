import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Navigation from '../components/Navigation';
import {
    DollarSign, ArrowLeft, Calculator, TrendingUp, PieChart,
    Layers, RefreshCw, CheckCircle2, Award
} from 'lucide-react';

const FarmEconomics = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [formData, setFormData] = useState({
        cropName: 'Paddy (CO 51)',
        varietyName: 'CO 51',
        landArea: 3.5,
        areaUnit: 'acres',
        seedCost: 4500,
        fertilizerCost: 12500,
        laborCost: 22000,
        irrigationCost: 6500,
        pestCost: 5500,
        machineryCost: 10500,
        otherExpenses: 3000,
        expectedYield: 72, // quintals
        yieldUnit: 'quintals',
        marketPricePerUnit: 2250
    });

    const [results, setResults] = useState({
        totalCost: 64500,
        expectedRevenue: 162000,
        expectedProfit: 97500,
        costPerAcre: 18428.57,
        roiPercentage: 151.2,
        breakEvenPrice: 895.83,
        costBreakdown: {
            "Seeds": 4500,
            "Fertilizers": 12500,
            "Labor": 22000,
            "Irrigation": 6500,
            "Pest Management": 5500,
            "Machinery": 10500,
            "Other": 3000
        }
    });

    const [isCalculating, setIsCalculating] = useState(false);

    const handleCalculate = async () => {
        setIsCalculating(true);
        try {
            const res = await fetch('/api/economics/calculate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                const data = await res.json();
                setResults(data);
            }
        } catch (e) {
            console.error("Economics calculate error", e);
        } finally {
            setIsCalculating(false);
        }
    };

    useEffect(() => {
        handleCalculate();
    }, []);

    const handleChange = (field, val) => {
        setFormData(prev => ({ ...prev, [field]: val }));
    };

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="Farm Financial Analytics" />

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
                            <DollarSign className="text-mitron-green" />
                            Farm Economics, ROI & Profit Calculator
                        </h1>
                    </div>

                    <button
                        onClick={() => navigate('/reports')}
                        className="px-3.5 py-1.5 bg-green-100 text-mitron-dark dark:bg-green-950 dark:text-green-300 font-bold text-xs rounded-xl hover:bg-green-200 transition"
                    >
                        Export Financial Report →
                    </button>
                </div>

                {/* Key Metrics Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {/* Expected Profit */}
                    <div className="bg-gradient-to-br from-green-700 to-mitron-dark text-white p-5 rounded-3xl shadow-md">
                        <span className="text-xs uppercase font-bold text-green-200 block mb-1">Expected Net Profit</span>
                        <span className="text-3xl font-black block my-1">₹{results.expectedProfit.toLocaleString()}</span>
                        <span className="text-[11px] text-green-200">Total Return: {results.roiPercentage}% ROI</span>
                    </div>

                    {/* Total Cost */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <span className="text-xs uppercase font-bold text-gray-400 block mb-1">Total Cultivation Cost</span>
                        <span className="text-3xl font-black text-gray-800 dark:text-gray-200 block my-1">
                            ₹{results.totalCost.toLocaleString()}
                        </span>
                        <span className="text-[11px] text-gray-400">₹{results.costPerAcre.toLocaleString()} / acre</span>
                    </div>

                    {/* Expected Revenue */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <span className="text-xs uppercase font-bold text-gray-400 block mb-1">Expected Revenue</span>
                        <span className="text-3xl font-black text-blue-600 dark:text-blue-400 block my-1">
                            ₹{results.expectedRevenue.toLocaleString()}
                        </span>
                        <span className="text-[11px] text-gray-400">{formData.expectedYield} quintals yield</span>
                    </div>

                    {/* Break-even Price */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <span className="text-xs uppercase font-bold text-gray-400 block mb-1">Break-Even Price</span>
                        <span className="text-3xl font-black text-purple-600 dark:text-purple-400 block my-1">
                            ₹{results.breakEvenPrice}
                        </span>
                        <span className="text-[11px] text-gray-400">per quintal to avoid loss</span>
                    </div>
                </div>

                {/* Form & Cost Breakdown Row */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Expense Inputs Form */}
                    <div className="lg:col-span-7 bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                        <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-gray-700">
                            <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                                <Calculator size={18} className="text-mitron-green" />
                                Cultivation Expenses Input
                            </h3>
                            <span className="text-xs text-gray-400">{formData.landArea} {formData.areaUnit}</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div>
                                <label className="block text-gray-500 font-bold mb-1">Seed & Nursery Cost (₹)</label>
                                <input
                                    type="number"
                                    value={formData.seedCost}
                                    onChange={(e) => handleChange('seedCost', parseFloat(e.target.value) || 0)}
                                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600 font-bold outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-gray-500 font-bold mb-1">Fertilizer & Manure Cost (₹)</label>
                                <input
                                    type="number"
                                    value={formData.fertilizerCost}
                                    onChange={(e) => handleChange('fertilizerCost', parseFloat(e.target.value) || 0)}
                                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600 font-bold outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-gray-500 font-bold mb-1">Labor Cost (Weeding & Reaping) (₹)</label>
                                <input
                                    type="number"
                                    value={formData.laborCost}
                                    onChange={(e) => handleChange('laborCost', parseFloat(e.target.value) || 0)}
                                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600 font-bold outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-gray-500 font-bold mb-1">Irrigation & Power / Fuel (₹)</label>
                                <input
                                    type="number"
                                    value={formData.irrigationCost}
                                    onChange={(e) => handleChange('irrigationCost', parseFloat(e.target.value) || 0)}
                                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600 font-bold outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-gray-500 font-bold mb-1">Plant Protection / Pesticides (₹)</label>
                                <input
                                    type="number"
                                    value={formData.pestCost}
                                    onChange={(e) => handleChange('pestCost', parseFloat(e.target.value) || 0)}
                                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600 font-bold outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-gray-500 font-bold mb-1">Machinery & Tractor Hire (₹)</label>
                                <input
                                    type="number"
                                    value={formData.machineryCost}
                                    onChange={(e) => handleChange('machineryCost', parseFloat(e.target.value) || 0)}
                                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600 font-bold outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-gray-500 font-bold mb-1">Expected Total Yield (Quintals)</label>
                                <input
                                    type="number"
                                    value={formData.expectedYield}
                                    onChange={(e) => handleChange('expectedYield', parseFloat(e.target.value) || 0)}
                                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600 font-bold outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-gray-500 font-bold mb-1">Mandi Price per Quintal (₹)</label>
                                <input
                                    type="number"
                                    value={formData.marketPricePerUnit}
                                    onChange={(e) => handleChange('marketPricePerUnit', parseFloat(e.target.value) || 0)}
                                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600 font-bold outline-none"
                                />
                            </div>
                        </div>

                        <button
                            onClick={handleCalculate}
                            disabled={isCalculating}
                            className="w-full py-3 bg-mitron-green hover:bg-mitron-dark text-white font-bold rounded-xl text-xs shadow-sm transition flex items-center justify-center gap-2"
                        >
                            {isCalculating ? <RefreshCw size={14} className="animate-spin" /> : <Calculator size={14} />}
                            Recalculate Profitability
                        </button>
                    </div>

                    {/* Cost Breakdown Visual */}
                    <div className="lg:col-span-5 bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4 flex flex-col justify-between">
                        <div>
                            <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2 mb-3">
                                <PieChart size={18} className="text-blue-500" />
                                Expense Distribution
                            </h3>

                            <div className="space-y-3">
                                {Object.entries(results.costBreakdown).map(([key, val]) => {
                                    const pct = results.totalCost > 0 ? ((val / results.totalCost) * 100).toFixed(1) : 0;
                                    return (
                                        <div key={key} className="space-y-1">
                                            <div className="flex justify-between text-xs font-semibold">
                                                <span className="text-gray-600 dark:text-gray-300">{key}</span>
                                                <span className="text-gray-800 dark:text-white">₹{val.toLocaleString()} ({pct}%)</span>
                                            </div>
                                            <div className="w-full bg-gray-100 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
                                                <div
                                                    className="bg-mitron-green h-full rounded-full transition-all"
                                                    style={{ width: `${pct}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="p-3 bg-green-50 dark:bg-green-950/30 rounded-2xl text-xs text-green-800 dark:text-green-300 border border-green-200 dark:border-green-800/60 mt-4">
                            ✅ <strong>Viability Verdict:</strong> At ₹{formData.marketPricePerUnit}/quintal, you exceed your break-even threshold (₹{results.breakEvenPrice}/q) by ₹{(formData.marketPricePerUnit - results.breakEvenPrice).toFixed(1)}/q.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FarmEconomics;
