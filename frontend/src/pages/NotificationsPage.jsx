import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Navigation from '../components/Navigation';
import {
    Bell, ArrowLeft, CheckCircle2, AlertTriangle, Droplets,
    CloudRain, ShieldAlert, TestTube, Calendar, DollarSign,
    Filter, RefreshCw
} from 'lucide-react';

const NotificationsPage = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [notifications, setNotifications] = useState([]);
    const [filterType, setFilterType] = useState('ALL');
    const [isLoading, setIsLoading] = useState(true);

    const fetchNotifications = async () => {
        setIsLoading(true);
        const stored = sessionStorage.getItem('userProfile');
        let mobile = 'guest_farmer';
        if (stored) {
            try { mobile = JSON.parse(stored).mobile || 'guest_farmer'; } catch (e) {}
        }

        try {
            const res = await fetch(`/api/notifications/${mobile}`);
            if (res.ok) {
                const data = await res.json();
                setNotifications(data);
            }
        } catch (e) {
            console.error("Fetch notifications error", e);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const markAsRead = async (id) => {
        try {
            await fetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
            setNotifications(prev =>
                prev.map(n => n.id === id ? { ...n, read: true } : n)
            );
        } catch (e) {}
    };

    const types = ['ALL', 'IRRIGATION', 'WEATHER', 'DISEASE', 'FERTILIZER', 'CROP_CALENDAR', 'MARKET', 'HARVEST'];

    const filtered = notifications.filter(n => {
        if (filterType === 'ALL') return true;
        return n.type === filterType;
    });

    const getIconForType = (type) => {
        switch (type) {
            case 'IRRIGATION': return <Droplets className="text-blue-500" size={18} />;
            case 'WEATHER': return <CloudRain className="text-cyan-500" size={18} />;
            case 'DISEASE': return <ShieldAlert className="text-red-500" size={18} />;
            case 'FERTILIZER': return <TestTube className="text-green-500" size={18} />;
            case 'CROP_CALENDAR': return <Calendar className="text-mitron-green" size={18} />;
            case 'MARKET': return <DollarSign className="text-purple-500" size={18} />;
            default: return <Bell className="text-gray-500" size={18} />;
        }
    };

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="Notification Center" />

            <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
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
                            <Bell className="text-mitron-green" />
                            Farm Alerts & Notification Feed
                        </h1>
                    </div>

                    <button
                        onClick={fetchNotifications}
                        className="px-3 py-1.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold flex items-center gap-1.5"
                    >
                        <RefreshCw size={14} /> Refresh
                    </button>
                </div>

                {/* Filter Bar */}
                <div className="flex gap-2 overflow-x-auto pb-1">
                    {types.map((t) => (
                        <button
                            key={t}
                            onClick={() => setFilterType(t)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                                filterType === t
                                    ? 'bg-mitron-green text-white shadow-xs'
                                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            {t.replace('_', ' ')}
                        </button>
                    ))}
                </div>

                {/* Notifications List */}
                {isLoading ? (
                    <div className="py-20 text-center text-mitron-green font-bold">
                        Loading notifications...
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="py-20 text-center text-gray-400">
                        No notifications found for this category.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {filtered.map((note) => (
                            <div
                                key={note.id}
                                className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                                    note.read
                                        ? 'bg-white/70 dark:bg-gray-800/70 border-gray-100 dark:border-gray-800 opacity-80'
                                        : 'bg-white dark:bg-gray-800 border-green-200 dark:border-green-900/60 shadow-sm'
                                }`}
                            >
                                <div className="flex items-start gap-3">
                                    <div className="p-2.5 bg-gray-50 dark:bg-gray-700/50 rounded-xl mt-0.5">
                                        {getIconForType(note.type)}
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <h3 className={`text-sm font-bold ${note.read ? 'text-gray-700 dark:text-gray-300' : 'text-gray-900 dark:text-white'}`}>
                                                {note.title}
                                            </h3>
                                            {!note.read && (
                                                <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                                            {note.message}
                                        </p>
                                        <span className="text-[10px] text-gray-400 block pt-1">
                                            {new Date(note.createdAt).toLocaleString()}
                                        </span>
                                    </div>
                                </div>

                                {!note.read && (
                                    <button
                                        onClick={() => markAsRead(note.id)}
                                        className="text-xs text-mitron-green dark:text-green-400 font-bold hover:underline whitespace-nowrap"
                                    >
                                        Mark as read
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default NotificationsPage;
