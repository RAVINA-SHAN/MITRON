import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Navigation from '../components/Navigation';
import {
    TrendingUp, ArrowLeft, RefreshCw, BarChart2, DollarSign,
    MapPin, Calendar, Clock, ChevronRight
} from 'lucide-react';

const MarketPrices = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [selectedCrop, setSelectedCrop] = useState('rice');
    const [marketDetails, setMarketDetails] = useState(null);
    const [allPrices, setAllPrices] = useState([]);
    const [chartMode, setChartMode] = useState('7d'); // '7d' or '30d'
    const [isLoading, setIsLoading] = useState(true);

    const cropsList = [
        { id: 'rice', name: 'Paddy / Rice' },
        { id: 'wheat', name: 'Wheat' },
        { id: 'tomato', name: 'Tomato' },
        { id: 'cotton', name: 'Cotton' },
        { id: 'maize', name: 'Maize' },
        { id: 'muskmelon', name: 'Muskmelon' },
        { id: 'mango', name: 'Mango' }
    ];

    const fetchMarketData = async () => {
        setIsLoading(true);
        try {
            const [detailRes, priceRes] = await Promise.all([
                fetch(`/api/market/details?crop=${selectedCrop}&state=Tamil Nadu&district=Madurai`),
                fetch('/api/market/prices?state=Tamil Nadu&district=Madurai')
            ]);

            if (detailRes.ok) {
                const dData = await detailRes.json();
                setMarketDetails(dData);
            }
            if (priceRes.ok) {
                const pData = await priceRes.json();
                setAllPrices(pData);
            }
        } catch (e) {
            console.error("Market data fetch error", e);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchMarketData();
    }, [selectedCrop]);

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="Agricultural Mandi Prices" />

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
                            <TrendingUp className="text-mitron-green" />
                            Live Mandi Prices & Price Trend Analytics
                        </h1>
                    </div>

                    <button
                        onClick={fetchMarketData}
                        className="px-3.5 py-1.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold flex items-center gap-1.5"
                    >
                        <RefreshCw size={14} /> Refresh Rates
                    </button>
                </div>

                {/* Crop Selector Bar */}
                <div className="flex gap-2 overflow-x-auto pb-1">
                    {cropsList.map((c) => (
                        <button
                            key={c.id}
                            onClick={() => setSelectedCrop(c.id)}
                            className={`px-4 py-2 rounded-2xl text-xs font-bold transition whitespace-nowrap ${
                                selectedCrop === c.id
                                    ? 'bg-mitron-green text-white shadow-sm'
                                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            {c.name}
                        </button>
                    ))}
                </div>

                {marketDetails && (
                    <div className="space-y-6 animate-fade-in">
                        {/* Price Overview Grid (Requirement 15) */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {/* Current Price */}
                            <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                                <div className="flex justify-between items-center text-xs text-gray-400 font-bold mb-1">
                                    <span>Current Modal Price</span>
                                    <span className="text-green-600 bg-green-50 dark:bg-green-950 px-2 py-0.5 rounded-full">
                                        {marketDetails.priceTrend}
                                    </span>
                                </div>
                                <span className="text-3xl font-black text-green-700 dark:text-green-400 block my-1">
                                    ₹{marketDetails.currentPrice}
                                </span>
                                <span className="text-[11px] text-gray-400">{marketDetails.unit}</span>
                            </div>

                            {/* Min Price */}
                            <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                                <span className="text-xs text-gray-400 font-bold block mb-1">Minimum Price</span>
                                <span className="text-3xl font-black text-gray-800 dark:text-gray-200 block my-1">
                                    ₹{marketDetails.minPrice}
                                </span>
                                <span className="text-[11px] text-gray-400">{marketDetails.unit}</span>
                            </div>

                            {/* Max Price */}
                            <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                                <span className="text-xs text-gray-400 font-bold block mb-1">Maximum Price</span>
                                <span className="text-3xl font-black text-blue-600 dark:text-blue-400 block my-1">
                                    ₹{marketDetails.maxPrice}
                                </span>
                                <span className="text-[11px] text-gray-400">{marketDetails.unit}</span>
                            </div>

                            {/* Average Price */}
                            <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                                <span className="text-xs text-gray-400 font-bold block mb-1">District Average</span>
                                <span className="text-3xl font-black text-purple-600 dark:text-purple-400 block my-1">
                                    ₹{marketDetails.averagePrice}
                                </span>
                                <span className="text-[11px] text-gray-400">{marketDetails.market}</span>
                            </div>
                        </div>

                        {/* Chart & Nearby Mandis Row */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Price Trend Chart (Requirement 15: 7-day & 30-day) */}
                            <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                                            <BarChart2 size={18} className="text-mitron-green" />
                                            {marketDetails.crop} Price Trend Curve
                                        </h3>
                                        <span className="text-xs text-gray-400">Recorded across registered agricultural wholesale yards</span>
                                    </div>

                                    <div className="bg-gray-100 dark:bg-gray-700 p-1 rounded-xl flex gap-1">
                                        <button
                                            onClick={() => setChartMode('7d')}
                                            className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                                                chartMode === '7d'
                                                    ? 'bg-mitron-green text-white shadow-xs'
                                                    : 'text-gray-600 dark:text-gray-300'
                                            }`}
                                        >
                                            7-Day Trend
                                        </button>
                                        <button
                                            onClick={() => setChartMode('30d')}
                                            className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                                                chartMode === '30d'
                                                    ? 'bg-mitron-green text-white shadow-xs'
                                                    : 'text-gray-600 dark:text-gray-300'
                                            }`}
                                        >
                                            30-Day Trend
                                        </button>
                                    </div>
                                </div>

                                {/* Custom Bar/Line Chart Visualization */}
                                <div className="h-56 flex items-end justify-between gap-3 pt-8 pb-2 px-2 border-b border-gray-100 dark:border-gray-700">
                                    {(chartMode === '7d' ? marketDetails.trend7Days : marketDetails.trend30Days).map((pt, i) => {
                                        const label = chartMode === '7d' ? pt.day : pt.period;
                                        // Calculate proportional height
                                        const min = marketDetails.minPrice * 0.9;
                                        const max = marketDetails.maxPrice * 1.05;
                                        const pct = Math.max(15, Math.min(100, ((pt.price - min) / (max - min)) * 100));

                                        return (
                                            <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                                                <span className="text-[10px] font-bold text-gray-500 opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                                                    ₹{pt.price}
                                                </span>
                                                <div
                                                    className="w-full max-w-[36px] bg-gradient-to-t from-mitron-green to-green-500 rounded-t-xl transition-all duration-300 group-hover:brightness-110"
                                                    style={{ height: `${pct}%` }}
                                                />
                                                <span className="text-[11px] font-semibold text-gray-400 whitespace-nowrap">
                                                    {label}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="flex justify-between text-xs text-gray-400 pt-1">
                                    <span>Baseline: ₹{marketDetails.minPrice} / quintal</span>
                                    <span>Peak: ₹{marketDetails.maxPrice} / quintal</span>
                                </div>
                            </div>

                            {/* Nearby Mandis */}
                            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                                <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                                    <MapPin size={18} className="text-red-500" />
                                    Nearby APMC Markets
                                </h3>

                                <div className="space-y-2.5">
                                    {marketDetails.nearbyMarkets.map((m, idx) => (
                                        <div
                                            key={idx}
                                            className="p-3 bg-gray-50 dark:bg-gray-700/40 rounded-2xl border border-gray-100 dark:border-gray-700 flex justify-between items-center"
                                        >
                                            <div>
                                                <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">{m}</h4>
                                                <span className="text-[11px] text-green-600 font-semibold">Active Trading Today</span>
                                            </div>
                                            <ChevronRight size={16} className="text-gray-400" />
                                        </div>
                                    ))}
                                </div>

                                <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded-xl text-[11px] text-blue-700 dark:text-blue-300">
                                    💡 <strong>Farmer Tip:</strong> Prices tend to peak during mid-week auction slots (Wednesday / Thursday). Check mandi gate arrival times.
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MarketPrices;
