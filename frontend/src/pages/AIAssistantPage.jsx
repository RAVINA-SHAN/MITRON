import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Navigation from '../components/Navigation';
import {
    Radio, Send, Mic, MicOff, Volume2, ArrowLeft, RefreshCw,
    Sparkles, BookOpen, Paperclip, Bot, User, CheckCircle2
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const AIAssistantPage = () => {
    const navigate = useNavigate();
    const { language, setLanguage, t } = useLanguage();
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);

    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: `🌾 **Vanakkam / Namaste! I am VAYON**, your Multilingual Generative AI Agricultural Companion.\n\nI am grounded in your live IoT sensor readings (COM9), your soil analysis, and verified ICAR / TNAU agronomic extension records.\n\nAsk me questions like:\n- *"When should I irrigate my paddy?"*\n- *"What split fertilizer dose is due for vegetative stage?"*\n- *"What is the market price trend for my crop?"*\n- *"Why are my leaves developing brown spots?"*`
        }
    ]);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);
    const [ragDocuments, setRagDocuments] = useState([]);

    // Voice recognition ref
    const recognitionRef = useRef(null);

    useEffect(() => {
        // Fetch RAG knowledge documents
        fetch('/api/rag/documents')
            .then(res => res.json())
            .then(data => setRagDocuments(data))
            .catch(() => {});

        // Speech recognition setup
        if (typeof window !== 'undefined') {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (SpeechRecognition) {
                recognitionRef.current = new SpeechRecognition();
                recognitionRef.current.continuous = false;
                recognitionRef.current.interimResults = false;
                recognitionRef.current.lang = language === 'ta' ? 'ta-IN' : language === 'hi' ? 'hi-IN' : 'en-US';

                recognitionRef.current.onresult = (event) => {
                    const transcript = event.results[0][0].transcript;
                    setInputText(transcript);
                    setIsListening(false);
                };

                recognitionRef.current.onerror = () => setIsListening(false);
                recognitionRef.current.onend = () => setIsListening(false);
            }
        }
    }, [language]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const toggleListening = () => {
        if (!recognitionRef.current) {
            alert("Speech recognition is not supported in this browser. Please use Google Chrome or Edge.");
            return;
        }
        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        } else {
            setIsListening(true);
            recognitionRef.current.start();
        }
    };

    const handleSend = async (e) => {
        if (e) e.preventDefault();
        if (!inputText.trim() && !imagePreview) return;

        const userMsg = inputText.trim();
        const userImg = imagePreview;

        setMessages(prev => [...prev, { role: 'user', content: userMsg || "[Uploaded Crop Leaf Photo]" }]);
        setInputText('');
        setImagePreview(null);
        setIsLoading(true);

        const stored = sessionStorage.getItem('userProfile');
        let profile = {};
        if (stored) {
            try { profile = JSON.parse(stored); } catch (err) {}
        }

        try {
            // First attempt RAG grounded query
            const res = await fetch('/api/rag/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    query: userMsg,
                    language,
                    userContext: {
                        location: `${profile.district || 'Madurai'}, ${profile.state || 'Tamil Nadu'}`,
                        currentCrop: profile.farming?.primaryCrop || 'Paddy (CO 51)',
                        soilPh: 6.8
                    }
                })
            });

            if (res.ok) {
                const data = await res.json();
                setMessages(prev => [...prev, {
                    role: 'assistant',
                    content: data.answer,
                    sources: data.sources
                }]);
            } else {
                // Fallback to general chat endpoint
                const fallbackRes = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        userId: profile.mobile || 'guest_farmer',
                        message: userMsg,
                        language,
                        image: userImg
                    })
                });
                const fData = await fallbackRes.json();
                setMessages(prev => [...prev, { role: 'assistant', content: fData.reply }]);
            }
        } catch (e) {
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: "⚠️ Network connection interrupted. Please verify your internet or try again."
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const playTTS = async (text) => {
        try {
            // Clean markdown tokens before speech
            const cleanText = text.replace(/[*_#`[\]()]/g, '');
            const audio = new Audio(`/api/chat/tts?text=${encodeURIComponent(cleanText.slice(0, 250))}&lang=${language}`);
            audio.play();
        } catch (e) {
            console.error("TTS playback error", e);
        }
    };

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="VAYON AI Farming Assistant & RAG" />

            <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-4">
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
                            <Radio className="text-mitron-green" />
                            Multilingual Generative AI Farming Companion
                        </h1>
                    </div>

                    {/* Language Switcher */}
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400 font-bold">Language:</span>
                        <select
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            className="p-1.5 bg-white dark:bg-gray-800 text-xs font-bold border border-gray-200 dark:border-gray-700 rounded-xl outline-none"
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

                {/* Main Chat Box */}
                <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col h-[68vh] overflow-hidden">
                    {/* Messages Scroll Area */}
                    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
                        {messages.map((msg, idx) => (
                            <div
                                key={idx}
                                className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                {msg.role === 'assistant' && (
                                    <div className="w-8 h-8 rounded-full bg-mitron-green text-white flex items-center justify-center shrink-0 mt-1 shadow-sm">
                                        <Bot size={18} />
                                    </div>
                                )}

                                <div className={`p-4 rounded-2xl max-w-2xl text-xs md:text-sm leading-relaxed ${
                                    msg.role === 'user'
                                        ? 'bg-mitron-green text-white rounded-tr-xs'
                                        : 'bg-gray-50 dark:bg-gray-700/60 text-gray-800 dark:text-gray-100 rounded-tl-xs border border-gray-100 dark:border-gray-700 shadow-xs'
                                }`}>
                                    <div className="prose dark:prose-invert max-w-none prose-sm">
                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                            {msg.content}
                                        </ReactMarkdown>
                                    </div>

                                    {/* RAG Source Citations */}
                                    {msg.sources && msg.sources.length > 0 && (
                                        <div className="mt-3 pt-2 border-t border-gray-200 dark:border-gray-600/60 flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-gray-300">
                                            <BookOpen size={12} className="text-mitron-green" />
                                            <span><strong>Verified Grounding:</strong> {msg.sources.join(', ')}</span>
                                        </div>
                                    )}

                                    {msg.role === 'assistant' && (
                                        <button
                                            onClick={() => playTTS(msg.content)}
                                            className="mt-2 text-[11px] text-mitron-green dark:text-green-400 font-bold flex items-center gap-1 hover:underline"
                                        >
                                            <Volume2 size={13} /> Listen in Audio
                                        </button>
                                    )}
                                </div>

                                {msg.role === 'user' && (
                                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 mt-1 shadow-sm">
                                        <User size={18} />
                                    </div>
                                )}
                            </div>
                        ))}

                        {isLoading && (
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-mitron-green text-white flex items-center justify-center shrink-0">
                                    <Bot size={18} />
                                </div>
                                <div className="p-3 bg-gray-50 dark:bg-gray-700/60 rounded-2xl text-xs text-gray-500 animate-pulse flex items-center gap-2">
                                    <Sparkles size={14} className="text-mitron-green" />
                                    Consulting agronomic knowledge base & sensors...
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Image Preview Thumb */}
                    {imagePreview && (
                        <div className="px-4 py-2 bg-gray-50 dark:bg-gray-700/40 border-t border-gray-100 dark:border-gray-700 flex items-center gap-2">
                            <img src={imagePreview} alt="Preview" className="w-10 h-10 object-cover rounded-lg" />
                            <span className="text-xs text-gray-500">Image attached for plant pathology analysis</span>
                            <button onClick={() => setImagePreview(null)} className="ml-auto text-xs text-red-500 font-bold">Remove</button>
                        </div>
                    )}

                    {/* Chat Input Bar */}
                    <form onSubmit={handleSend} className="p-3 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 flex items-center gap-2">
                        <input
                            type="file"
                            ref={fileInputRef}
                            accept="image/*"
                            onChange={(e) => {
                                const file = e.target.files[0];
                                if (file) {
                                    const reader = new FileReader();
                                    reader.onload = () => setImagePreview(reader.result);
                                    reader.readAsDataURL(file);
                                }
                            }}
                            className="hidden"
                        />

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="p-2.5 text-gray-500 hover:text-mitron-green hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition"
                            title="Attach Crop Photo"
                        >
                            <Paperclip size={18} />
                        </button>

                        <button
                            type="button"
                            onClick={toggleListening}
                            className={`p-2.5 rounded-xl transition ${
                                isListening
                                    ? 'bg-red-500 text-white animate-pulse'
                                    : 'text-gray-500 hover:text-mitron-green hover:bg-gray-100 dark:hover:bg-gray-700'
                            }`}
                            title="Voice Input (Microphone)"
                        >
                            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                        </button>

                        <input
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder="Ask VAYON regarding irrigation, NPK, disease, weather..."
                            className="flex-1 px-4 py-2.5 text-xs md:text-sm bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600 text-gray-800 dark:text-white outline-none focus:border-mitron-green"
                        />

                        <button
                            type="submit"
                            disabled={isLoading || (!inputText.trim() && !imagePreview)}
                            className="p-2.5 bg-mitron-green hover:bg-mitron-dark text-white rounded-xl transition disabled:opacity-50"
                        >
                            <Send size={18} />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AIAssistantPage;
