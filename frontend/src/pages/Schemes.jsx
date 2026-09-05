import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useVoice } from '../context/VoiceContext';
import { useLanguage } from '../context/LanguageContext';
import { DATA_SOURCES, getLastUpdated } from '../utils/dataSources';
import ThemeToggle from '../components/ThemeToggle';
import Navigation from '../components/Navigation';

const Schemes = () => {
    const navigate = useNavigate();
    const { speak } = useVoice();
    const { t } = useLanguage();

    const [schemes, setSchemes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchSchemes = async () => {
            try {
                const res = await fetch(`/api/schemes?category=${selectedCategory}`);
                const data = await res.json();
                if (data.schemes && data.schemes.length > 0) {
                    setSchemes(data.schemes);
                } else {
                    fallbackToStatic();
                }
            } catch (err) {
                console.warn('API unavailable, falling back to static sources:', err);
                fallbackToStatic();
            } finally {
                setLoading(false);
            }
        };

        fetchSchemes();
    }, [selectedCategory]);

    const fallbackToStatic = () => {
        const fallback = Object.entries(DATA_SOURCES).flatMap(([category, items]) =>
            Object.values(items).map(item => ({
                id: item.name.toLowerCase().replace(/\s+/g, '-'),
                title: item.name,
                category: category.toUpperCase(),
                subsidy_percent: 'Up to 50%',
                max_amount: 'Varies',
                eligibility: [item.eligibility || 'All small/marginal farmers'],
                official_portal: item.url,
                documents: ['Aadhaar', 'Land Records', 'Bank Passbook']
            }))
        );
        setSchemes(fallback);
    };

    const categories = ['ALL', 'IRRIGATION', 'FINANCIAL_SUPPORT', 'INSURANCE', 'MECHANIZATION', 'SOIL_HEALTH', 'CREDIT'];

    const filtered = schemes.filter(s => {
        const matchesSearch = (s.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (s.category || '').toLowerCase().includes(searchTerm.toLowerCase());
        return matchesSearch;
    });

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20 transition-colors">
            <Navigation activePath="/schemes" />

            <div className="max-w-7xl mx-auto px-4 py-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <span>🏛️</span> {t('governmentSchemes') || 'Government Agricultural Schemes'}
                        </h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Verified subsidies, financial support, and crop insurance portals
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <input
                            type="text"
                            placeholder="Search scheme name or type..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="p-2 border border-gray-200 dark:border-gray-700 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                    </div>
                </div>

                {/* Category Pills */}
                <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                                selectedCategory === cat
                                    ? 'bg-emerald-600 text-white shadow-sm'
                                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            {cat.replace('_', ' ')}
                        </button>
                    ))}
                </div>

                {/* Scheme Cards Grid */}
                {loading ? (
                    <div className="text-center py-12 text-gray-500">Loading verified agricultural schemes...</div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">No schemes found matching your criteria.</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filtered.map((item) => (
                            <div
                                key={item.id}
                                className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 flex flex-col justify-between hover:shadow-md transition"
                            >
                                <div>
                                    <div className="flex items-start justify-between gap-3 mb-3">
                                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                                            {item.category}
                                        </span>
                                        <button
                                            onClick={() => speak(`${item.title}. Subsidy: ${item.subsidy_percent}. Max assistance: ${item.max_amount}`)}
                                            className="text-gray-400 hover:text-emerald-600 text-lg"
                                            title="Listen"
                                        >
                                            🔊
                                        </button>
                                    </div>

                                    <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2 leading-snug">
                                        {item.title}
                                    </h3>

                                    <div className="grid grid-cols-2 gap-3 mb-4 bg-emerald-50/50 dark:bg-gray-900/50 p-3 rounded-xl border border-emerald-100 dark:border-gray-700">
                                        <div>
                                            <span className="text-xs text-gray-500 dark:text-gray-400 block">Subsidy Benefit</span>
                                            <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{item.subsidy_percent}</span>
                                        </div>
                                        <div>
                                            <span className="text-xs text-gray-500 dark:text-gray-400 block">Max Support</span>
                                            <span className="text-sm font-bold text-gray-900 dark:text-white">{item.max_amount}</span>
                                        </div>
                                    </div>

                                    <div className="space-y-2 mb-4">
                                        <div>
                                            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Eligibility:</span>
                                            <ul className="text-xs text-gray-600 dark:text-gray-300 list-disc list-inside mt-0.5 space-y-0.5">
                                                {item.eligibility?.map((el, i) => (
                                                    <li key={i}>{el}</li>
                                                ))}
                                            </ul>
                                        </div>
                                        {item.documents && item.documents.length > 0 && (
                                            <div>
                                                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Required Documents:</span>
                                                <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5">
                                                    {item.documents.join(', ')}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-gray-100 dark:border-gray-700/60 mt-2">
                                    <a
                                        href={item.official_portal}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition"
                                    >
                                        <span>Apply on Official Portal</span>
                                        <span className="text-xs">↗</span>
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Schemes;
