import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Navigation from '../components/Navigation';
import {
    ShieldAlert, Upload, Camera, ArrowLeft, RefreshCw, CheckCircle2,
    AlertTriangle, Leaf, FlaskConical, Shield, Info, Bug
} from 'lucide-react';

const DiseaseDetection = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const fileInputRef = useRef(null);

    const [selectedCrop, setSelectedCrop] = useState('tomato');
    const [previewImage, setPreviewImage] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [diagnosisResult, setDiagnosisResult] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);

    const cropsList = [
        { id: 'tomato', name: 'Tomato' },
        { id: 'rice', name: 'Paddy / Rice' },
        { id: 'potato', name: 'Potato' },
        { id: 'cotton', name: 'Cotton' },
        { id: 'muskmelon', name: 'Muskmelon' },
        { id: 'mango', name: 'Mango' }
    ];

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            const reader = new FileReader();
            reader.onload = () => {
                setPreviewImage(reader.result);
            };
            reader.readAsDataURL(file);
            setDiagnosisResult(null);
            setErrorMessage(null);
        }
    };

    const handleAnalyze = async () => {
        if (!selectedFile && !previewImage) {
            setErrorMessage("Please upload or capture an image of the affected plant or leaf.");
            return;
        }

        setIsAnalyzing(true);
        setErrorMessage(null);

        const formData = new FormData();
        if (selectedFile) {
            formData.append('file', selectedFile);
        }
        if (previewImage) {
            formData.append('imageData', previewImage);
        }
        formData.append('crop', selectedCrop);

        try {
            const res = await fetch('/api/disease/detect', {
                method: 'POST',
                body: formData
            });

            const data = await res.json();
            if (res.ok && data.success) {
                setDiagnosisResult(data);
            } else {
                setErrorMessage(data.message || "Unable to confidently identify the disease. Please upload a clearer image or consult an agricultural expert.");
            }
        } catch (e) {
            setErrorMessage("Network error during disease diagnosis. Please try again.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div className="min-h-screen bg-mitron-light dark:bg-gray-900 pb-20 font-sans transition-colors duration-300">
            <Navigation title="Crop Disease Diagnosis" />

            <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6">
                {/* Back Link & Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="text-xs font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1 hover:text-mitron-green mb-1"
                        >
                            <ArrowLeft size={14} /> Back to Dashboard
                        </button>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <ShieldAlert className="text-red-500" />
                            AI Crop Disease Detection & Plant Clinic
                        </h1>
                    </div>
                    <button
                        onClick={() => navigate('/pest-management')}
                        className="px-3.5 py-1.5 bg-green-100 text-mitron-dark dark:bg-green-950 dark:text-green-300 font-bold text-xs rounded-xl flex items-center gap-1.5 hover:bg-green-200 transition"
                    >
                        <Bug size={14} /> Pest Management Guide →
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    {/* Left Column: Image Upload & Crop Select */}
                    <div className="md:col-span-5 space-y-4">
                        <div className="bg-white dark:bg-gray-800 rounded-3xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                            {/* Crop Selection */}
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                                    1. Select Crop Type
                                </label>
                                <select
                                    value={selectedCrop}
                                    onChange={(e) => setSelectedCrop(e.target.value)}
                                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white rounded-xl border border-gray-200 dark:border-gray-600 text-sm font-semibold outline-none focus:border-mitron-green"
                                >
                                    {cropsList.map((c) => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Image Upload Box */}
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                                    2. Upload Leaf or Stem Photo
                                </label>

                                <div
                                    onClick={() => fileInputRef.current?.click()}
                                    className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center min-h-[200px] ${
                                        previewImage
                                            ? 'border-mitron-green bg-green-50/20 dark:bg-green-950/20'
                                            : 'border-gray-300 dark:border-gray-600 hover:border-mitron-green bg-gray-50 dark:bg-gray-700/30'
                                    }`}
                                >
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handleFileChange}
                                        accept="image/*"
                                        className="hidden"
                                    />

                                    {previewImage ? (
                                        <div className="relative w-full">
                                            <img
                                                src={previewImage}
                                                alt="Crop Preview"
                                                className="w-full h-48 object-cover rounded-xl shadow-sm mx-auto"
                                            />
                                            <span className="mt-2 text-xs font-bold text-mitron-green block">
                                                Click to choose different image
                                            </span>
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            <div className="p-3 bg-green-100 text-mitron-green dark:bg-green-950 dark:text-green-400 rounded-full w-fit mx-auto">
                                                <Upload size={24} />
                                            </div>
                                            <p className="text-sm font-bold text-gray-700 dark:text-gray-200">
                                                Drag & Drop or Click to Upload
                                            </p>
                                            <p className="text-xs text-gray-400">
                                                PNG, JPG or WEBP (Max 10MB)
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Submit Button */}
                            <button
                                onClick={handleAnalyze}
                                disabled={isAnalyzing}
                                className="w-full py-3 bg-mitron-green hover:bg-mitron-dark text-white rounded-xl font-bold text-sm shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                {isAnalyzing ? (
                                    <>
                                        <RefreshCw size={16} className="animate-spin" />
                                        Analyzing Plant Pathology...
                                    </>
                                ) : (
                                    <>
                                        <ShieldAlert size={16} />
                                        Run AI Disease Diagnosis
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Right Column: Diagnosis Results */}
                    <div className="md:col-span-7 space-y-4">
                        {errorMessage && (
                            <div className="bg-amber-50 dark:bg-amber-950/40 border-l-4 border-amber-500 p-4 rounded-2xl flex items-start gap-3">
                                <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={20} />
                                <div>
                                    <h4 className="font-bold text-amber-800 dark:text-amber-300 text-sm">Diagnosis Notice</h4>
                                    <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5 leading-relaxed">
                                        {errorMessage}
                                    </p>
                                </div>
                            </div>
                        )}

                        {diagnosisResult ? (
                            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-5 animate-fade-in">
                                {/* Result Header */}
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-gray-100 dark:border-gray-700 gap-2">
                                    <div>
                                        <span className="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-wider">
                                            Identified Disease
                                        </span>
                                        <h2 className="text-2xl font-black text-gray-900 dark:text-white mt-0.5">
                                            {diagnosisResult.disease}
                                        </h2>
                                        <span className="text-xs text-gray-400">Crop: {diagnosisResult.crop}</span>
                                    </div>
                                    <div className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 px-3.5 py-1.5 rounded-xl text-center">
                                        <span className="text-[10px] text-gray-400 uppercase block font-bold">AI Confidence</span>
                                        <span className="text-lg font-black text-red-600 dark:text-red-400">
                                            {diagnosisResult.confidence}%
                                        </span>
                                    </div>
                                </div>

                                {/* Symptoms */}
                                <div>
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5 mb-1.5">
                                        <Info size={14} className="text-blue-500" />
                                        Observed Symptoms
                                    </h4>
                                    <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed bg-gray-50 dark:bg-gray-700/40 p-3 rounded-xl">
                                        {diagnosisResult.symptoms}
                                    </p>
                                </div>

                                {/* Immediate Action */}
                                <div>
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5 mb-1.5">
                                        <AlertTriangle size={14} className="text-amber-500" />
                                        Recommended Action
                                    </h4>
                                    <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 bg-amber-50 dark:bg-amber-950/30 p-3 rounded-xl border border-amber-200 dark:border-amber-900">
                                        {diagnosisResult.recommendedAction}
                                    </p>
                                </div>

                                {/* Organic vs Chemical Grid */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Organic Management */}
                                    <div className="bg-green-50/50 dark:bg-green-950/20 p-4 rounded-2xl border border-green-200 dark:border-green-800/60">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-green-700 dark:text-green-400 flex items-center gap-1.5 mb-2">
                                            <Leaf size={15} />
                                            Organic Management
                                        </h4>
                                        <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                                            {diagnosisResult.organicManagement}
                                        </p>
                                    </div>

                                    {/* Chemical Management with Safety */}
                                    <div className="bg-red-50/40 dark:bg-red-950/20 p-4 rounded-2xl border border-red-200 dark:border-red-900/60">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-red-700 dark:text-red-400 flex items-center gap-1.5 mb-2">
                                            <FlaskConical size={15} />
                                            Chemical Management (Label Guideline)
                                        </h4>
                                        <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                                            {diagnosisResult.chemicalManagement}
                                        </p>
                                    </div>
                                </div>

                                {/* Prevention */}
                                <div>
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5 mb-1.5">
                                        <Shield size={14} className="text-mitron-green" />
                                        Preventative Agronomic Practices
                                    </h4>
                                    <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed bg-gray-50 dark:bg-gray-700/40 p-3 rounded-xl">
                                        {diagnosisResult.prevention}
                                    </p>
                                </div>

                                {/* Safety Disclaimer (Requirement 10) */}
                                <div className="p-3 bg-gray-100 dark:bg-gray-700/60 rounded-xl text-[11px] text-gray-500 dark:text-gray-400">
                                    {diagnosisResult.safetyGuidance}
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 text-center border border-gray-100 dark:border-gray-700 flex flex-col items-center justify-center min-h-[350px]">
                                <Leaf size={48} className="text-gray-300 dark:text-gray-600 mb-3" />
                                <h3 className="font-bold text-gray-800 dark:text-gray-200 text-base">
                                    Awaiting Crop Leaf Inspection
                                </h3>
                                <p className="text-xs text-gray-400 max-w-sm mt-1">
                                    Select your crop and upload an image showing the discolored leaf, lesion, or spot. Our agronomic vision model will detect the disease and recommend remedies.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DiseaseDetection;
