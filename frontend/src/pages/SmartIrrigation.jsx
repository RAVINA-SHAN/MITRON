import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Navigation from '../components/Navigation';
import {
    Droplets, Droplet, Zap, AlertTriangle, ShieldCheck, Clock,
    Gauge, Activity, RefreshCw, CheckCircle, XCircle, ArrowLeft
} from 'lucide-react';

const SmartIrrigation = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [statusData, setStatusData] = useState({
        currentSoilMoisture: 45.0,
        rawSoilReading: 450,
        moistureThreshold: 40,
        pumpStatus: "OFF",
        waterLevel: 68,
        mode: "AUTO",
        nextIrrigation: "Today, 4:30 PM",
        irrigationDuration: "45 mins",
        waterConsumption: "320 Liters",
        rainProbability: 20,
        irrigationNeeded: false,
        aiRecommendation: "Soil moisture is at optimal level. Next scheduled irrigation is at 4:30 PM.",
        sensorStatus: "Online",
        lastUpdated: 0
    });

    const [isLoading, setIsLoading] = useState(false);
    const [confirmModal, setConfirmModal] = useState(false);
    const [pendingAction, setPendingAction] = useState(null);
    const [alertMessage, setAlertMessage] = useState(null);

    const fetchStatus = async () => {
        try {
            const res = await fetch('/api/irrigation/status');
            if (res.ok) {
                const data = await res.json();
                setStatusData(data);
            }
        } catch (e) {
            console.error("Failed to fetch irrigation status", e);
        }
    };

    useEffect(() => {
        fetchStatus();
        const interval = setInterval(fetchStatus, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleModeToggle = async (newMode) => {
        try {
            const res = await fetch('/api/irrigation/mode', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mode: newMode })
            });
            if (res.ok) {
                setStatusData(prev => ({ ...prev, mode: newMode }));
                setAlertMessage({ type: 'success', text: `Irrigation mode switched to ${newMode}.` });
            }
        } catch (e) {
            setAlertMessage({ type: 'error', text: 'Failed to switch mode.' });
        }
    };

    const triggerPumpAction = (action) => {
        setPendingAction(action);
        setConfirmModal(true);
    };

    const executePumpAction = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/irrigation/pump', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: pendingAction,
                    confirmed: true,
                    durationMinutes: 30
                })
            });
            const data = await res.json();
            if (res.ok) {
                setStatusData(prev => ({ ...prev, pumpStatus: data.pumpStatus }));
                setAlertMessage({ type: 'success', text: data.message });
            } else {
                setAlertMessage({ type: 'error', text: data.detail || 'Pump operation failed.' });
            }
        } catch (e) {
            setAlertMessage({ type: 'error', text: 'Network error communicating with pump hardware.' });
        } finally {
            setIsLoading(false);
            setConfirmModal(false);
            setPendingAction(null);
        }
    };

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="Smart Irrigation Controller" />

            <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-6">
                {/* Header Back & Action */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="text-xs font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1 hover:text-mitron-green mb-1"
                        >
                            <ArrowLeft size={14} /> Back to Dashboard
                        </button>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <Droplets className="text-blue-500" />
                            Smart Irrigation & Automated Pump
                        </h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={fetchStatus}
                            className="px-3 py-1.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-lg text-xs font-bold border border-gray-200 dark:border-gray-700 flex items-center gap-1.5 shadow-xs"
                        >
                            <RefreshCw size={14} /> Refresh
                        </button>

                        {/* Mode Switcher */}
                        <div className="bg-white dark:bg-gray-800 p-1 rounded-xl border border-gray-200 dark:border-gray-700 flex">
                            <button
                                onClick={() => handleModeToggle('AUTO')}
                                className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                                    statusData.mode === 'AUTO'
                                        ? 'bg-blue-600 text-white shadow-xs'
                                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
                                }`}
                            >
                                AUTO MODE
                            </button>
                            <button
                                onClick={() => handleModeToggle('MANUAL')}
                                className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                                    statusData.mode === 'MANUAL'
                                        ? 'bg-blue-600 text-white shadow-xs'
                                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
                                }`}
                            >
                                MANUAL MODE
                            </button>
                        </div>
                    </div>
                </div>

                {alertMessage && (
                    <div className={`p-3.5 rounded-xl text-xs font-bold flex items-center justify-between ${
                        alertMessage.type === 'success'
                            ? 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300'
                            : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                    }`}>
                        <span>{alertMessage.text}</span>
                        <button onClick={() => setAlertMessage(null)} className="text-sm">×</button>
                    </div>
                )}

                {/* Main Hero Card: Live Pump & Moisture Gauge */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Pump Status & Manual Control */}
                    <div className="lg:col-span-2 bg-gradient-to-br from-blue-700 to-blue-900 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden flex flex-col justify-between">
                        <div className="absolute top-0 right-0 p-6 opacity-10">
                            <Droplets size={220} />
                        </div>

                        <div className="relative z-10 space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-xs uppercase tracking-wider font-semibold text-blue-200">
                                    Submersible Drip Pump Node (Field Zone A)
                                </span>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                    statusData.pumpStatus === 'ON'
                                        ? 'bg-green-400 text-gray-900 animate-pulse'
                                        : 'bg-white/20 text-white'
                                }`}>
                                    PUMP {statusData.pumpStatus}
                                </span>
                            </div>

                            <div className="my-4">
                                <span className="text-xs text-blue-200 block">Current Soil Moisture</span>
                                <div className="flex items-baseline gap-3 mt-1">
                                    <span className="text-6xl font-black">{statusData.currentSoilMoisture}%</span>
                                    <span className="text-blue-200 text-sm">Target Threshold: {statusData.moistureThreshold}%</span>
                                </div>
                            </div>

                            {/* AI Decision Alert inside Hero */}
                            <div className="bg-white/10 backdrop-blur-xs p-4 rounded-2xl border border-white/15">
                                <div className="flex items-center gap-2 mb-1">
                                    <Activity size={16} className="text-cyan-300" />
                                    <span className="text-xs font-bold uppercase tracking-wider text-cyan-200">AI Irrigation Decision</span>
                                </div>
                                <p className="text-sm text-blue-50 leading-relaxed">
                                    {statusData.aiRecommendation}
                                </p>
                            </div>
                        </div>

                        {/* Pump Control Buttons with Safe Confirmation */}
                        <div className="relative z-10 mt-6 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
                            <div className="text-xs text-blue-200">
                                <span>Mode: <strong>{statusData.mode}</strong></span>
                                <span className="mx-2">•</span>
                                <span>Rain Probability: <strong>{statusData.rainProbability}%</strong></span>
                            </div>

                            <div className="flex items-center gap-3">
                                {statusData.pumpStatus === 'OFF' ? (
                                    <button
                                        onClick={() => triggerPumpAction('START')}
                                        className="bg-green-500 hover:bg-green-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-md transition flex items-center gap-2"
                                    >
                                        <Zap size={16} /> Activate Pump
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => triggerPumpAction('STOP')}
                                        className="bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-md transition flex items-center gap-2"
                                    >
                                        <XCircle size={16} /> Stop Pump
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Secondary Metrics & Tank Telemetry */}
                    <div className="space-y-4 flex flex-col justify-between">
                        {/* Water Tank Card */}
                        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase">Water Storage Level</span>
                                <Droplet size={18} className="text-blue-500" />
                            </div>
                            <div className="flex items-baseline gap-2">
                                <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">{statusData.waterLevel}%</span>
                                <span className="text-xs text-gray-400">Available capacity</span>
                            </div>
                            {/* Visual Progress Bar */}
                            <div className="w-full bg-gray-100 dark:bg-gray-700 h-2.5 rounded-full mt-3 overflow-hidden">
                                <div
                                    className="bg-blue-500 h-full rounded-full transition-all duration-500"
                                    style={{ width: `${statusData.waterLevel}%` }}
                                />
                            </div>
                        </div>

                        {/* Irrigation Stats Cards */}
                        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-3">
                            <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-gray-700">
                                <span className="text-xs text-gray-500 dark:text-gray-400">Next Scheduled Turn</span>
                                <span className="text-xs font-bold text-gray-800 dark:text-gray-200">{statusData.nextIrrigation}</span>
                            </div>
                            <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-gray-700">
                                <span className="text-xs text-gray-500 dark:text-gray-400">Standard Cycle Duration</span>
                                <span className="text-xs font-bold text-gray-800 dark:text-gray-200">{statusData.irrigationDuration}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-500 dark:text-gray-400">Water Consumed Today</span>
                                <span className="text-xs font-bold text-blue-600 dark:text-blue-400">{statusData.waterConsumption}</span>
                            </div>
                        </div>

                        {/* Link to Irrigation Turn Over Table */}
                        <button
                            onClick={() => navigate('/irrigation-schedule')}
                            className="w-full py-3 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 font-bold rounded-2xl text-xs hover:bg-blue-100 transition text-center"
                        >
                            View District Officer Schedule (Turn Over) →
                        </button>
                    </div>
                </div>

                {/* Confirmation Modal for Safety (Requirement 9) */}
                {confirmModal && (
                    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-amber-100 text-amber-600 rounded-2xl">
                                    <AlertTriangle size={24} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                                        Confirm Pump Operation
                                    </h3>
                                    <p className="text-xs text-gray-500">Hardware safety verification</p>
                                </div>
                            </div>

                            <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                                Are you sure you want to <strong>{pendingAction}</strong> the physical agricultural irrigation pump? Ensure valves and field drip lines are cleared.
                            </p>

                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={() => setConfirmModal(false)}
                                    className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-bold text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={executePumpAction}
                                    disabled={isLoading}
                                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm shadow-md"
                                >
                                    {isLoading ? 'Sending Signal...' : `Confirm ${pendingAction}`}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SmartIrrigation;
