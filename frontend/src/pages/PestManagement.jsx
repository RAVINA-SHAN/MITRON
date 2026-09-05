import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Navigation from '../components/Navigation';
import {
    Bug, ArrowLeft, ShieldAlert, Leaf, FlaskConical, Calendar,
    AlertTriangle, Search, CheckCircle2
} from 'lucide-react';

const PestManagement = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [pests, setPests] = useState([]);
    const [selectedCrop, setSelectedCrop] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetch('/api/disease/pests')
            .then(res => res.json())
            .then(data => {
                setPests(data);
                setIsLoading(false);
            })
            .catch(() => setIsLoading(false));
    }, []);

    const cropFilters = ['All', 'Rice', 'Maize', 'Cotton', 'Tomato', 'Mango'];

    const filteredPests = pests.filter(p => {
        const matchesCrop = selectedCrop === 'All' || p.crops.some(c => c.toLowerCase().includes(selectedCrop.toLowerCase()));
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.symptoms.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesCrop && matchesSearch;
    });

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="Integrated Pest Management (IPM)" />

            <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="text-xs font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1 hover:text-mitron-green mb-1"
                        >
                            <ArrowLeft size={14} /> Back to Dashboard
                        </button>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <Bug className="text-red-500" />
                            Pest Management & Monitoring Schedules
                        </h1>
                    </div>
                </div>

                {/* Filter & Search Bar */}
                <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row justify-between items-center gap-3">
                    {/* Crop Pills */}
                    <div className="flex gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                        {cropFilters.map((c) => (
                            <button
                                key={c}
                                onClick={() => setSelectedCrop(c)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                                    selectedCrop === c
                                        ? 'bg-mitron-green text-white shadow-xs'
                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'
                                }`}
                            >
                                {c}
                            </button>
                        ))}
                    </div>

                    {/* Search */}
                    <div className="relative w-full sm:w-64">
                        <Search size={15} className="absolute left-3 top-3 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search pests or symptoms..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600 text-gray-800 dark:text-gray-200 outline-none focus:border-mitron-green"
                        />
                    </div>
                </div>

                {/* Pests List */}
                {isLoading ? (
                    <div className="py-20 text-center text-mitron-green font-bold">
                        Loading pest management advisories...
                    </div>
                ) : filteredPests.length === 0 ? (
                    <div className="py-20 text-center text-gray-400">
                        No pests match your search criteria.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {filteredPests.map((pest) => (
                            <div
                                key={pest.id}
                                className="bg-white dark:bg-gray-800 rounded-3xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4 hover:shadow-md transition"
                            >
                                {/* Pest Header */}
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                                            {pest.name}
                                        </h3>
                                        <div className="flex gap-1.5 mt-1">
                                            {pest.crops.map((c) => (
                                                <span key={c} className="text-[10px] bg-green-50 text-mitron-dark dark:bg-green-950 dark:text-green-300 px-2 py-0.5 rounded-md font-bold">
                                                    {c}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                    <span className={`text-[10px] uppercase font-bold px-2.5 py-1 rounded-full ${
                                        pest.riskLevel === 'Severe'
                                            ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                    }`}>
                                        {pest.riskLevel} Risk
                                    </span>
                                </div>

                                {/* Symptoms */}
                                <div>
                                    <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Damage Symptoms</h4>
                                    <p className="text-xs text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/40 p-3 rounded-xl leading-relaxed">
                                        {pest.symptoms}
                                    </p>
                                </div>

                                {/* Organic vs Chemical */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                    <div className="bg-green-50/60 dark:bg-green-950/20 p-3 rounded-xl border border-green-200 dark:border-green-800/60">
                                        <h5 className="font-bold text-green-700 dark:text-green-400 flex items-center gap-1 mb-1">
                                            <Leaf size={13} /> Organic Control
                                        </h5>
                                        <p className="text-[11px] text-gray-600 dark:text-gray-300 leading-relaxed">
                                            {pest.organicManagement}
                                        </p>
                                    </div>
                                    <div className="bg-red-50/60 dark:bg-red-950/20 p-3 rounded-xl border border-red-200 dark:border-red-800/60">
                                        <h5 className="font-bold text-red-700 dark:text-red-400 flex items-center gap-1 mb-1">
                                            <FlaskConical size={13} /> Chemical Control
                                        </h5>
                                        <p className="text-[11px] text-gray-600 dark:text-gray-300 leading-relaxed">
                                            {pest.chemicalManagement}
                                        </p>
                                    </div>
                                </div>

                                {/* Monitoring Schedule & Prevention */}
                                <div className="pt-2 border-t border-gray-100 dark:border-gray-700 flex flex-col gap-1 text-[11px] text-gray-500 dark:text-gray-400">
                                    <div className="flex items-center gap-1">
                                        <Calendar size={13} className="text-blue-500" />
                                        <span><strong>Monitoring Schedule:</strong> {pest.monitoringSchedule}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <CheckCircle2 size={13} className="text-mitron-green" />
                                        <span><strong>Prevention:</strong> {pest.prevention}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PestManagement;
