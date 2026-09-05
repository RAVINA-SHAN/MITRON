import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Navigation from '../components/Navigation';
import {
    Sprout, ArrowLeft, MapPin, User, Ruler, Droplets,
    Activity, Cpu, Shield, Edit3, CheckCircle2
} from 'lucide-react';

const MyFarmPage = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [userProfile, setUserProfile] = useState(null);

    useEffect(() => {
        const stored = sessionStorage.getItem('userProfile');
        if (stored) {
            try {
                setUserProfile(JSON.parse(stored));
            } catch (e) {}
        }
    }, []);

    if (!userProfile) return <div className="p-10 text-center font-bold text-mitron-green">Loading Farm Details...</div>;

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="My Farm Profile & Assets" />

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
                            <Sprout className="text-mitron-green" />
                            My Farm Holdings & Agronomic Asset Register
                        </h1>
                    </div>

                    <button
                        onClick={() => navigate('/profile-setup')}
                        className="px-3.5 py-1.5 bg-green-100 text-mitron-dark dark:bg-green-950 dark:text-green-300 rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-green-200 transition"
                    >
                        <Edit3 size={14} /> Edit Profile
                    </button>
                </div>

                {/* Farmer Profile Card (Requirement 28) */}
                <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col md:flex-row items-center gap-6">
                    <div className="w-20 h-20 rounded-full bg-mitron-green text-white font-black text-2xl flex items-center justify-center shadow-md shrink-0">
                        {userProfile.fullName ? userProfile.fullName.charAt(0).toUpperCase() : 'K'}
                    </div>

                    <div className="space-y-1 text-center md:text-left flex-1">
                        <span className="text-xs font-bold uppercase tracking-wider text-mitron-green">Registered Farmer Account</span>
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white">{userProfile.fullName}</h2>
                        <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center justify-center md:justify-start gap-1">
                            <MapPin size={13} className="text-red-500" />
                            {userProfile.district}, {userProfile.state} • Mobile: {userProfile.mobile}
                        </p>
                    </div>

                    <div className="bg-green-50 dark:bg-green-950 px-4 py-3 rounded-2xl text-center min-w-[140px]">
                        <span className="text-[10px] uppercase font-bold text-gray-400 block">Total Cultivated Area</span>
                        <span className="text-xl font-extrabold text-mitron-dark dark:text-green-300">
                            {userProfile.landArea || '3.5'} {userProfile.landUnit || 'Acres'}
                        </span>
                    </div>
                </div>

                {/* Farm Agronomic Asset Specifications */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Soil Type */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-1">
                        <span className="text-xs text-gray-400 font-bold block">Soil Classification</span>
                        <span className="text-base font-extrabold text-gray-800 dark:text-white block">
                            {userProfile.soilProfile?.soilType ? t(userProfile.soilProfile.soilType) : 'Alluvial Loam'}
                        </span>
                        <span className="text-[10px] text-green-600 font-bold">Good water retention</span>
                    </div>

                    {/* Irrigation Type */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-1">
                        <span className="text-xs text-gray-400 font-bold block">Irrigation System</span>
                        <span className="text-base font-extrabold text-blue-600 dark:text-blue-400 block">
                            Drip & Open Well
                        </span>
                        <span className="text-[10px] text-gray-400">Micro-irrigation enabled</span>
                    </div>

                    {/* Preferred Language */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-1">
                        <span className="text-xs text-gray-400 font-bold block">Language Preference</span>
                        <span className="text-base font-extrabold text-purple-600 dark:text-purple-400 block uppercase">
                            {userProfile.language || 'en'}
                        </span>
                        <span className="text-[10px] text-gray-400">Multilingual audio active</span>
                    </div>

                    {/* IoT Hardware Node */}
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-1">
                        <span className="text-xs text-gray-400 font-bold block">Field Hardware Gateway</span>
                        <span className="text-base font-extrabold text-mitron-green block">
                            COM9 Node
                        </span>
                        <span className="text-[10px] text-gray-400">ESP32 Telemetry Linked</span>
                    </div>
                </div>

                {/* Quick Shortcuts */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    <button
                        onClick={() => navigate('/farm-map')}
                        className="p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 hover:shadow-md transition text-left flex items-center justify-between"
                    >
                        <div>
                            <h4 className="font-bold text-sm text-gray-800 dark:text-white">Field Cadastral Map</h4>
                            <p className="text-xs text-gray-400">View zones and sensor layout</p>
                        </div>
                        <span className="text-mitron-green font-bold">→</span>
                    </button>

                    <button
                        onClick={() => navigate('/farm-history')}
                        className="p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 hover:shadow-md transition text-left flex items-center justify-between"
                    >
                        <div>
                            <h4 className="font-bold text-sm text-gray-800 dark:text-white">Seasonal History</h4>
                            <p className="text-xs text-gray-400">Compare previous season harvests</p>
                        </div>
                        <span className="text-mitron-green font-bold">→</span>
                    </button>

                    <button
                        onClick={() => navigate('/reports')}
                        className="p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 hover:shadow-md transition text-left flex items-center justify-between"
                    >
                        <div>
                            <h4 className="font-bold text-sm text-gray-800 dark:text-white">Download Farm Audit</h4>
                            <p className="text-xs text-gray-400">Printable official records</p>
                        </div>
                        <span className="text-mitron-green font-bold">→</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MyFarmPage;
