import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Navigation from '../components/Navigation';
import {
    Map, ArrowLeft, Cpu, Droplets, Zap, MapPin,
    Layers, Sprout, CheckCircle2, Shield
} from 'lucide-react';

const FarmMapPage = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [selectedZone, setSelectedZone] = useState('zone_a');

    const zones = [
        {
            id: 'zone_a',
            name: 'North Plot (Zone A - Paddy CO 51)',
            area: '1.8 Acres',
            crop: 'Paddy',
            stage: 'Vegetative Growth',
            soilMoisture: '46%',
            sensorNode: 'Node #1 (COM9 Master)',
            pumpConnected: 'Pump Alpha (Active)',
            color: 'bg-green-600'
        },
        {
            id: 'zone_b',
            name: 'South Plot (Zone B - Pulses / Fallow)',
            area: '1.7 Acres',
            crop: 'Black Gram',
            stage: 'Flowering Stage',
            soilMoisture: '42%',
            sensorNode: 'Node #2 (Sub-node)',
            pumpConnected: 'Pump Beta (Standby)',
            color: 'bg-emerald-600'
        }
    ];

    const activeZone = zones.find(z => z.id === selectedZone);

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="Farm Field & Sensor Map" />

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
                            <Map className="text-mitron-green" />
                            Farm Field Zones, Sensors & Irrigation Layout
                        </h1>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Visual Interactive Map Layout (Requirement 26) */}
                    <div className="lg:col-span-8 bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                        <div className="flex justify-between items-center text-xs text-gray-500">
                            <span className="font-bold flex items-center gap-1"><MapPin size={14} className="text-red-500" /> Alanganallur, Madurai (Survey No: 142/3B)</span>
                            <span>Scale: 1:500 (3.5 Total Acres)</span>
                        </div>

                        {/* Interactive Farm Boundary Schematic */}
                        <div className="relative w-full h-80 bg-gradient-to-br from-green-100 to-green-200 dark:from-green-950/40 dark:to-green-900/30 rounded-2xl border-4 border-dashed border-green-400/60 p-4 flex flex-col justify-between overflow-hidden">
                            {/* Irrigation Canal Line at Top */}
                            <div className="bg-blue-400/70 text-white text-[10px] font-bold py-1 px-3 rounded-full w-fit flex items-center gap-1">
                                <Droplets size={12} /> Main Irrigation Supply Canal (North Boundary)
                            </div>

                            <div className="grid grid-cols-2 gap-4 h-52">
                                {/* Zone A Field Tile */}
                                <div
                                    onClick={() => setSelectedZone('zone_a')}
                                    className={`rounded-2xl p-4 cursor-pointer transition border-2 flex flex-col justify-between ${
                                        selectedZone === 'zone_a'
                                            ? 'bg-green-700/80 border-white text-white shadow-lg'
                                            : 'bg-green-600/60 border-green-500 text-white hover:bg-green-600/70'
                                    }`}
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <span className="text-[10px] font-bold uppercase bg-white/20 px-2 py-0.5 rounded-md">Zone A</span>
                                            <h4 className="font-extrabold text-sm mt-1">Paddy (CO 51)</h4>
                                        </div>
                                        <div className="p-1.5 bg-white/20 rounded-full">
                                            <Cpu size={16} />
                                        </div>
                                    </div>
                                    <div className="text-[11px] space-y-0.5">
                                        <p>Moisture: 46% (Optimal)</p>
                                        <p>Sensor Node #1 (COM9)</p>
                                    </div>
                                </div>

                                {/* Zone B Field Tile */}
                                <div
                                    onClick={() => setSelectedZone('zone_b')}
                                    className={`rounded-2xl p-4 cursor-pointer transition border-2 flex flex-col justify-between ${
                                        selectedZone === 'zone_b'
                                            ? 'bg-emerald-700/80 border-white text-white shadow-lg'
                                            : 'bg-emerald-600/60 border-emerald-500 text-white hover:bg-emerald-600/70'
                                    }`}
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <span className="text-[10px] font-bold uppercase bg-white/20 px-2 py-0.5 rounded-md">Zone B</span>
                                            <h4 className="font-extrabold text-sm mt-1">Black Gram (VBN 8)</h4>
                                        </div>
                                        <div className="p-1.5 bg-white/20 rounded-full">
                                            <Zap size={16} />
                                        </div>
                                    </div>
                                    <div className="text-[11px] space-y-0.5">
                                        <p>Moisture: 42%</p>
                                        <p>Secondary Drip Line</p>
                                    </div>
                                </div>
                            </div>

                            {/* Pump Station Indicator at South Boundary */}
                            <div className="flex justify-between items-center text-[10px] font-bold text-gray-600 dark:text-gray-300 pt-1">
                                <span className="bg-blue-600 text-white px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                    <Zap size={10} /> Submersible Pump Station
                                </span>
                                <span>Solar Inverter & Field Gateway COM9</span>
                            </div>
                        </div>
                    </div>

                    {/* Zone Details Sidebar */}
                    <div className="lg:col-span-4 bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                        <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                            <Layers size={18} className="text-mitron-green" />
                            Selected Zone Details
                        </h3>

                        {activeZone && (
                            <div className="space-y-3 text-xs">
                                <div className="p-3 bg-gray-50 dark:bg-gray-700/40 rounded-xl space-y-1">
                                    <span className="text-gray-400 block font-bold">Plot Identifier</span>
                                    <span className="font-bold text-gray-900 dark:text-white text-sm">{activeZone.name}</span>
                                    <span className="text-gray-500 dark:text-gray-400 block">Land Area: {activeZone.area}</span>
                                </div>

                                <div className="p-3 bg-gray-50 dark:bg-gray-700/40 rounded-xl space-y-1">
                                    <span className="text-gray-400 block font-bold">Crop & Growth Stage</span>
                                    <span className="font-bold text-gray-900 dark:text-white">{activeZone.crop} • {activeZone.stage}</span>
                                </div>

                                <div className="p-3 bg-gray-50 dark:bg-gray-700/40 rounded-xl space-y-1">
                                    <span className="text-gray-400 block font-bold">IoT Telemetry Hardware</span>
                                    <span className="font-bold text-mitron-green">{activeZone.sensorNode}</span>
                                    <span className="text-gray-500 dark:text-gray-400 block">Soil Moisture: {activeZone.soilMoisture}</span>
                                </div>

                                <div className="p-3 bg-gray-50 dark:bg-gray-700/40 rounded-xl space-y-1">
                                    <span className="text-gray-400 block font-bold">Irrigation Source</span>
                                    <span className="font-bold text-blue-600 dark:text-blue-400">{activeZone.pumpConnected}</span>
                                </div>
                            </div>
                        )}

                        <button
                            onClick={() => navigate('/smart-irrigation')}
                            className="w-full py-2.5 bg-mitron-green text-white font-bold rounded-xl text-xs hover:bg-mitron-dark transition text-center"
                        >
                            Open Smart Irrigation Console →
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FarmMapPage;
