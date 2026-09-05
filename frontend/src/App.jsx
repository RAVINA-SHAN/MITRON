import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { VoiceProvider } from './context/VoiceContext';
import { ThemeProvider } from './context/ThemeContext';
import { CropProvider } from './context/CropContext';

// Existing Pages
import Intro from './pages/Intro';
import Login from './pages/Login';
import ProfileSetup from './pages/ProfileSetup';
import Dashboard from './pages/Dashboard';
import Schemes from './pages/Schemes';
import Settings from './pages/Settings';
import CropCalendar from './pages/CropCalendar';
import RecommendedCrops from './pages/RecommendedCrops';
import AdminDashboard from './pages/AdminDashboard';
import IrrigationSchedule from './pages/IrrigationSchedule';

// Extended VAYON 26-Module Pages
import SmartIrrigation from './pages/SmartIrrigation';
import DiseaseDetection from './pages/DiseaseDetection';
import PestManagement from './pages/PestManagement';
import FertilizerRecommendation from './pages/FertilizerRecommendation';
import SoilHealth from './pages/SoilHealth';
import WeatherPage from './pages/WeatherPage';
import MarketPrices from './pages/MarketPrices';
import FarmEconomics from './pages/FarmEconomics';
import CropCyclePage from './pages/CropCyclePage';
import CropVarietiesPage from './pages/CropVarietiesPage';
import NotificationsPage from './pages/NotificationsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import FarmHistoryPage from './pages/FarmHistoryPage';
import FarmMapPage from './pages/FarmMapPage';
import ReportsPage from './pages/ReportsPage';
import IoTSensorsPage from './pages/IoTSensorsPage';
import CropDetailsPage from './pages/CropDetailsPage';
import MyCropsPage from './pages/MyCropsPage';
import MyFarmPage from './pages/MyFarmPage';
import AIAssistantPage from './pages/AIAssistantPage';

function App() {
  return (
    <LanguageProvider>
      <VoiceProvider>
        <ThemeProvider>
          <CropProvider>
            <Router>
              <Routes>
                {/* Core / Auth */}
                <Route path="/" element={<Intro />} />
                <Route path="/login" element={<Login />} />
                <Route path="/profile-setup" element={<ProfileSetup />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/settings" element={<Settings />} />

                {/* Irrigation */}
                <Route path="/smart-irrigation" element={<SmartIrrigation />} />
                <Route path="/irrigation-schedule" element={<IrrigationSchedule />} />

                {/* Crop Advisory & Management */}
                <Route path="/crop-calendar" element={<CropCalendar />} />
                <Route path="/recommended-crops" element={<RecommendedCrops />} />
                <Route path="/crop-cycle" element={<CropCyclePage />} />
                <Route path="/crop-varieties" element={<CropVarietiesPage />} />
                <Route path="/crop-details" element={<CropDetailsPage />} />
                <Route path="/crop-details/:cropId" element={<CropDetailsPage />} />
                <Route path="/my-crops" element={<MyCropsPage />} />

                {/* Crop Health & Nutrition */}
                <Route path="/disease-detection" element={<DiseaseDetection />} />
                <Route path="/pest-management" element={<PestManagement />} />
                <Route path="/fertilizer-recommendation" element={<FertilizerRecommendation />} />
                <Route path="/soil-health" element={<SoilHealth />} />

                {/* Weather & Market */}
                <Route path="/weather" element={<WeatherPage />} />
                <Route path="/market" element={<MarketPrices />} />
                <Route path="/schemes" element={<Schemes />} />

                {/* Farm Ops & Analytics */}
                <Route path="/my-farm" element={<MyFarmPage />} />
                <Route path="/farm-map" element={<FarmMapPage />} />
                <Route path="/farm-economics" element={<FarmEconomics />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/farm-history" element={<FarmHistoryPage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/iot-sensors" element={<IoTSensorsPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />

                {/* Multilingual Multimodal AI Assistant */}
                <Route path="/ai-assistant" element={<AIAssistantPage />} />
              </Routes>
            </Router>
          </CropProvider>
        </ThemeProvider>
      </VoiceProvider>
    </LanguageProvider>
  );
}

export default App;
