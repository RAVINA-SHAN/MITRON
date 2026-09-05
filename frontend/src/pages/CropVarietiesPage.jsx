import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCrop } from '../context/CropContext';
import Navigation from '../components/Navigation';
import {
    Sprout, Calendar, Clock, Leaf, Shield, ArrowLeft, RefreshCw,
    TrendingUp, ExternalLink, ChevronRight
} from 'lucide-react';

const CropVarietiesPage = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const { plantCrop } = useCrop();

    const [crops, setCrops] = useState([]);
    const [selectedCropId, setSelectedCropId] = useState('mango');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetch('/api/crops')
            .then(res => res.json())
            .then(data => {
                setCrops(data);
                if (data.length > 0) {
                    setSelectedCropId(data[0].id);
                }
                setIsLoading(false);
            })
            .catch(() => setIsLoading(false));
    }, []);

    const selectedCrop = crops.find(c => c.id === selectedCropId);

    const handleStartCycle = async (variety) => {
        try {
            await plantCrop({
                cropId: selectedCrop.id,
                cropName: selectedCrop.name,
                varietyName: variety.name,
                image: selectedCrop.image,
                startDate: new Date().toISOString().split('T')[0]
            });
            navigate('/crop-calendar');
        } catch (e) {
            navigate('/crop-cycle');
        }
    };

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="Crop Varieties & Hybrids" />

            <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                        <button
                            onClick={() => navigate('/recommended-crops')}
                            className="text-xs font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1 hover:text-mitron-green mb-1"
                        >
                            <ArrowLeft size={14} /> Back to Recommendations
                        </button>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <Sprout className="text-mitron-green" />
                            Agronomic Crop Varieties & Hybrids
                        </h1>
                    </div>

                    <button
                        onClick={() => navigate('/crop-cycle')}
                        className="px-4 py-2 bg-mitron-green hover:bg-mitron-dark text-white rounded-xl text-xs font-bold shadow-sm"
                    >
                        Custom Crop Cycle Form →
                    </button>
                </div>

                {/* Crop Filter Tabs */}
                <div className="flex gap-2 overflow-x-auto pb-1">
                    {crops.map((c) => (
                        <button
                            key={c.id}
                            onClick={() => setSelectedCropId(c.id)}
                            className={`px-4 py-2 rounded-2xl text-xs font-bold transition whitespace-nowrap ${
                                selectedCropId === c.id
                                    ? 'bg-mitron-green text-white shadow-sm'
                                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            {c.name}
                        </button>
                    ))}
                </div>

                {selectedCrop && (
                    <div className="space-y-6 animate-fade-in">
                        {/* Crop Overview Banner */}
                        <div className="bg-white dark:bg-gray-800 rounded-3xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col md:flex-row items-center gap-6">
                            <img
                                src={selectedCrop.image}
                                alt={selectedCrop.name}
                                onError={(e) => { e.target.src = '/images/rice.jpg'; }}
                                className="w-full md:w-36 h-36 object-cover rounded-2xl shadow-sm"
                            />
                            <div className="space-y-2 text-center md:text-left flex-1">
                                <span className="text-xs font-bold text-mitron-green uppercase">
                                    Scientific Name: {selectedCrop.scientificName}
                                </span>
                                <h2 className="text-2xl font-black text-gray-900 dark:text-white">
                                    {selectedCrop.name}
                                </h2>
                                <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed max-w-2xl">
                                    {selectedCrop.description}
                                </p>
                                <div className="flex flex-wrap gap-2 pt-1 justify-center md:justify-start">
                                    <span className="text-[11px] bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300 px-2.5 py-1 rounded-lg font-bold">
                                        Season: {selectedCrop.season}
                                    </span>
                                    <span className="text-[11px] bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-2.5 py-1 rounded-lg font-bold">
                                        Water: {selectedCrop.waterRequirement}
                                    </span>
                                    <span className="text-[11px] bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 px-2.5 py-1 rounded-lg font-bold">
                                        Optimal pH: {selectedCrop.optimalPh}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Varieties Grid (Requirement 6) */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {selectedCrop.varieties && selectedCrop.varieties.map((v) => (
                                <div
                                    key={v.id}
                                    className="bg-white dark:bg-gray-800 rounded-3xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col justify-between space-y-4 hover:shadow-md transition"
                                >
                                    <div>
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="font-extrabold text-lg text-gray-900 dark:text-white">{v.name}</h3>
                                            <span className="bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300 text-xs px-2.5 py-1 rounded-full font-bold">
                                                {v.suitability}% Match
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2 my-3 text-xs text-gray-600 dark:text-gray-300">
                                            <div className="bg-gray-50 dark:bg-gray-700/40 p-2.5 rounded-xl">
                                                <span className="text-[10px] text-gray-400 block font-bold">Crop Duration</span>
                                                <span className="font-extrabold text-gray-800 dark:text-white flex items-center gap-1 mt-0.5">
                                                    <Clock size={12} className="text-blue-500" /> {v.duration} days
                                                </span>
                                            </div>
                                            <div className="bg-gray-50 dark:bg-gray-700/40 p-2.5 rounded-xl">
                                                <span className="text-[10px] text-gray-400 block font-bold">Expected Yield</span>
                                                <span className="font-extrabold text-gray-800 dark:text-white flex items-center gap-1 mt-0.5">
                                                    <Leaf size={12} className="text-green-500" /> {v.yield}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
                                            <p><strong>Water Need:</strong> {v.waterRequirement}</p>
                                            <p><strong>Disease Resistance:</strong> {v.diseaseResistance}</p>
                                            <p><strong>Climate Suitability:</strong> {v.climateSuitability}</p>
                                            <p className="text-mitron-green dark:text-green-400 font-bold">
                                                <strong>Mandi Rate:</strong> {v.marketPrice}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleStartCycle(v)}
                                        className="w-full py-2.5 bg-mitron-green hover:bg-mitron-dark text-white rounded-xl font-bold text-xs shadow-sm transition flex items-center justify-center gap-1.5"
                                    >
                                        <Calendar size={14} /> Start Crop Cycle
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CropVarietiesPage;
