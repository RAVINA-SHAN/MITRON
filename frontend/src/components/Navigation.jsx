import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import {
    Sprout, Calendar, Droplets, Settings, Bell, Menu, X, Home,
    Activity, Cpu, ShieldAlert, Bug, Leaf, CloudSun, TrendingUp,
    DollarSign, FileText, Map, User, BarChart2, Radio, Award,
    Search, ExternalLink, ChevronRight
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';

export const NAVIGATION_MODULES = [
    { id: 'dashboard', name: 'Dashboard', path: '/dashboard', icon: Home, category: 'Core' },
    { id: 'my-farm', name: 'My Farm & Overview', path: '/my-farm', icon: Sprout, category: 'Farm Management' },
    { id: 'soil-health', name: 'Soil Health & Nutrients', path: '/soil-health', icon: Activity, category: 'Agronomy' },
    { id: 'iot-sensors', name: 'IoT Sensors (Live COM9)', path: '/iot-sensors', icon: Cpu, category: 'Hardware' },
    { id: 'recommended-crops', name: 'Crop Recommendation (ML)', path: '/recommended-crops', icon: Sprout, category: 'Agronomy' },
    { id: 'crop-varieties', name: 'Crop Varieties', path: '/crop-varieties', icon: Sprout, category: 'Agronomy' },
    { id: 'my-crops', name: 'My Crops', path: '/my-crops', icon: Leaf, category: 'Farm Management' },
    { id: 'crop-details', name: 'Crop Details', path: '/crop-details', icon: FileText, category: 'Agronomy' },
    { id: 'crop-cycle', name: 'Start Crop Cycle', path: '/crop-cycle', icon: Calendar, category: 'Crop Operations' },
    { id: 'crop-calendar', name: 'Crop Calendar (11 Stages)', path: '/crop-calendar', icon: Calendar, category: 'Crop Operations' },
    { id: 'smart-irrigation', name: 'Smart Irrigation & Pump', path: '/smart-irrigation', icon: Droplets, category: 'Hardware' },
    { id: 'disease-detection', name: 'Disease Detection (AI Vision)', path: '/disease-detection', icon: ShieldAlert, category: 'Plant Protection' },
    { id: 'pest-management', name: 'Pest Management', path: '/pest-management', icon: Bug, category: 'Plant Protection' },
    { id: 'fertilizer-recommendation', name: 'Fertilizer Recommendation', path: '/fertilizer-recommendation', icon: Leaf, category: 'Agronomy' },
    { id: 'weather', name: 'Weather & Forecast', path: '/weather', icon: CloudSun, category: 'Intelligence' },
    { id: 'market', name: 'Market Prices & Mandis', path: '/market', icon: TrendingUp, category: 'Intelligence' },
    { id: 'farm-economics', name: 'Farm Economics & ROI', path: '/farm-economics', icon: DollarSign, category: 'Economics' },
    { id: 'schemes', name: 'Government Schemes', path: '/schemes', icon: Award, category: 'Schemes & Benefits' },
    { id: 'ai-assistant', name: 'AI Farming Assistant & RAG', path: '/ai-assistant', icon: Radio, category: 'Intelligence' },
    { id: 'notifications', name: 'Notification Center', path: '/notifications', icon: Bell, category: 'Core' },
    { id: 'analytics', name: 'Farm Analytics & Trends', path: '/analytics', icon: BarChart2, category: 'Intelligence' },
    { id: 'farm-history', name: 'Farm History & Comparison', path: '/farm-history', icon: Activity, category: 'Farm Management' },
    { id: 'farm-map', name: 'Farm Field & Sensor Map', path: '/farm-map', icon: Map, category: 'Hardware' },
    { id: 'reports', name: 'Download Farm Reports', path: '/reports', icon: FileText, category: 'Economics' },
    { id: 'profile', name: 'Farmer Profile', path: '/profile', icon: User, category: 'Profile' },
    { id: 'settings', name: 'Settings & Language', path: '/settings', icon: Settings, category: 'Profile' },
    { id: 'admin', name: 'Admin Dashboard', path: '/admin', icon: Award, category: 'Administration' }
];

const Navigation = ({ title, showBack = false }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useLanguage();
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [unreadCount, setUnreadCount] = useState(3);

    useEffect(() => {
        // Fetch unread notification count
        const storedProfile = sessionStorage.getItem('userProfile');
        if (storedProfile) {
            try {
                const profile = JSON.parse(storedProfile);
                fetch(`/api/notifications/${profile.mobile || 'guest_farmer'}`)
                    .then(res => res.json())
                    .then(data => {
                        if (Array.isArray(data)) {
                            const unread = data.filter(n => !n.read).length;
                            setUnreadCount(unread);
                        }
                    })
                    .catch(() => {});
            } catch (e) {}
        }
    }, []);

    const filteredModules = NAVIGATION_MODULES.filter(m =>
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <>
            {/* Top Bar preserving VAYON green theme */}
            <header className="bg-mitron-green text-white px-4 py-3 sticky top-0 z-40 flex justify-between items-center shadow-md">
                <div className="flex items-center gap-2 md:gap-3">
                    <button
                        onClick={() => setDrawerOpen(true)}
                        className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 transition focus:outline-none"
                        title="Open Modules Menu"
                    >
                        <Menu size={22} />
                    </button>
                    <div
                        onClick={() => navigate('/dashboard')}
                        className="cursor-pointer flex items-center gap-1.5"
                    >
                        <Sprout className="text-green-300 h-6 w-6" />
                        <span className="text-xl md:text-2xl font-bold tracking-tight">VAYON</span>
                    </div>
                    {title && (
                        <span className="hidden sm:inline text-xs bg-white/20 px-2 py-0.5 rounded-full text-green-100 font-medium">
                            {title}
                        </span>
                    )}
                </div>

                {/* Right Actions */}
                <div className="flex space-x-2 md:space-x-3 items-center">
                    <button
                        onClick={() => navigate('/crop-calendar')}
                        className="text-xs md:text-sm font-bold bg-white text-mitron-green px-2.5 md:px-3 py-1 rounded-full flex items-center gap-1 hover:bg-green-50 transition shadow-sm"
                    >
                        <Calendar size={14} />
                        <span className="hidden sm:inline">{t('calendar')}</span>
                    </button>

                    <button
                        onClick={() => navigate('/schemes')}
                        className="text-xs md:text-sm font-bold bg-white text-mitron-green px-2.5 md:px-3 py-1 rounded-full flex items-center gap-1 hover:bg-green-50 transition shadow-sm"
                    >
                        <span className="hidden sm:inline">{t('schemes')}</span>
                        <span className="sm:hidden font-bold">₹</span>
                    </button>

                    <button
                        onClick={() => navigate('/notifications')}
                        className="relative p-1.5 bg-white/20 hover:bg-white/30 rounded-full transition"
                        title="Notifications"
                    >
                        <Bell size={18} />
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                                {unreadCount}
                            </span>
                        )}
                    </button>

                    <ThemeToggle />

                    <button
                        onClick={() => navigate('/settings')}
                        className="text-lg p-1.5 bg-white/20 rounded-full hover:bg-white/30 transition"
                        title="Settings"
                    >
                        ⚙️
                    </button>
                </div>
            </header>

            {/* Slide-out Navigation Drawer for all 26 Modules */}
            {drawerOpen && (
                <div className="fixed inset-0 z-50 flex animate-fade-in">
                    {/* Backdrop */}
                    <div
                        onClick={() => setDrawerOpen(false)}
                        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
                    />

                    {/* Drawer Content */}
                    <div className="relative bg-white dark:bg-gray-900 w-80 md:w-96 max-w-[85vw] h-full shadow-2xl flex flex-col z-10 border-r border-gray-200 dark:border-gray-800">
                        {/* Drawer Header */}
                        <div className="p-4 bg-mitron-green text-white flex justify-between items-center shadow-sm">
                            <div className="flex items-center gap-2">
                                <Sprout className="text-green-300" size={24} />
                                <div>
                                    <h2 className="font-bold text-lg leading-tight">VAYON Agriculture</h2>
                                    <p className="text-[11px] text-green-100">Smart & Sustainable Farming Platform</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setDrawerOpen(false)}
                                className="p-1.5 bg-white/20 rounded-full hover:bg-white/30 transition"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Search Filter */}
                        <div className="p-3 border-b border-gray-100 dark:border-gray-800">
                            <div className="relative">
                                <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                                <input
                                    type="text"
                                    placeholder="Search 26 agriculture modules..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-9 pr-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-lg border border-transparent focus:border-mitron-green outline-none"
                                />
                            </div>
                        </div>

                        {/* Module Links List */}
                        <div className="flex-1 overflow-y-auto p-3 space-y-1">
                            {filteredModules.map((item) => {
                                const IconComponent = item.icon;
                                const isActive = location.pathname === item.path;
                                return (
                                    <button
                                        key={item.id}
                                        onClick={() => {
                                            navigate(item.path);
                                            setDrawerOpen(false);
                                        }}
                                        className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all ${
                                            isActive
                                                ? 'bg-green-100 text-mitron-dark dark:bg-green-950 dark:text-green-300 font-bold'
                                                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3 truncate">
                                            <div className={`p-1.5 rounded-lg ${isActive ? 'bg-mitron-green text-white' : 'bg-gray-100 dark:bg-gray-800 text-mitron-green dark:text-green-400'}`}>
                                                <IconComponent size={18} />
                                            </div>
                                            <div className="truncate">
                                                <span className="text-sm block truncate">{item.name}</span>
                                                <span className="text-[10px] text-gray-400 dark:text-gray-500 block uppercase font-medium">{item.category}</span>
                                            </div>
                                        </div>
                                        <ChevronRight size={16} className="text-gray-400 shrink-0" />
                                    </button>
                                );
                            })}
                        </div>

                        {/* Footer in Drawer */}
                        <div className="p-3 bg-gray-50 dark:bg-gray-800/60 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                            <span>IoT Sensor COM9: Online</span>
                            <span className="font-semibold text-mitron-green dark:text-green-400">v2.4 Pro</span>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Navigation;
