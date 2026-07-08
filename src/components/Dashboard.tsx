import React, { useState, useEffect } from 'react';
import { Farmer, Crop, WeatherData } from '../types';
import { 
  Users, 
  Sprout, 
  Calendar, 
  Droplets, 
  MapPin, 
  Wind, 
  Thermometer, 
  CloudRain, 
  Sun, 
  Plus, 
  Smartphone, 
  Sparkles, 
  Brain,
  Cpu,
  Waves
} from 'lucide-react';
import { CROPS_DATA } from '../data';
import { translations } from '../translations';
import { 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  BarChart, 
  Bar, 
  Cell,
  AreaChart,
  Area
} from 'recharts';

interface DashboardProps {
  farmers: Farmer[];
  crops: Crop[];
  pendingCount: number;
  totalWater: number;
  weather: WeatherData;
  autoSmsLogs: Array<{
    id: number;
    date: string;
    farmerName: string;
    phone: string;
    cropName: string;
    moisture: number;
    message: string;
  }>;
  onTabChange: (tab: string) => void;
  onOpenAddFarmer: () => void;
  onOpenAddCrop: () => void;
  onOpenDeleteFarmer: () => void;
  onOpenSendSms: () => void;
  onBackup: () => void;
  onGeneratePdf: () => void;
  onGenerateExcel: () => void;
  onIrrigateCrop: (cropId: number) => void;
  onDrySoilSimulate: (cropId: number) => void;
  onSimulateRain: () => void;
  onSimulateHeatwave: () => void;
  language: 'SW' | 'EN';
  isAutoPilot?: boolean;
  onToggleAutoPilot?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  farmers,
  crops,
  pendingCount,
  totalWater,
  weather,
  autoSmsLogs,
  onTabChange,
  onOpenAddFarmer,
  onOpenAddCrop,
  onOpenDeleteFarmer: _onOpenDeleteFarmer,
  onOpenSendSms: _onOpenSendSms,
  onBackup: _onBackup,
  onGeneratePdf,
  onGenerateExcel: _onGenerateExcel,
  onIrrigateCrop,
  onDrySoilSimulate,
  onSimulateRain,
  onSimulateHeatwave,
  language,
  isAutoPilot = false,
  onToggleAutoPilot,
}) => {
  // AI Recommendation States
  const [loadingAiId, setLoadingAiId] = useState<number | null>(null);
  const [aiAdvices, setAiAdvices] = useState<Record<number, string>>({});
  const [aiError, setAiError] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<number | null>(null);
  const [audioObj, setAudioObj] = useState<HTMLAudioElement | null>(null);
  const [weatherAlerts, setWeatherAlerts] = useState<Array<{ id: number, region: string, title: string, message: string, severity: string, date: string }>>([]);

  useEffect(() => {
    fetch('/api/weather-alerts')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.alerts) {
          setWeatherAlerts(data.alerts);
        }
      })
      .catch(err => console.error('Failed to fetch weather alerts:', err));
  }, []);

  const t = translations[language];

  const handleSpeakAdvice = async (id: number, text: string) => {
    if (speakingId === id) {
      if (audioObj) {
        audioObj.pause();
      }
      setSpeakingId(null);
      return;
    }

    if (audioObj) {
      audioObj.pause();
    }

    setSpeakingId(id);
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        setAudioObj(audio);
        audio.play();
        audio.onended = () => {
          setSpeakingId(null);
        };
      } else {
        // Simple fallback
        const speech = new SpeechSynthesisUtterance(text);
        speech.lang = language === 'SW' ? 'sw-TZ' : 'en-US';
        speech.onend = () => setSpeakingId(null);
        window.speechSynthesis.speak(speech);
      }
    } catch (e) {
      const speech = new SpeechSynthesisUtterance(text);
      speech.lang = language === 'SW' ? 'sw-TZ' : 'en-US';
      speech.onend = () => setSpeakingId(null);
      window.speechSynthesis.speak(speech);
    }
  };

  const fetchAiAdvice = async (crop: Crop, _farmerName: string, region: string) => {
    setLoadingAiId(crop.id);
    setAiError(null);
    try {
      const response = await fetch("/api/ai/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cropId: crop.id,
          cropName: crop.cropName,
          variety: crop.variety,
          growthStage: crop.growthStage,
          moisture: crop.moisture ?? 60,
          temperature: weather.temperature,
          rainfall: weather.rainfall,
          region: crop.region || region,
          district: crop.district,
          ward: crop.ward,
          village: crop.village,
          latitude: crop.latitude,
          longitude: crop.longitude,
          soilType: crop.soilType,
          waterSource: crop.waterSource,
          sensorConnected: crop.sensorConnected,
          language: language // Request Gemini response in the correct language!
        })
      });

      const data = await response.json();
      if (data.success) {
        setAiAdvices(prev => ({ ...prev, [crop.id]: data.advice }));
      } else {
        setAiError(data.error || (language === 'SW' ? "Hitilafu ilitokea kwenye Gemini AI." : "Error occurred in Gemini AI."));
      }
    } catch (err: any) {
      setAiError(err.message || (language === 'SW' ? "Imeshindwa kuunganisha na seva ya AI." : "Failed to connect to the AI server."));
    } finally {
      setLoadingAiId(null);
    }
  };

  // Prepare Recharts Data for Soil Moisture comparison
  const moistureChartData = crops.map(c => {
    const config = CROPS_DATA[c.cropName.toLowerCase()];
    const displayName = language === 'SW' ? (config?.swahili || c.cropName) : (c.cropName.charAt(0).toUpperCase() + c.cropName.slice(1));
    return {
      name: `${displayName} (${c.variety})`,
      moisture: c.moisture ?? 60,
      criticalLimit: 40
    };
  });

  // Prepare Recharts Data for 7-Day weather forecast
  const forecastChartData = weather.forecast.map((rain, idx) => {
    const daysSwahili = ["Leo", "Kesho", "Keshokutwa", "Siku 4", "Siku 5", "Siku 6", "Siku 7"];
    const daysEnglish = ["Today", "Tomorrow", "Day 3", "Day 4", "Day 5", "Day 6", "Day 7"];
    return {
      day: language === 'SW' ? daysSwahili[idx] : daysEnglish[idx],
      rain: Number(rain.toFixed(1))
    };
  });

  return (
    <div className="space-y-6" id="dashboard-view-root">
      {/* Header Banner */}
      <div className="bg-emerald-800 text-white p-6 rounded-2xl shadow-xs border border-emerald-700/50 relative overflow-hidden" id="dashboard-header-banner">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Sprout size={120} />
        </div>
        <div className="relative z-10 space-y-2">
          <span className="bg-emerald-600/60 text-emerald-100 text-xs px-2.5 py-1 rounded-full font-mono font-medium tracking-wide">
            {t.db_banner_tag}
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-white font-sans sm:text-4xl">
            {t.db_banner_title}
          </h1>
          <p className="text-emerald-100 text-sm sm:text-base max-w-2xl font-light">
            {t.db_banner_desc}
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" id="dashboard-stats-grid">
        {/* Farmers Stat */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex flex-col justify-between" id="stat-farmers">
          <div className="flex justify-between items-start">
            <span className="text-slate-500 font-medium text-xs sm:text-sm">👤 {t.db_stat_farmers}</span>
            <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
              <Users size={18} />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">{farmers.length}</h3>
            <p className="text-slate-400 text-xs mt-1">{t.db_registered}</p>
          </div>
        </div>

        {/* Crops Stat */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex flex-col justify-between" id="stat-crops">
          <div className="flex justify-between items-start">
            <span className="text-slate-500 font-medium text-xs sm:text-sm">🌱 {t.db_stat_crops}</span>
            <div className="p-2 bg-teal-50 rounded-lg text-teal-600">
              <Sprout size={18} />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">{crops.length}</h3>
            <p className="text-slate-400 text-xs mt-1">{t.db_monitoring}</p>
          </div>
        </div>

        {/* Pending Schedules */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex flex-col justify-between" id="stat-schedules">
          <div className="flex justify-between items-start">
            <span className="text-slate-500 font-medium text-xs sm:text-sm">📅 {t.db_stat_schedules}</span>
            <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
              <Calendar size={18} />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">{pendingCount}</h3>
            <p className="text-slate-400 text-xs mt-1">{t.db_pending}</p>
          </div>
        </div>

        {/* Water Liters */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex flex-col justify-between" id="stat-water">
          <div className="flex justify-between items-start">
            <span className="text-slate-500 font-medium text-xs sm:text-sm">💧 {t.db_stat_water}</span>
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
              <Droplets size={18} />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">
              {totalWater.toLocaleString()} L
            </h3>
            <p className="text-slate-400 text-xs mt-1">{t.db_liters}</p>
          </div>
        </div>
      </div>

      {/* Geolocation & Weather strip */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-slate-600 text-sm" id="weather-location-strip">
        <div className="flex items-center gap-2">
          <MapPin size={16} className="text-emerald-600 animate-bounce" />
          <span className="font-medium text-slate-700">{language === 'SW' ? '📡 Satelite Inasoma Live:' : '📡 Satellite Live Feed:'}</span>
          <span className="font-mono text-slate-500 text-xs">Morogoro / Dodoma / Mbeya (Tanzania Live Network)</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <div className="flex items-center gap-1 font-mono text-xs">
            <Thermometer size={14} className="text-amber-500" />
            <span>{weather.temperature}°C</span>
          </div>
          <div className="flex items-center gap-1 font-mono text-xs">
            <Droplets size={14} className="text-blue-500" />
            <span>{weather.humidity}% {language === 'SW' ? 'Unyevu' : 'Humidity'}</span>
          </div>
          <div className="flex items-center gap-1 font-mono text-xs">
            <Wind size={14} className="text-teal-500" />
            <span>{weather.windSpeed} km/h</span>
          </div>
          <div className="flex items-center gap-1 font-mono text-xs">
            <CloudRain size={14} className="text-indigo-500" />
            <span>{weather.rainfall} mm {language === 'SW' ? 'Mvua' : 'Rain'}</span>
          </div>
        </div>
      </div>

      {/* Weather Alerts Banner */}
      {weatherAlerts.length > 0 && (
        <div className="bg-red-50/90 border border-red-200 p-4 rounded-2xl flex flex-col gap-3 animate-fade-in" id="weather-alerts-banner">
          <div className="flex items-center gap-2 text-red-800 font-extrabold text-xs uppercase font-mono">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse"></span>
            <span>🔔 {language === 'SW' ? 'TAHADHARI TAIFA (Mamlaka ya Hali ya Hewa TMA / SMS Gateway):' : 'NATIONAL WEATHER WARNINGS (TMA / SMS Alerts):'}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {weatherAlerts.map((alert) => (
              <div key={alert.id} className="bg-white/85 p-3 rounded-xl border border-red-100 flex gap-2 text-xs">
                <span className="text-base select-none">⚠️</span>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-extrabold text-red-900">{alert.title}</span>
                    <span className="bg-red-100 text-red-800 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase">{alert.region}</span>
                    <span className="bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase">{alert.severity}</span>
                  </div>
                  <p className="text-slate-600 leading-relaxed font-light">{alert.message}</p>
                  <p className="text-[10px] text-slate-400 font-mono font-medium">{alert.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CHARTS CONTAINER (Uchambuzi wa Data Halisi) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="dashboard-charts-container">
        {/* Soil Moisture Chart */}
        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-xs space-y-4" id="moisture-chart-box">
          <div>
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider font-mono flex items-center gap-1.5">
              📊 {t.db_moisture_chart}
            </h3>
            <p className="text-slate-400 text-xs">{language === 'SW' ? 'Unyevu wa udongo kwenye mashamba yako ikilinganishwa na kikomo cha ukame (40%)' : 'Soil moisture levels in fields compared to the drought limit (40%)'}</p>
          </div>
          <div className="h-64 w-full" id="soil-moisture-recharts-container">
            {crops.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={moistureChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} domain={[0, 100]} />
                  <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px', border: '1px solid #f1f5f9' }} />
                  <Bar dataKey="moisture" radius={[6, 6, 0, 0]}>
                    {moistureChartData.map((entry, index) => {
                      const color = entry.moisture < entry.criticalLimit ? "#ef4444" : "#10b981";
                      return <Cell key={`cell-${index}`} fill={color} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">{language === 'SW' ? 'Hakuna mazao yaliyosajiliwa ya kulinganisha.' : 'No registered crops for comparison.'}</div>
            )}
          </div>
        </div>

        {/* 7-Day Rainfall Forecast Area Chart */}
        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-xs space-y-4" id="forecast-chart-box">
          <div>
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider font-mono flex items-center gap-1.5">
              🌧️ {t.db_forecast_chart}
            </h3>
            <p className="text-slate-400 text-xs">{language === 'SW' ? 'Kiwango cha usimbaji (rainfall) kinachotarajiwa kunyesha kwa mm' : 'Estimated rainfall depth expected to fall over the next 7 days in mm'}</p>
          </div>
          <div className="h-64 w-full" id="rainfall-forecast-recharts-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorRain" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px', border: '1px solid #f1f5f9' }} />
                <Area type="monotone" dataKey="rain" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorRain)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Quick Action Matrix */}
      <div className="space-y-3" id="quick-actions-panel">
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono">
          {t.db_quick_actions}
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <button
            id="quick-add-farmer"
            onClick={onOpenAddFarmer}
            className="flex flex-col items-center justify-center p-4 bg-white hover:bg-slate-50 border border-slate-100 rounded-xl text-slate-700 hover:text-emerald-700 transition shadow-xs text-center group cursor-pointer"
          >
            <div className="p-3 bg-emerald-50 rounded-full text-emerald-600 group-hover:scale-105 transition duration-200">
              <Plus size={20} />
            </div>
            <span className="mt-2 text-xs font-medium">{t.db_register_farmer}</span>
          </button>

          <button
            id="quick-add-crop"
            onClick={onOpenAddCrop}
            className="flex flex-col items-center justify-center p-4 bg-white hover:bg-slate-50 border border-slate-100 rounded-xl text-slate-700 hover:text-emerald-700 transition shadow-xs text-center group cursor-pointer"
          >
            <div className="p-3 bg-teal-50 rounded-full text-teal-600 group-hover:scale-105 transition duration-200">
              <Plus size={20} />
            </div>
            <span className="mt-2 text-xs font-medium">{t.db_register_crop}</span>
          </button>

          <button
            id="quick-goto-schedules"
            onClick={() => onTabChange('schedules')}
            className="flex flex-col items-center justify-center p-4 bg-white hover:bg-slate-50 border border-slate-100 rounded-xl text-slate-700 hover:text-emerald-700 transition shadow-xs text-center group cursor-pointer"
          >
            <div className="p-3 bg-amber-50 rounded-full text-amber-600 group-hover:scale-105 transition duration-200">
              <Calendar size={20} />
            </div>
            <span className="mt-2 text-xs font-medium">{t.sc_title}</span>
          </button>

          <button
            id="quick-dry-soil-sim"
            onClick={() => {
              if (crops.length > 0) {
                onDrySoilSimulate(crops[0].id);
              } else {
                alert(language === 'SW' ? "Tafadhali sajili zao kwanza." : "Please register a crop first.");
              }
            }}
            className="flex flex-col items-center justify-center p-4 bg-white hover:bg-slate-50 border border-slate-100 rounded-xl text-slate-700 hover:text-red-700 transition shadow-xs text-center group cursor-pointer"
          >
            <div className="p-3 bg-red-50 rounded-full text-red-600 group-hover:scale-105 transition duration-200">
              <Sun size={20} />
            </div>
            <span className="mt-2 text-xs font-medium">{language === 'SW' ? 'Uigizaji wa Ukame' : 'Simulate Drought'}</span>
          </button>

          <button
            id="quick-goto-pro"
            onClick={() => onTabChange('pro')}
            className="flex flex-col items-center justify-center p-4 bg-white hover:bg-slate-50 border border-slate-100 rounded-xl text-slate-700 hover:text-emerald-700 transition shadow-xs text-center group cursor-pointer"
          >
            <div className="p-3 bg-indigo-50 rounded-full text-indigo-600 group-hover:scale-105 transition duration-200">
              <Cpu size={20} />
            </div>
            <span className="mt-2 text-xs font-medium">{t.nav_pro}</span>
          </button>

          <button
            id="quick-download-pdf"
            onClick={onGeneratePdf}
            className="flex flex-col items-center justify-center p-4 bg-white hover:bg-slate-50 border border-slate-100 rounded-xl text-slate-700 hover:text-emerald-700 transition shadow-xs text-center group cursor-pointer"
          >
            <div className="p-3 bg-blue-50 rounded-full text-blue-600 group-hover:scale-105 transition duration-200">
              <Droplets size={20} />
            </div>
            <span className="mt-2 text-xs font-medium">{t.db_download_pdf}</span>
          </button>
        </div>
      </div>

      {/* Soil Moisture Sensor and Auto-SMS Center */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
        {/* Sensor Live Feed */}
        <div className="lg:col-span-7 bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-4" id="sensor-live-feed-box">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-slate-100 pb-3 gap-3">
            <div>
              <h3 className="font-extrabold text-slate-800 text-base flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${isAutoPilot ? 'bg-indigo-500 animate-ping' : 'bg-emerald-500 animate-pulse'}`}></span>
                {t.db_field_list}
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">{language === 'SW' ? 'Unyevu wa udongo unabadilika. Kiwango kikishuka chini ya kizingiti, mfumo huchukua hatua.' : 'Telemetry is constantly updated. When soil moisture drops, smart actions trigger.'}</p>
            </div>

            {/* Auto-Pilot Toggle Switch */}
            <div className="flex items-center gap-2.5 bg-indigo-50/50 border border-indigo-100/40 px-3 py-1.5 rounded-xl self-start sm:self-center shadow-2xs">
              <div className="flex flex-col">
                <span className="text-[9px] uppercase font-bold text-indigo-400 tracking-wider font-mono">Auto-Pilot Solenoid</span>
                <span className="text-xs font-black text-slate-700">{isAutoPilot ? (language === 'SW' ? '🌐 OTOMATIKI: LIVE' : '🌐 AUTO: ACTIVE') : (language === 'SW' ? '🔌 MWONGOZO: TU' : '🔌 MANUAL: ALERT')}</span>
              </div>
              <button
                type="button"
                id="toggle-dashboard-autopilot"
                onClick={onToggleAutoPilot}
                className={`w-11 h-6 rounded-full p-0.5 transition duration-200 outline-hidden shrink-0 cursor-pointer ${isAutoPilot ? 'bg-indigo-600' : 'bg-slate-300'}`}
              >
                <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition duration-200 ${isAutoPilot ? 'translate-x-5' : 'translate-x-0'}`}></div>
              </button>
            </div>
          </div>

          {/* National Simulation controls */}
          {crops.length > 0 && (
            <div className="bg-slate-50/80 border border-slate-100 p-3.5 rounded-xl space-y-2.5 shadow-2xs" id="national-sim-controls">
              <div className="flex justify-between items-center">
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider font-mono">
                  🎬 {language === 'SW' ? 'Uigizaji wa Hali ya Hewa (Harakisha Demo)' : 'Environmental Simulation controls'}
                </span>
                <span className="text-[9px] bg-slate-200/60 px-1.5 py-0.5 rounded text-slate-600 font-bold uppercase font-mono">{language === 'SW' ? 'Kitaifa' : 'National'}</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  id="btn-sim-rain"
                  onClick={onSimulateRain}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 hover:text-blue-800 text-xs font-bold rounded-lg border border-blue-100/50 transition cursor-pointer active:scale-97"
                >
                  <CloudRain size={14} />
                  <span>{language === 'SW' ? 'Nyesha Mvua (Unyevu 88%)' : 'Simulate Heavy Rain (Moisture 88%)'}</span>
                </button>
                <button
                  type="button"
                  id="btn-sim-heatwave"
                  onClick={onSimulateHeatwave}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 hover:text-amber-800 text-xs font-bold rounded-lg border border-amber-100/50 transition cursor-pointer active:scale-97"
                >
                  <Sun size={14} />
                  <span>{language === 'SW' ? 'Jua Kali (Unyevu -20%)' : 'Heatwave / Drought (Moisture -20%)'}</span>
                </button>
              </div>
            </div>
          )}

          <div className="space-y-4" id="crop-sensor-items">
            {crops.map((crop) => {
              const farmer = farmers.find((f) => f.id === crop.farmerId);
              const moisture = typeof crop.moisture === 'number' ? crop.moisture : 70;
              const isDry = moisture < 40;
              const isGood = moisture >= 65;
              const cropConfig = CROPS_DATA[crop.cropName.toLowerCase()];
              const regionName = farmer ? farmer.region : 'Morogoro';
              const cropSwahiliName = cropConfig?.swahili || crop.cropName;
              const cropDisplayName = language === 'SW' ? cropSwahiliName : (crop.cropName.charAt(0).toUpperCase() + crop.cropName.slice(1));

              return (
                <div key={crop.id} id={`crop-sensor-row-${crop.id}`} className="border border-slate-100 rounded-xl p-4 bg-slate-50/40 space-y-3 hover:border-slate-200 transition">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-lg">{cropConfig?.icon || '🌱'}</span>
                        <h4 className="font-bold text-slate-700 capitalize text-sm sm:text-base">
                          {cropDisplayName} ({crop.variety})
                        </h4>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        {t.db_farmer_owner}: <span className="font-semibold text-slate-600">{farmer ? farmer.name : 'Unknown'}</span> | Tel: <span className="font-mono text-slate-500">{farmer ? farmer.phone : 'N/A'}</span>
                      </p>
                      
                      {/* Farm profile and location details */}
                      <div className="mt-2 text-[11px] text-slate-500 bg-slate-100/50 p-2.5 rounded-lg space-y-1 border border-slate-200/50">
                        <div>
                          📍 <span className="font-medium text-slate-700">{language === 'SW' ? 'Mahali:' : 'Location:'}</span> {crop.village || farmer?.village || 'Mhenda'}, {crop.ward || 'Mhenda'}, {crop.district || farmer?.district || 'Kilosa'}, {crop.region || farmer?.region || 'Morogoro'} 
                          <span className="font-mono text-[10px] text-slate-400 block sm:inline sm:ml-2">(GPS: {crop.latitude || '-6.827000'}, {crop.longitude || '37.659000'})</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 border-t border-slate-200/30 pt-1 text-[10px]">
                          <span>🌾 <span className="font-medium text-slate-600">{language === 'SW' ? 'Udongo:' : 'Soil Type:'}</span> {crop.soilType || 'Tifutifu'}</span>
                          <span>💧 <span className="font-medium text-slate-600">{language === 'SW' ? 'Chanzo:' : 'Water Source:'}</span> {crop.waterSource || 'Mto'}</span>
                          <span>📐 <span className="font-medium text-slate-600">{language === 'SW' ? 'Eneo:' : 'Area:'}</span> {crop.areaHa || '1.0'} Heka</span>
                          <span>🔌 <span className="font-medium text-slate-600">{language === 'SW' ? 'Mfumo:' : 'Irrigation:'}</span> {crop.irrigationMethod || 'Drip'}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right flex flex-col items-end gap-1.5 shrink-0">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider ${
                        isDry 
                          ? 'bg-red-50 text-red-600 border border-red-100 animate-pulse'
                          : isGood
                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                            : 'bg-amber-50 text-amber-600 border border-amber-100'
                      }`}>
                        {isDry ? t.db_dry_soil : isGood ? t.db_moisture_good : t.db_moisture_mid}
                      </span>
                      
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${crop.sensorConnected ? 'bg-indigo-100 text-indigo-700 border border-indigo-200' : 'bg-slate-100 text-slate-600 border border-slate-200'}`}>
                        {crop.sensorConnected ? t.db_sensor_live : t.db_satellite_gps}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-xs text-slate-400">
                        <span>{language === 'SW' ? 'Kiwango cha unyevu wa sasa (Soil Moisture):' : 'Current soil moisture level:'}</span>
                        <span className={`font-mono font-bold ${isDry ? 'text-red-600' : isGood ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {moisture}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-200/60 rounded-full h-2 overflow-hidden">
                        <div 
                          className={`h-2 rounded-full transition-all duration-500 ${
                            isDry ? 'bg-red-500' : isGood ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                          style={{ width: `${moisture}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* IoT Real Hardware Sensors (DS18B20 and YFS201) */}
                    <div className="grid grid-cols-2 gap-2 bg-slate-100/40 p-2 rounded-lg border border-slate-200/20 text-[11px] font-mono">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Thermometer size={14} className="text-amber-500" />
                        <div>
                          <span className="text-[10px] text-slate-400 block uppercase font-bold">DS18B20 Temp</span>
                          <span className="font-extrabold text-slate-700">
                            {isDry ? '31.4°C (Joto Kali)' : '24.8°C (Halijoto Safi)'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Waves size={14} className="text-blue-500 animate-pulse" />
                        <div>
                          <span className="text-[10px] text-slate-400 block uppercase font-bold">YFS201 Flow</span>
                          <span className="font-extrabold text-slate-700">
                            {moisture < 45 ? '14.4 L/min (💦 Active)' : '0.0 L/min (⏹️ Standby)'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* AI Recommendation Panel */}
                  {aiAdvices[crop.id] && (
                    <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 mt-3 space-y-2.5 animate-fade-in relative">
                      <div className="flex items-center justify-between flex-wrap gap-2 text-emerald-800 font-bold text-xs font-mono border-b border-emerald-100/40 pb-2">
                        <div className="flex items-center gap-1.5">
                          <Brain size={14} className="text-emerald-600 animate-pulse" />
                          <span>{language === 'SW' ? 'MAPENDEKEZO YA GEMINI AI KILIMO:' : 'GEMINI AI CROP IRRIGATION ADVISORY:'}</span>
                        </div>
                        {/* AI Confidence Score Badge */}
                        <div className="flex flex-col gap-1 items-end text-right">
                          <div className="flex items-center gap-1.5 flex-wrap justify-end">
                            {(() => {
                              const hasSensor = crop.sensorConnected;
                              const hasGps = crop.latitude && crop.longitude && Math.abs(crop.latitude) > 0.1;
                              
                              if (hasSensor) {
                                return (
                                  <span className="bg-emerald-100 text-emerald-850 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border border-emerald-200 flex items-center gap-1">
                                    🟢 {language === 'SW' ? 'Uhakika wa Juu (High)' : 'High Confidence'}
                                  </span>
                                );
                              } else if (hasGps) {
                                return (
                                  <span className="bg-amber-100 text-amber-850 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border border-amber-200 flex items-center gap-1">
                                    🟡 {language === 'SW' ? 'Uhakika wa Kati (Medium)' : 'Medium Confidence'}
                                  </span>
                                );
                              } else {
                                return (
                                  <span className="bg-rose-100 text-rose-850 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border border-rose-200 flex items-center gap-1">
                                    🔴 {language === 'SW' ? 'Uhakika wa Chini (Low)' : 'Low Confidence'}
                                  </span>
                                );
                              }
                            })()}
                          </div>
                          <span className="text-[9px] text-slate-500 font-medium">
                            {(() => {
                              const sources = [];
                              if (crop.latitude && crop.longitude) sources.push('GPS');
                              sources.push(language === 'SW' ? 'Satelaiti Hali ya Hewa' : 'Weather Sat');
                              if (crop.sensorConnected) sources.push(language === 'SW' ? 'Sensor ya Unyevu' : 'Moisture Sensor');
                              if (crop.soilPh) sources.push(language === 'SW' ? 'Uchambuzi wa Udongo' : 'Soil Profile');
                              return (language === 'SW' ? 'Vyanzo vya Ushauri: ' : 'Advice sources: ') + sources.join(', ');
                            })()}
                          </span>
                        </div>
                      </div>
                      <p className="text-slate-700 text-xs leading-relaxed whitespace-pre-wrap font-sans font-light">
                        {aiAdvices[crop.id]}
                      </p>
                      
                      <div className="flex justify-between items-center flex-wrap gap-2 pt-1 border-t border-emerald-100/40">
                        <button
                          type="button"
                          onClick={() => handleSpeakAdvice(crop.id, aiAdvices[crop.id])}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition shadow-2xs"
                        >
                          <span>{speakingId === crop.id ? (language === 'SW' ? '⏹️ Acha Kusikiliza' : '⏹️ Stop Audio') : (language === 'SW' ? '🔊 Sikiliza Ushauri' : '🔊 Listen Aloud')}</span>
                        </button>
                        <span className="text-[9px] text-emerald-800 font-bold font-mono">{language === 'SW' ? 'Sauti ya Kiswahili ya Gemini' : 'Gemini AI Voice Synthesizer'}</span>
                      </div>

                      <button 
                        onClick={() => {
                          const updated = { ...aiAdvices };
                          delete updated[crop.id];
                          setAiAdvices(updated);
                        }}
                        className="absolute top-2 right-2 text-slate-400 hover:text-slate-600 text-xs font-mono"
                      >
                        [{language === 'SW' ? 'Funga' : 'Close'}]
                      </button>
                    </div>
                  )}

                  {/* Crop Action Buttons */}
                  <div className="flex flex-wrap justify-between items-center gap-2 pt-1.5">
                    {/* Ask Gemini Button */}
                    <button
                      type="button"
                      id={`btn-ask-ai-${crop.id}`}
                      disabled={loadingAiId === crop.id}
                      onClick={() => fetchAiAdvice(crop, farmer ? farmer.name : 'Mkulima', regionName)}
                      className={`flex items-center gap-1 px-3 py-1.5 text-xs font-extrabold rounded-lg border transition cursor-pointer ${
                        loadingAiId === crop.id
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200 animate-pulse'
                          : 'bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700 active:scale-97'
                      }`}
                    >
                      <Sparkles size={12} className={loadingAiId === crop.id ? "animate-spin" : ""} />
                      <span>
                        {loadingAiId === crop.id 
                          ? (language === 'SW' ? 'AI Inachambua...' : 'AI Analyzing...') 
                          : (language === 'SW' ? '🧠 Ushauri wa AI' : '🧠 Ask AI Advisor')}
                      </span>
                    </button>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        id={`btn-dry-sim-${crop.id}`}
                        onClick={() => onDrySoilSimulate(crop.id)}
                        className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold rounded-lg border border-red-100/50 transition cursor-pointer"
                      >
                        🥀 {language === 'SW' ? 'Kausha Udongo' : 'Dry Soil'}
                      </button>
                      <button
                        type="button"
                        id={`btn-irrigate-${crop.id}`}
                        onClick={() => onIrrigateCrop(crop.id)}
                        className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-lg border border-emerald-100/50 transition cursor-pointer"
                      >
                        💧 {language === 'SW' ? 'Mwagilia' : 'Irrigate'}
                      </button>
                    </div>
                  </div>

                  {aiError && loadingAiId === crop.id && (
                    <div className="text-red-600 text-[10px] bg-red-50 p-2 rounded-lg border border-red-100">
                      ⚠️ {aiError}
                    </div>
                  )}
                </div>
              );
            })}
            {crops.length === 0 && (
              <p className="text-slate-400 text-xs py-4 text-center">{language === 'SW' ? 'Hakuna mazao yaliyosajiliwa bado.' : 'No crops registered yet.'}</p>
            )}
          </div>
        </div>

        {/* Live Automatic SMS Logs */}
        <div className="lg:col-span-5 bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col justify-between" id="sms-live-logs-box">
          <div className="space-y-4">
            <div className="border-b border-slate-50 pb-3">
              <h3 className="font-extrabold text-slate-800 text-base flex items-center gap-2">
                <Smartphone size={18} className="text-blue-500 animate-bounce" />
                {t.db_sms_log_title}
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">{t.db_sms_log_desc}</p>
            </div>

            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1" id="sms-logs-list">
              {autoSmsLogs.map((log) => (
                <div key={log.id} id={`sms-log-${log.id}`} className="border border-slate-100 rounded-xl p-3 bg-slate-50 space-y-2 text-xs">
                  <div className="flex justify-between items-center font-mono">
                    <span className="font-bold text-slate-600">{log.farmerName}</span>
                    <span className="text-[10px] text-slate-400">{log.date}</span>
                  </div>
                  <p className="text-slate-500 font-mono text-[11px] leading-relaxed italic bg-white p-2 rounded-lg border border-slate-100/40">
                    "{log.message}"
                  </p>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-blue-600 font-semibold font-mono">Recipient: {log.phone}</span>
                    <span className="bg-emerald-50 text-emerald-700 font-bold px-1.5 py-0.5 rounded-sm uppercase tracking-wider font-mono text-[9px]">
                      Dispatched ✓
                    </span>
                  </div>
                </div>
              ))}

              {autoSmsLogs.length === 0 && (
                <div className="py-12 text-center text-slate-400 text-xs space-y-2">
                  <div className="w-10 h-10 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto">
                    <Smartphone size={20} />
                  </div>
                  <p>{language === 'SW' ? 'Hakuna SMS za sensor zilizotumwa bado.' : 'No automated alert messages sent yet.'}</p>
                  <p className="text-[10px] text-slate-300">{language === 'SW' ? 'Bonyeza "Kausha Udongo" kushuhudia mfumo ukisafirisha SMS ya dharura!' : 'Click "Dry Soil" on any crop row to witness real-time SMS generation!'}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
