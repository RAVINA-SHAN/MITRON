import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Navigation from '../components/Navigation';
import {
    FileText, ArrowLeft, Download, Printer, RefreshCw, CheckCircle2,
    Sprout, MapPin, Activity, Droplets, DollarSign, Sparkles
} from 'lucide-react';

const ReportsPage = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [report, setReport] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchReport = async () => {
        setIsLoading(true);
        const stored = sessionStorage.getItem('userProfile');
        let mobile = 'guest_farmer';
        if (stored) {
            try { mobile = JSON.parse(stored).mobile || 'guest_farmer'; } catch (e) {}
        }

        try {
            const res = await fetch(`/api/reports/farm-report/${mobile}`);
            if (res.ok) {
                const data = await res.json();
                setReport(data);
            }
        } catch (e) {
            console.error("Report fetch error", e);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchReport();
    }, []);

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="Farm Audit & Reports" />

            <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6">
                {/* Header Actions */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 print:hidden">
                    <div>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="text-xs font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1 hover:text-mitron-green mb-1"
                        >
                            <ArrowLeft size={14} /> Back to Dashboard
                        </button>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <FileText className="text-mitron-green" />
                            Comprehensive Farm Operations Audit Report
                        </h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={handlePrint}
                            className="px-4 py-2 bg-mitron-green hover:bg-mitron-dark text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition"
                        >
                            <Printer size={15} /> Print / Save PDF
                        </button>
                    </div>
                </div>

                {isLoading ? (
                    <div className="py-20 text-center text-mitron-green font-bold">
                        Generating comprehensive farm report...
                    </div>
                ) : report ? (
                    <div className="bg-white text-gray-900 p-8 md:p-10 rounded-3xl shadow-lg border border-gray-200 space-y-8 print:shadow-none print:border-none print:p-0">
                        {/* Report Letterhead */}
                        <div className="flex justify-between items-start border-b pb-6 border-gray-200">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <Sprout size={28} className="text-mitron-green" />
                                    <span className="text-2xl font-black text-mitron-dark tracking-tight">VAYON SMART AGRICULTURE</span>
                                </div>
                                <p className="text-xs text-gray-500">Autonomous Agricultural & Agronomic Intelligence Platform</p>
                                <span className="text-xs text-gray-400 block pt-1">Report Reference: <strong>{report.reportId}</strong></span>
                            </div>
                            <div className="text-right text-xs space-y-1">
                                <span className="bg-green-100 text-mitron-dark font-bold px-3 py-1 rounded-full inline-block">
                                    Official Audit
                                </span>
                                <p className="text-gray-500 pt-1">{report.generatedDate}</p>
                            </div>
                        </div>

                        {/* Section 1: Farmer & Land Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-5 rounded-2xl">
                            <div>
                                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Farmer Profile</h3>
                                <p className="text-sm font-bold">{report.farmer.name}</p>
                                <p className="text-xs text-gray-600">Mobile: {report.farmer.mobile}</p>
                                <p className="text-xs text-gray-600">Location: {report.farmer.village}, {report.farmer.taluk}, {report.farmer.district}, {report.farmer.state}</p>
                            </div>
                            <div>
                                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Holding & Landholding</h3>
                                <p className="text-xs text-gray-600">Total Cultivable Area: <strong>{report.farmDetails.totalArea}</strong></p>
                                <p className="text-xs text-gray-600">Soil Classification: <strong>{report.farmDetails.soilType}</strong></p>
                                <p className="text-xs text-gray-600">Irrigation Infrastructure: <strong>{report.farmDetails.irrigationType}</strong></p>
                                <p className="text-xs text-gray-600">IoT Sensor Node: <strong>{report.farmDetails.sensorNodeStatus}</strong></p>
                            </div>
                        </div>

                        {/* Section 2: Active Crop & Growth Metrics */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider flex items-center gap-2">
                                <Sprout size={16} className="text-mitron-green" />
                                Active Crop Cycle Progress
                            </h3>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-green-50/50 p-4 rounded-2xl border border-green-100">
                                <div>
                                    <span className="text-gray-400 block font-semibold">Crop & Variety</span>
                                    <span className="font-bold text-gray-900 text-sm">{report.activeCropCycle.crop} ({report.activeCropCycle.variety})</span>
                                </div>
                                <div>
                                    <span className="text-gray-400 block font-semibold">Sowing Date</span>
                                    <span className="font-bold text-gray-900">{report.activeCropCycle.sowingDate}</span>
                                </div>
                                <div>
                                    <span className="text-gray-400 block font-semibold">Anticipated Harvest</span>
                                    <span className="font-bold text-gray-900">{report.activeCropCycle.harvestDate}</span>
                                </div>
                                <div>
                                    <span className="text-gray-400 block font-semibold">Current Stage</span>
                                    <span className="font-bold text-mitron-green">{report.activeCropCycle.currentStage}</span>
                                </div>
                            </div>
                        </div>

                        {/* Section 3: Soil Health & Nutrient Telemetry */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider flex items-center gap-2">
                                <Activity size={16} className="text-blue-500" />
                                Soil Chemical & Biological Health Audit
                            </h3>
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs text-center">
                                <div className="p-3 border rounded-xl">
                                    <span className="text-gray-400 block">Health Index</span>
                                    <span className="font-bold text-green-700 text-sm">{report.soilHealth.healthScore}</span>
                                </div>
                                <div className="p-3 border rounded-xl">
                                    <span className="text-gray-400 block">Soil pH</span>
                                    <span className="font-bold text-gray-800 text-sm">{report.soilHealth.pH}</span>
                                </div>
                                <div className="p-3 border rounded-xl">
                                    <span className="text-gray-400 block">Available N</span>
                                    <span className="font-bold text-gray-800 text-sm">{report.soilHealth.nitrogen}</span>
                                </div>
                                <div className="p-3 border rounded-xl">
                                    <span className="text-gray-400 block">Available P</span>
                                    <span className="font-bold text-gray-800 text-sm">{report.soilHealth.phosphorus}</span>
                                </div>
                                <div className="p-3 border rounded-xl">
                                    <span className="text-gray-400 block">Available K</span>
                                    <span className="font-bold text-gray-800 text-sm">{report.soilHealth.potassium}</span>
                                </div>
                            </div>
                            <p className="text-xs text-gray-600 bg-gray-50 p-3 rounded-xl italic">
                                <strong>Soil Note:</strong> {report.soilHealth.recommendation}
                            </p>
                        </div>

                        {/* Section 4: Irrigation & Financial Audit */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="p-4 border rounded-2xl space-y-2 text-xs">
                                <h4 className="font-bold text-blue-600 flex items-center gap-1">
                                    <Droplets size={14} /> Irrigation Telemetry Log
                                </h4>
                                <p>Operational Mode: <strong>{report.irrigationAudit.mode}</strong></p>
                                <p>Storage Water Level: <strong>{report.irrigationAudit.waterLevel}</strong></p>
                                <p>Weekly Volume Consumed: <strong>{report.irrigationAudit.weeklyWaterConsumed}</strong></p>
                            </div>

                            <div className="p-4 border rounded-2xl space-y-2 text-xs">
                                <h4 className="font-bold text-green-600 flex items-center gap-1">
                                    <DollarSign size={14} /> Season Financial Summary
                                </h4>
                                <p>Total Expenses: <strong>{report.cropEconomics.totalExpenses}</strong></p>
                                <p>Expected Revenue: <strong>{report.cropEconomics.expectedRevenue}</strong></p>
                                <p>Estimated Net Profit: <strong>{report.cropEconomics.netProfit}</strong></p>
                            </div>
                        </div>

                        {/* Section 5: AI Agronomic Summary */}
                        <div className="p-4 bg-green-50 rounded-2xl border border-green-200 text-xs space-y-1">
                            <h4 className="font-bold text-mitron-dark flex items-center gap-1.5">
                                <Sparkles size={14} /> VAYON AI Agronomic Summary & Advisory
                            </h4>
                            <p className="text-gray-700 leading-relaxed">
                                {report.aiAgronomicSummary}
                            </p>
                        </div>

                        {/* Verification Sign-off */}
                        <div className="pt-6 border-t border-gray-200 flex justify-between items-center text-[11px] text-gray-400">
                            <span>VAYON Agricultural Platform — Certified Digital Crop Audit</span>
                            <span>Authorized by District KVK Extension Liaison</span>
                        </div>
                    </div>
                ) : null}
            </div>
        </div>
    );
};

export default ReportsPage;
