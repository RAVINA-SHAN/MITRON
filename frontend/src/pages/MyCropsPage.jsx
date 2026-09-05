import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCrop } from '../context/CropContext';
import Navigation from '../components/Navigation';
import {
    Sprout, Calendar, Clock, ArrowLeft, Leaf, Droplets,
    ShieldAlert, Plus, CheckCircle2, ChevronRight
} from 'lucide-react';

const MyCropsPage = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const { activeCrop, harvestCrop } = useCrop();

    const [activeCycle, setActiveCycle] = useState(null);

    useEffect(() => {
        const stored = sessionStorage.getItem('userProfile');
        let mobile = 'guest_farmer';
        if (stored) {
            try { mobile = JSON.parse(stored).mobile || 'guest_farmer'; } catch (e) {}
        }

        fetch(`/api/crop-cycle/active/${mobile}`)
            .then(res => res.json())
            .then(data => {
                if (data.active) {
                    setActiveCycle(data.cycle);
                }
            })
            .catch(() => {});
    }, []);

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="My Planted Crops" />

            <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6">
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
                            <Leaf className="text-mitron-green" />
                            My Planted Crops & Field Batches
                        </h1>
                    </div>

                    <button
                        onClick={() => navigate('/crop-cycle')}
                        className="px-4 py-2 bg-mitron-green hover:bg-mitron-dark text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5"
                    >
                        <Plus size={15} /> Plant New Crop
                    </button>
                </div>

                {activeCrop || activeCycle ? (
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-5">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-gray-100 dark:border-gray-700 gap-3">
                            <div className="flex items-center gap-4">
                                <img
                                    src={activeCrop?.image || '/images/rice.jpg'}
                                    alt="Crop"
                                    onError={(e) => { e.target.src = '/images/rice.jpg'; }}
                                    className="w-16 h-16 rounded-2xl object-cover shadow-sm"
                                />
                                <div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-green-600 bg-green-50 dark:bg-green-950 px-2 py-0.5 rounded-md">
                                        Active Crop Cycle
                                    </span>
                                    <h2 className="text-xl font-black text-gray-900 dark:text-white mt-1">
                                        {activeCrop?.cropName || activeCycle?.cropName} — {activeCrop?.varietyName || activeCycle?.varietyName}
                                    </h2>
                                    <span className="text-xs text-gray-400">
                                        Sown on: {activeCrop?.startDate?.split('T')[0] || activeCycle?.sowingDate}
                                    </span>
                                </div>
                            </div>

                            <button
                                onClick={async () => {
                                    if (window.confirm("Are you sure you want to harvest and complete this crop cycle?")) {
                                        await harvestCrop();
                                        navigate('/recommended-crops');
                                    }
                                }}
                                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-bold shadow-sm"
                            >
                                Complete Harvest
                            </button>
                        </div>

                        {/* Progress Bar */}
                        <div className="space-y-1.5">
                            <div className="flex justify-between text-xs font-bold">
                                <span className="text-gray-600 dark:text-gray-300">Growth Progress: Day 42 of 120</span>
                                <span className="text-mitron-green font-extrabold">35% Complete</span>
                            </div>
                            <div className="w-full bg-gray-100 dark:bg-gray-700 h-3 rounded-full overflow-hidden">
                                <div className="bg-mitron-green h-full rounded-full transition-all" style={{ width: '35%' }} />
                            </div>
                        </div>

                        {/* Actions Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                            <button
                                onClick={() => navigate('/crop-calendar')}
                                className="p-3 bg-gray-50 dark:bg-gray-700/40 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 flex items-center justify-center gap-1.5"
                            >
                                <Calendar size={14} className="text-mitron-green" /> Open 11-Stage Calendar
                            </button>
                            <button
                                onClick={() => navigate('/smart-irrigation')}
                                className="p-3 bg-gray-50 dark:bg-gray-700/40 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 flex items-center justify-center gap-1.5"
                            >
                                <Droplets size={14} className="text-blue-500" /> Irrigation Status
                            </button>
                            <button
                                onClick={() => navigate('/fertilizer-recommendation')}
                                className="p-3 bg-gray-50 dark:bg-gray-700/40 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 flex items-center justify-center gap-1.5"
                            >
                                <Sprout size={14} className="text-amber-500" /> Fertilizer Top Dressing
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-10 text-center border border-gray-100 dark:border-gray-700 space-y-4">
                        <Sprout size={56} className="text-gray-300 mx-auto" />
                        <div>
                            <h3 className="text-lg font-bold text-gray-800 dark:text-white">No Active Crop Cycle</h3>
                            <p className="text-xs text-gray-400 max-w-sm mx-auto mt-1">
                                You currently have no active crop planted. Explore our AI-recommended crops and start your crop cycle.
                            </p>
                        </div>
                        <button
                            onClick={() => navigate('/recommended-crops')}
                            className="px-6 py-3 bg-mitron-green text-white font-bold rounded-2xl text-xs shadow-md hover:bg-mitron-dark transition"
                        >
                            Explore Recommended Crops →
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyCropsPage;
