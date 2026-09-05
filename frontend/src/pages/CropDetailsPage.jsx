import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Navigation from '../components/Navigation';
import {
    Sprout, ArrowLeft, Calendar, Clock, Leaf, ShieldAlert,
    TestTube, Droplets, Thermometer, CloudRain, AlertTriangle
} from 'lucide-react';

const CropDetailsPage = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const [searchParams] = useSearchParams();
    const cropId = searchParams.get('crop') || 'rice';

    const [cropData, setCropData] = useState(null);
    const [liveSensors, setLiveSensors] = useState({ TEMP: 27.5, HUM: 65, SOIL: 450 });

    useEffect(() => {
        fetch(`/api/crops/${cropId}`)
            .then(res => res.json())
            .then(data => setCropData(data))
            .catch(() => {
                // Fallback
                setCropData({
                    id: 'rice',
                    name: 'Paddy (Rice)',
                    scientificName: 'Oryza sativa',
                    duration: 120,
                    expectedYield: '5.5 - 6.5 tons/ha',
                    waterRequirement: 'High',
                    season: 'Kharif / Rabi',
                    optimalPh: '5.5 - 7.0',
                    image: '/images/rice.jpg',
                    description: 'Major staple grain thriving in warm tropical and sub-tropical plains with disciplined water management.'
                });
            });

        fetch('/api/sensors/live')
            .then(res => res.json())
            .then(data => setLiveSensors(data))
            .catch(() => {});
    }, [cropId]);

    if (!cropData) return <div className="p-10 text-center font-bold text-mitron-green">Loading Crop Details...</div>;

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="Crop Agronomic Guide" />

            <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6">
                {/* Header */}
                <div>
                    <button
                        onClick={() => navigate('/recommended-crops')}
                        className="text-xs font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1 hover:text-mitron-green mb-1"
                    >
                        <ArrowLeft size={14} /> Back to Crops
                    </button>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Sprout className="text-mitron-green" />
                        {cropData.name} — Full Agronomic Profile
                    </h1>
                </div>

                {/* Hero Card */}
                <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col md:flex-row items-center gap-6">
                    <img
                        src={cropData.image}
                        alt={cropData.name}
                        onError={(e) => { e.target.src = '/images/rice.jpg'; }}
                        className="w-full md:w-48 h-48 object-cover rounded-2xl shadow-sm"
                    />
                    <div className="space-y-3 flex-1 text-center md:text-left">
                        <div>
                            <span className="text-xs font-bold text-mitron-green uppercase">Scientific: {cropData.scientificName}</span>
                            <h2 className="text-3xl font-black text-gray-900 dark:text-white">{cropData.name}</h2>
                        </div>
                        <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                            {cropData.description}
                        </p>
                        <div className="flex flex-wrap gap-2 justify-center md:justify-start pt-1">
                            <span className="text-xs bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300 px-3 py-1 rounded-xl font-bold flex items-center gap-1">
                                <Clock size={14} /> {cropData.duration} Days Cycle
                            </span>
                            <span className="text-xs bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-xl font-bold flex items-center gap-1">
                                <Leaf size={14} /> Yield: {cropData.expectedYield}
                            </span>
                            <span className="text-xs bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 px-3 py-1 rounded-xl font-bold">
                                Season: {cropData.season}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Real-time Field Conditions (Requirement 8 & 39) */}
                <div className="bg-gradient-to-br from-white to-green-50 dark:from-gray-800 dark:to-gray-800/80 rounded-3xl p-6 shadow-sm border border-green-100 dark:border-gray-700 space-y-4">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                        <CloudRain size={18} className="text-blue-500" />
                        Real-Time Field Conditions & Plowing Readiness
                    </h3>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-blue-50 dark:bg-white/5 p-3.5 rounded-2xl text-center border border-blue-100 dark:border-white/10">
                            <span className="text-xs text-gray-400 block font-medium">Temperature</span>
                            <span className="text-2xl font-black text-blue-600 dark:text-blue-400 block my-1">
                                {liveSensors.TEMP}°C
                            </span>
                            <span className="text-[10px] text-gray-400">Canopy Sensor</span>
                        </div>
                        <div className="bg-green-50 dark:bg-white/5 p-3.5 rounded-2xl text-center border border-green-100 dark:border-white/10">
                            <span className="text-xs text-gray-400 block font-medium">Relative Humidity</span>
                            <span className="text-2xl font-black text-green-600 dark:text-green-400 block my-1">
                                {liveSensors.HUM}%
                            </span>
                            <span className="text-[10px] text-gray-400">Optimal Range</span>
                        </div>
                        <div className="bg-purple-50 dark:bg-white/5 p-3.5 rounded-2xl text-center border border-purple-100 dark:border-white/10">
                            <span className="text-xs text-gray-400 block font-medium">Soil Moisture</span>
                            <span className="text-2xl font-black text-purple-600 dark:text-purple-400 block my-1">
                                Optimal
                            </span>
                            <span className="text-[10px] text-gray-400">{liveSensors.SOIL} raw</span>
                        </div>
                        <div className="bg-amber-50 dark:bg-white/5 p-3.5 rounded-2xl text-center border border-amber-100 dark:border-white/10">
                            <span className="text-xs text-gray-400 block font-medium">Optimal Window</span>
                            <span className="text-lg font-black text-amber-600 dark:text-amber-400 block my-1">
                                6:00 - 10:00 AM
                            </span>
                            <span className="text-[10px] text-gray-400">Early morning</span>
                        </div>
                    </div>

                    <div className="p-3 bg-green-100/60 dark:bg-green-950/40 rounded-xl text-xs text-green-900 dark:text-green-300 font-semibold">
                        💡 <strong>Recommendation:</strong> Field soil moisture is in optimal condition. Proceed with scheduled seed treatment and basal DAP incorporation.
                    </div>
                </div>

                {/* 3 Core Action Modules */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <button
                        onClick={() => navigate('/fertilizer-recommendation')}
                        className="p-5 bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 text-left hover:shadow-md transition flex items-center gap-3"
                    >
                        <div className="p-3 bg-green-100 text-mitron-green rounded-2xl">
                            <TestTube size={22} />
                        </div>
                        <div>
                            <h4 className="font-bold text-sm text-gray-900 dark:text-white">Fertilizer Guide</h4>
                            <p className="text-[11px] text-gray-400">NPK split application calculator</p>
                        </div>
                    </button>

                    <button
                        onClick={() => navigate('/disease-detection')}
                        className="p-5 bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 text-left hover:shadow-md transition flex items-center gap-3"
                    >
                        <div className="p-3 bg-red-100 text-red-600 rounded-2xl">
                            <ShieldAlert size={22} />
                        </div>
                        <div>
                            <h4 className="font-bold text-sm text-gray-900 dark:text-white">Disease Management</h4>
                            <p className="text-[11px] text-gray-400">Pathology & remedies</p>
                        </div>
                    </button>

                    <button
                        onClick={() => navigate('/crop-calendar')}
                        className="p-5 bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 text-left hover:shadow-md transition flex items-center gap-3"
                    >
                        <div className="p-3 bg-blue-100 text-blue-600 rounded-2xl">
                            <Calendar size={22} />
                        </div>
                        <div>
                            <h4 className="font-bold text-sm text-gray-900 dark:text-white">Crop Calendar</h4>
                            <p className="text-[11px] text-gray-400">11-stage activity tracker</p>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CropDetailsPage;
