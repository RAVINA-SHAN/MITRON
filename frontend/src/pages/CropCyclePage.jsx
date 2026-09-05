import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCrop } from '../context/CropContext';
import Navigation from '../components/Navigation';
import {
    Calendar, Sprout, ArrowLeft, Droplets, Globe, CheckCircle2,
    Ruler, RefreshCw
} from 'lucide-react';

const CropCyclePage = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const { plantCrop } = useCrop();

    const [crops, setCrops] = useState([]);
    const [selectedCrop, setSelectedCrop] = useState('rice');
    const [selectedVariety, setSelectedVariety] = useState('');
    const [landArea, setLandArea] = useState(3.5);
    const [landUnit, setLandUnit] = useState('acres');
    const [sowingDate, setSowingDate] = useState(new Date().toISOString().split('T')[0]);
    const [irrigationType, setIrrigationType] = useState('Drip Irrigation');
    const [preferredLanguage, setPreferredLanguage] = useState('en');

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState(null);

    useEffect(() => {
        // Fetch crops database
        fetch('/api/crops')
            .then(res => res.json())
            .then(data => {
                setCrops(data);
                if (data.length > 0) {
                    const first = data[0];
                    setSelectedCrop(first.id);
                    if (first.varieties && first.varieties.length > 0) {
                        setSelectedVariety(first.varieties[0].name);
                    }
                }
            })
            .catch(() => {});

        // Preload user profile land info
        const stored = sessionStorage.getItem('userProfile');
        if (stored) {
            try {
                const p = JSON.parse(stored);
                if (p.landArea) setLandArea(parseFloat(p.landArea));
                if (p.landUnit) setLandUnit(p.landUnit);
                if (p.language) setPreferredLanguage(p.language);
            } catch (e) {}
        }
    }, []);

    const activeCropObj = crops.find(c => c.id === selectedCrop);

    const handleCropChange = (cropId) => {
        setSelectedCrop(cropId);
        const match = crops.find(c => c.id === cropId);
        if (match && match.varieties && match.varieties.length > 0) {
            setSelectedVariety(match.varieties[0].name);
        } else {
            setSelectedVariety('Standard Variety');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        const stored = sessionStorage.getItem('userProfile');
        let userId = "guest_farmer";
        if (stored) {
            try {
                userId = JSON.parse(stored).mobile || "guest_farmer";
            } catch (e) {}
        }

        const payload = {
            userId,
            cropId: selectedCrop,
            cropName: activeCropObj ? activeCropObj.name : selectedCrop,
            varietyId: selectedVariety,
            varietyName: selectedVariety,
            landArea: parseFloat(landArea),
            landAreaUnit: landUnit,
            sowingDate,
            irrigationType,
            preferredLanguage,
            durationDays: activeCropObj ? activeCropObj.duration : 120,
            image: activeCropObj ? activeCropObj.image : `/images/${selectedCrop}.jpg`
        };

        try {
            const res = await fetch('/api/crop-cycle/start', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (res.ok && data.success) {
                // Update crop context state
                if (plantCrop) {
                    await plantCrop({
                        cropId: selectedCrop,
                        cropName: activeCropObj ? activeCropObj.name : selectedCrop,
                        varietyName: selectedVariety,
                        image: payload.image,
                        startDate: sowingDate
                    });
                }
                setSuccessMessage("✅ Crop cycle initiated! 11-stage calendar and operational schedules generated.");
                setTimeout(() => {
                    navigate('/crop-calendar');
                }, 1200);
            }
        } catch (e) {
            console.error("Start crop cycle error", e);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="Start Crop Cycle" />

            <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="text-xs font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1 hover:text-mitron-green mb-1"
                    >
                        <ArrowLeft size={14} /> Back to Dashboard
                    </button>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Sprout className="text-mitron-green" />
                        Initiate New Agricultural Crop Cycle
                    </h1>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        Define crop parameters to automatically generate your 11-stage dynamic calendar, smart irrigation plan, and fertilizer schedule in MongoDB.
                    </p>
                </div>

                {successMessage && (
                    <div className="p-4 bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fade-in">
                        <CheckCircle2 size={18} />
                        {successMessage}
                    </div>
                )}

                {/* Form Card */}
                <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* 1. Crop Selection */}
                        <div>
                            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                                Select Crop
                            </label>
                            <select
                                value={selectedCrop}
                                onChange={(e) => handleCropChange(e.target.value)}
                                className="w-full p-3 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white rounded-xl border border-gray-200 dark:border-gray-600 text-sm font-semibold outline-none focus:border-mitron-green"
                            >
                                {crops.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* 2. Variety Selection */}
                        <div>
                            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                                Selected Variety / Hybrid
                            </label>
                            <select
                                value={selectedVariety}
                                onChange={(e) => setSelectedVariety(e.target.value)}
                                className="w-full p-3 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white rounded-xl border border-gray-200 dark:border-gray-600 text-sm font-semibold outline-none focus:border-mitron-green"
                            >
                                {activeCropObj && activeCropObj.varieties ? (
                                    activeCropObj.varieties.map(v => (
                                        <option key={v.id} value={v.name}>{v.name} ({v.suitability}% match)</option>
                                    ))
                                ) : (
                                    <option value="Standard Variety">Standard Variety</option>
                                )}
                            </select>
                        </div>

                        {/* 3. Land Area & Unit */}
                        <div>
                            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                                Land Area
                            </label>
                            <div className="flex gap-2">
                                <input
                                    type="number"
                                    step="0.1"
                                    value={landArea}
                                    onChange={(e) => setLandArea(e.target.value)}
                                    className="flex-1 p-3 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white rounded-xl border border-gray-200 dark:border-gray-600 text-sm font-semibold outline-none focus:border-mitron-green"
                                    required
                                />
                                <select
                                    value={landUnit}
                                    onChange={(e) => setLandUnit(e.target.value)}
                                    className="w-32 p-3 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white rounded-xl border border-gray-200 dark:border-gray-600 text-sm font-semibold outline-none"
                                >
                                    <option value="acres">Acres</option>
                                    <option value="hectares">Hectares</option>
                                    <option value="cents">Cents</option>
                                </select>
                            </div>
                        </div>

                        {/* 4. Sowing / Planting Date */}
                        <div>
                            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                                Sowing / Planting Date
                            </label>
                            <input
                                type="date"
                                value={sowingDate}
                                onChange={(e) => setSowingDate(e.target.value)}
                                className="w-full p-3 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white rounded-xl border border-gray-200 dark:border-gray-600 text-sm font-semibold outline-none focus:border-mitron-green"
                                required
                            />
                        </div>

                        {/* 5. Irrigation Type */}
                        <div>
                            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                                Primary Irrigation Method
                            </label>
                            <select
                                value={irrigationType}
                                onChange={(e) => setIrrigationType(e.target.value)}
                                className="w-full p-3 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white rounded-xl border border-gray-200 dark:border-gray-600 text-sm font-semibold outline-none focus:border-mitron-green"
                            >
                                <option value="Drip Irrigation">Drip Irrigation (Micro-irrigation)</option>
                                <option value="Sprinkler Irrigation">Sprinkler Irrigation</option>
                                <option value="Canal / Flood Irrigation">Canal / Surface Furrow</option>
                                <option value="Rainfed / Dryland">Rainfed / Rain-dependent</option>
                            </select>
                        </div>

                        {/* 6. Preferred Language */}
                        <div>
                            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                                Preferred Advisory Language
                            </label>
                            <select
                                value={preferredLanguage}
                                onChange={(e) => setPreferredLanguage(e.target.value)}
                                className="w-full p-3 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white rounded-xl border border-gray-200 dark:border-gray-600 text-sm font-semibold outline-none focus:border-mitron-green"
                            >
                                <option value="en">English</option>
                                <option value="ta">Tamil (தமிழ்)</option>
                                <option value="hi">Hindi (हिंदी)</option>
                                <option value="te">Telugu (తెలుగు)</option>
                                <option value="kn">Kannada (ಕನ್ನಡ)</option>
                                <option value="ml">Malayalam (മലയാളം)</option>
                                <option value="mr">Marathi (मराठी)</option>
                                <option value="bn">Bengali (বাংলা)</option>
                            </select>
                        </div>
                    </div>

                    {/* Automatic Generation Notice */}
                    <div className="p-4 bg-green-50 dark:bg-green-950/30 rounded-2xl border border-green-200 dark:border-green-800/60 text-xs text-gray-700 dark:text-gray-300 space-y-1">
                        <span className="font-bold text-mitron-dark dark:text-green-300 flex items-center gap-1.5">
                            <CheckCircle2 size={14} /> Automated Schedules Created on Submission:
                        </span>
                        <ul className="list-disc pl-5 space-y-0.5 text-[11px] text-gray-600 dark:text-gray-400">
                            <li>11-stage agricultural growth calendar (Land Prep → Reaping)</li>
                            <li>Critical water timing and smart pump triggers</li>
                            <li>Split NPK and micronutrient dosage schedules</li>
                            <li>Weekly prophylactic disease & pest monitoring reminders</li>
                        </ul>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3.5 bg-mitron-green hover:bg-mitron-dark text-white rounded-2xl font-bold text-sm shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {isSubmitting ? (
                            <>
                                <RefreshCw size={16} className="animate-spin" />
                                Generating Crop Cycle in MongoDB...
                            </>
                        ) : (
                            <>
                                <Calendar size={16} />
                                Start Crop Cycle & Build Calendar
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CropCyclePage;
