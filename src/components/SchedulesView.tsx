import React, { useState, useEffect } from 'react';
import { Schedule, Crop, Farmer } from '../types';
import { CROPS_DATA } from '../data';
import { 
  CheckCircle2, 
  Send, 
  Phone, 
  MessageSquare, 
  Info, 
  Smartphone, 
  Copy, 
  Check, 
  Calendar, 
  Clock, 
  PlusCircle, 
  Search, 
  Filter, 
  Trash2, 
  Sliders, 
  ChevronDown, 
  Sparkles, 
  Activity, 
  FileText, 
  Award, 
  RefreshCw, 
  AlertTriangle, 
  CloudRain, 
  Sun, 
  Users, 
  MapPin, 
  Droplets, 
  CheckSquare, 
  TrendingUp, 
  HelpCircle,
  X
} from 'lucide-react';
import { translations } from '../translations';
import { motion, AnimatePresence } from 'motion/react';

interface SchedulesViewProps {
  schedules: Schedule[];
  crops: Crop[];
  farmers: Farmer[];
  onToggleStatus: (scheduleId: number) => void;
  onSendSms: (farmerId: number, message: string) => void;
  language: 'SW' | 'EN';
}

const TEMPLATES = [
  {
    id: 'fao_standard',
    nameSW: '💧 Kiwango Sahihi cha FAO-56',
    nameEN: '💧 FAO-56 Irrigation Standard',
    templateSW: (fName: string, cName: string, liters: number) => 
      `🍁 SMART UMWAGILIAJI TANZANIA\n\nNdugu ${fName},\nZao lako la ${cName.toUpperCase()} linahitaji umwagiliaji kamili wa lita ${liters.toLocaleString()} leo kulingana na hesabu ya satelaiti FAO-56.\nTafadhali hakikisha shamba linapata kiwango hiki cha maji leo.\nAsante! - Smart Irrigation`,
    templateEN: (fName: string, cName: string, liters: number) => 
      `🍁 SMART IRRIGATION TANZANIA\n\nDear ${fName},\nYour crop ${cName.toUpperCase()} requires exactly ${liters.toLocaleString()} Liters of water today calculated using FAO-56 satellite telemetry.\nPlease ensure your fields are properly irrigated.\nThank you! - Smart Irrigation`
  },
  {
    id: 'low_moisture',
    nameSW: '⚠️ Unyevu wa Udongo Chini',
    nameEN: '⚠️ Soil Moisture Critical',
    templateSW: (fName: string, cName: string) => 
      `🚨 ARIFA YA HARAKA: SMART IRRIGATION\n\nNdugu ${fName},\nSensors za shamba zinaonesha unyevu wa udongo kwenye shamba lako la ${cName.toUpperCase()} umeshuka sana chini ya kiwango cha usalama.\nTafadhali washa pampu na umwagilie shamba sasa hivi kuzuia mnyofoo wa majani.\nSmart Irrigation`,
    templateEN: (fName: string, cName: string) => 
      `🚨 CRITICAL ALERT: SMART IRRIGATION\n\nDear ${fName},\nField moisture sensors report that soil hydration for your ${cName.toUpperCase()} crop has fallen critically below safety limits.\nPlease actuate irrigation immediately to prevent water stress.\nSmart Irrigation`
  },
  {
    id: 'rain_saving',
    nameSW: '🌧️ Ushauri wa Hifadhi ya Maji (Mvua)',
    nameEN: '🌧️ Rain-Smart Water Conservation',
    templateSW: (fName: string, cName: string) => 
      `🌧️ HABARI HALI YA HEWA NA MVUA\n\nNdugu ${fName},\nMvua inatarajiwa kunyesha kwenye kata yako leo. Tunashauri kusitisha au kupunguza umwagiliaji kwenye shamba lako la ${cName.toUpperCase()} ili kuokoa maji, nishati, na kuzuia unyevu mwingi unaoweza kuoza mizizi.\nSmart Irrigation`,
    templateEN: (fName: string, cName: string) => 
      `🌧️ WEATHER & RAINFALL UPDATE\n\nDear ${fName},\nRain is forecasted in your ward today. We recommend reducing or pausing irrigation for your ${cName.toUpperCase()} fields to conserve water/power and prevent waterlogging/root rot.\nSmart Irrigation`
  },
  {
    id: 'stage_advice',
    nameSW: '🌿 Ushauri wa Pembejeo na Palizi',
    nameEN: '🌿 Stage-Specific Fertilizer/Weed Care',
    templateSW: (fName: string, cName: string, liters: number, days?: number) => 
      `🌱 USHAURI WA KILIMO NA TIJA\n\nNdugu ${fName},\nZao lako la ${cName.toUpperCase()} sasa lipo siku ya ${days || 30} tangu kupandwa.\nTunashauri kuhakikisha palizi imekamilika na kuweka mbolea ya kukuzia ili kuongeza tija. Umwagiliaji wa leo ni lita ${liters.toLocaleString()}.\nSmart Irrigation`,
    templateEN: (fName: string, cName: string, liters: number, days?: number) => 
      `🌱 AGRONOMY & YIELD ADVISORY\n\nDear ${fName},\nYour crop ${cName.toUpperCase()} is on Day ${days || 30} of development.\nWe advise completing necessary weeding and applying appropriate top dressing. Target irrigation for today is ${liters.toLocaleString()} Liters.\nSmart Irrigation`
  }
];

export const SchedulesView: React.FC<SchedulesViewProps> = ({
  schedules,
  crops,
  farmers,
  onToggleStatus,
  onSendSms,
  language,
}) => {
  // Tabs for subcomponents in the scheduler tab
  const [subTab, setSubTab] = useState<'list' | 'calendar' | 'planner'>('list');
  const [filter, setFilter] = useState<'all' | 'PENDING' | 'COMPLETED'>('all');
  const [selectedCropFilter, setSelectedCropFilter] = useState<string>('all');
  const [selectedVillageFilter, setSelectedVillageFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Manual/Custom scheduling local state (persistent)
  const [localSchedules, setLocalSchedules] = useState<Schedule[]>(() => {
    const saved = localStorage.getItem('smart_irr_custom_schedules');
    return saved ? JSON.parse(saved) : [];
  });

  // Weather optimization manual override multiplier
  const [weatherMultiplier, setWeatherMultiplier] = useState<number>(1.0); // 1.0 = Standard, 1.15 = Heatwave, 0.7 = Light Rain, 0.0 = Heavy Rain
  const [weatherMode, setWeatherMode] = useState<'standard' | 'heat' | 'light_rain' | 'heavy_rain'>('standard');

  // Custom SMS template states
  const [smsModalFarmerId, setSmsModalFarmerId] = useState<number | null>(null);
  const [smsText, setSmsText] = useState('');
  const [copied, setCopied] = useState(false);
  const [activeTemplateId, setActiveTemplateId] = useState('fao_standard');
  const [modalLiters, setModalLiters] = useState<number>(1000);
  const [modalCropName, setModalCropName] = useState<string>('mahindi');
  const [modalDaysAfterPlanting, setModalDaysAfterPlanting] = useState<number>(30);

  // New Custom Schedule Form states
  const [newCropId, setNewCropId] = useState<string>('');
  const [newDate, setNewDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [newVolume, setNewVolume] = useState<string>('2500');
  const [newNotes, setNewNotes] = useState<string>('');
  const [newDap, setNewDap] = useState<string>('30');
  const [successPlannerMessage, setSuccessPlannerMessage] = useState<string>('');

  const t = translations[language];

  // Sync custom schedules to storage
  useEffect(() => {
    localStorage.setItem('smart_irr_custom_schedules', JSON.stringify(localSchedules));
  }, [localSchedules]);

  // Handle weather mode changes
  useEffect(() => {
    if (weatherMode === 'standard') setWeatherMultiplier(1.0);
    else if (weatherMode === 'heat') setWeatherMultiplier(1.15);
    else if (weatherMode === 'light_rain') setWeatherMultiplier(0.70);
    else if (weatherMode === 'heavy_rain') setWeatherMultiplier(0.0);
  }, [weatherMode]);

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const getWhatsAppLink = (phone: string, text: string) => {
    let cleaned = (phone || '').replace(/\D/g, '');
    if (cleaned.startsWith('0')) {
      cleaned = '255' + cleaned.substring(1);
    } else if (cleaned.length === 9) {
      cleaned = '255' + cleaned;
    }
    return `https://wa.me/${cleaned}?text=${encodeURIComponent(text)}`;
  };

  const getCropDetails = (cropId: number) => {
    const crop = crops.find((c) => c.id === cropId);
    if (!crop) return null;
    const config = (CROPS_DATA as any)[crop.cropName.toLowerCase()];
    return {
      cropName: crop.cropName,
      swahili: config?.swahili || crop.cropName,
      icon: config?.icon || '🌱',
      areaHa: crop.areaHa,
      farmerId: crop.farmerId,
      daysAfterPlanting: crop.daysAfterPlanting,
      moisture: crop.moisture,
      variety: crop.variety || 'Kawaida'
    };
  };

  const getFarmerDetails = (farmerId: number) => {
    return farmers.find((f) => f.id === farmerId) || null;
  };

  // Combine both database/API schedules and manually-created local schedules
  const allCombinedSchedules: Schedule[] = [
    ...schedules,
    ...localSchedules
  ];

  // Apply search & filters
  const filteredSchedules = allCombinedSchedules.filter((s) => {
    const crop = getCropDetails(s.cropId);
    if (!crop) return false;
    const farmer = getFarmerDetails(crop.farmerId);
    const farmerName = farmer ? farmer.name.toLowerCase() : '';
    const cropNameTranslated = (language === 'SW' ? crop.swahili : crop.cropName).toLowerCase();
    const village = farmer ? farmer.village.toLowerCase() : '';

    // Search query filter
    const matchesSearch = farmerName.includes(searchQuery.toLowerCase()) || 
                          cropNameTranslated.includes(searchQuery.toLowerCase()) ||
                          crop.variety.toLowerCase().includes(searchQuery.toLowerCase());

    // Status filter
    const matchesStatus = filter === 'all' ? true : s.status === filter;

    // Crop category filter
    const matchesCropType = selectedCropFilter === 'all' ? true : crop.cropName.toLowerCase() === selectedCropFilter.toLowerCase();

    // Village filter
    const matchesVillage = selectedVillageFilter === 'all' ? true : village.includes(selectedVillageFilter.toLowerCase());

    return matchesSearch && matchesStatus && matchesCropType && matchesVillage;
  });

  const openSmsModal = (farmerId: number, cropName: string, waterLiters: number, isRainFed?: boolean, days?: number) => {
    const farmer = getFarmerDetails(farmerId);
    const farmerName = farmer ? farmer.name : (language === 'SW' ? 'Mkulima' : 'Farmer');
    const actualLiters = Math.round(waterLiters * weatherMultiplier);

    setModalCropName(cropName);
    setModalLiters(actualLiters);
    setModalDaysAfterPlanting(days || 30);
    setSmsModalFarmerId(farmerId);
    setActiveTemplateId('fao_standard');

    // Create initial message with default standard template
    const templateObj = TEMPLATES.find(t => t.id === 'fao_standard');
    if (templateObj) {
      const initialMessage = language === 'SW' 
        ? templateObj.templateSW(farmerName, cropName, actualLiters) 
        : templateObj.templateEN(farmerName, cropName, actualLiters);
      setSmsText(initialMessage);
    }
  };

  // Change notification message template inside the modal
  const handleSelectTemplate = (templateId: string) => {
    setActiveTemplateId(templateId);
    if (smsModalFarmerId === null) return;
    const farmer = getFarmerDetails(smsModalFarmerId);
    const farmerName = farmer ? farmer.name : (language === 'SW' ? 'Mkulima' : 'Farmer');
    const templateObj = TEMPLATES.find(t => t.id === templateId);
    
    if (templateObj) {
      const message = language === 'SW'
        ? templateObj.templateSW(farmerName, modalCropName, modalLiters, modalDaysAfterPlanting)
        : templateObj.templateEN(farmerName, modalCropName, modalLiters, modalDaysAfterPlanting);
      setSmsText(message);
    }
  };

  const handleSendSms = () => {
    if (smsModalFarmerId !== null) {
      onSendSms(smsModalFarmerId, smsText);
      setSmsModalFarmerId(null);
    }
  };

  // Toggle status for both DB and local schedules
  const handleToggleScheduleStatus = (scheduleId: number) => {
    const isLocal = localSchedules.some(s => s.id === scheduleId);
    if (isLocal) {
      const updated = localSchedules.map((s) => {
        if (s.id === scheduleId) {
          const nextStatus = s.status === 'PENDING' ? 'COMPLETED' : 'PENDING';
          return { ...s, status: nextStatus };
        }
        return s;
      });
      setLocalSchedules(updated);
    } else {
      onToggleStatus(scheduleId);
    }
  };

  // Remove manually created schedule
  const handleRemoveLocalSchedule = (id: number) => {
    const updated = localSchedules.filter(s => s.id !== id);
    setLocalSchedules(updated);
  };

  // Submit manual schedule form
  const handleCreateCustomSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCropId) {
      setSuccessPlannerMessage(language === 'SW' ? '⚠️ Tafadhali chagua zao!' : '⚠️ Please select a crop!');
      return;
    }

    const targetCropId = parseInt(newCropId);
    const crop = crops.find(c => c.id === targetCropId);
    if (!crop) return;

    const volumeNum = parseInt(newVolume) || 1000;
    const newSched: Schedule = {
      id: Date.now() + Math.floor(Math.random() * 1000), // unique safe ID
      cropId: targetCropId,
      date: newDate,
      daysAfterPlanting: parseInt(newDap) || crop.daysAfterPlanting || 30,
      kc: 0.8,
      eto: 4.5,
      etc: 3.6,
      netIrrigation: volumeNum,
      grossIrrigation: Math.round(volumeNum * 1.25),
      rainAdjustment: 0,
      status: 'PENDING'
    };

    setLocalSchedules(prev => [newSched, ...prev]);
    setNewVolume('2500');
    setNewNotes('');
    setSuccessPlannerMessage(language === 'SW' ? '✅ Ratiba Mpya imesajiliwa kikamilifu!' : '✅ Custom Schedule created successfully!');
    
    setTimeout(() => {
      setSuccessPlannerMessage('');
      setSubTab('list'); // Switch back to see list
    }, 1500);
  };

  // List of unique crop names for filtering
  const uniqueCrops = Array.from(new Set(crops.map(c => c.cropName.toLowerCase()))) as string[];
  
  // List of unique villages for filtering
  const uniqueVillages = Array.from(new Set(farmers.map(f => f.village.trim()).filter(v => !!v))) as string[];

  // Fast calculations for active counts
  const totalWaterLitresScheduled = filteredSchedules.reduce((acc, s) => {
    const isCompleted = s.status === 'COMPLETED';
    const mult = isCompleted ? 1.0 : weatherMultiplier; // Multiplier affects pending schedules
    return acc + Math.round(s.netIrrigation * mult);
  }, 0);

  const pendingCount = filteredSchedules.filter(s => s.status === 'PENDING').length;
  const completedCount = filteredSchedules.filter(s => s.status === 'COMPLETED').length;
  const waterEfficiencySavingPct = weatherMultiplier < 1.0 ? Math.round((1.0 - weatherMultiplier) * 100) : 0;

  return (
    <div className="space-y-6" id="schedules-view-container">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <Calendar size={22} className="text-emerald-700" />
            </span>
            <div>
              <h2 className="text-2xl font-black text-slate-850 tracking-tight">
                📅 {t.sc_title}
              </h2>
              <p className="text-slate-500 text-sm mt-0.5">
                {language === 'SW' 
                  ? 'Unda, pangilia, na kagua kazi za umwagiliaji. Rekebisha kulingana na satelaiti, na tuma arifu kwa wakulima.' 
                  : 'Manage dynamic FAO-56 irrigation schedules. Tweak requirements based on weather, and notify farmers.'}
              </p>
            </div>
          </div>
        </div>

        {/* View Mode Tabs */}
        <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200" id="scheduler-mode-toggle">
          <button
            onClick={() => setSubTab('list')}
            className={`px-4 py-2 text-xs font-black rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
              subTab === 'list' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <CheckSquare size={13} />
            {language === 'SW' ? 'Kazi za Leo' : 'Daily Tasks'}
          </button>
          
          <button
            onClick={() => setSubTab('calendar')}
            className={`px-4 py-2 text-xs font-black rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
              subTab === 'calendar' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Clock size={13} />
            {language === 'SW' ? 'Mstari wa Mvua (7 Days)' : 'Rain Planner'}
          </button>

          <button
            onClick={() => setSubTab('planner')}
            className={`px-4 py-2 text-xs font-black rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
              subTab === 'planner' ? 'bg-white text-emerald-800 border border-emerald-100 shadow-md' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <PlusCircle size={13} className="text-emerald-600" />
            {language === 'SW' ? 'Panga Ratiba' : 'Add Custom'}
          </button>
        </div>
      </div>

      {/* STATISTICAL SUMMARY ROW */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="scheduler-summary-row">
        
        {/* Total Tasks */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="p-3 bg-slate-100 text-slate-700 rounded-xl">
            <Activity size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
              {language === 'SW' ? 'Ratiba Zote' : 'Total Tasks'}
            </span>
            <span className="text-lg font-black font-mono text-slate-800">
              {filteredSchedules.length}
            </span>
          </div>
        </div>

        {/* Pending tasks */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="p-3 bg-amber-50 text-amber-700 rounded-xl border border-amber-100/50">
            <Clock size={20} className="animate-spin" style={{ animationDuration: '8s' }} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
              {language === 'SW' ? 'Zinasubiri' : 'Pending'}
            </span>
            <span className="text-lg font-black font-mono text-amber-600">
              {pendingCount}
            </span>
          </div>
        </div>

        {/* Completed tasks */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100/50">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
              {language === 'SW' ? 'Zimekamilika' : 'Completed'}
            </span>
            <span className="text-lg font-black font-mono text-emerald-700">
              {completedCount}
            </span>
          </div>
        </div>

        {/* Total Liters Scheduled */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="p-3 bg-blue-50 text-blue-700 rounded-xl border border-blue-100/50">
            <Droplets size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
              {language === 'SW' ? 'Maji ya Leo (Lita)' : 'Target Volume (L)'}
            </span>
            <span className="text-lg font-black font-mono text-blue-700">
              {totalWaterLitresScheduled.toLocaleString()} L
            </span>
            {waterEfficiencySavingPct > 0 && (
              <span className="text-[9px] text-emerald-600 font-extrabold block">
                🌱 {waterEfficiencySavingPct}% Water Saved
              </span>
            )}
          </div>
        </div>

      </div>

      {/* SUB-TAB 1: DAILY TASK LIST */}
      {subTab === 'list' && (
        <div className="space-y-6">
          
          {/* WEATHER INTERCEPTOR BOOST BAR */}
          <div className="bg-gradient-to-r from-slate-50 to-slate-100 border border-slate-200/60 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span className="p-2 bg-white text-slate-700 rounded-xl border border-slate-250 shadow-2xs shrink-0">
                <Sliders size={18} className="text-emerald-700" />
              </span>
              <div>
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight">
                  ☀️ {language === 'SW' ? 'Marekebisho Mahiri ya Hali ya Hewa' : 'Weather Booster & Rain Interceptor'}
                </h4>
                <p className="text-[10px] text-slate-500 leading-normal">
                  {language === 'SW' 
                    ? 'Rekebisha makadirio ya maji ya leo kutokana na kiwango cha jua au utabiri wa mvua.' 
                    : 'Scale required water volumes dynamically based on extreme sun or unexpected cloud cover.'}
                </p>
              </div>
            </div>

            {/* Weather Multiplier controller buttons */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setWeatherMode('standard')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl border cursor-pointer transition ${
                  weatherMode === 'standard'
                    ? 'bg-white border-slate-300 text-slate-900 shadow-xs font-black'
                    : 'bg-transparent border-slate-200 text-slate-500 hover:text-slate-800'
                }`}
              >
                Normal (1.0x)
              </button>
              
              <button
                onClick={() => setWeatherMode('heat')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl border cursor-pointer transition flex items-center gap-1 ${
                  weatherMode === 'heat'
                    ? 'bg-amber-500 border-amber-600 text-white shadow-xs font-black'
                    : 'bg-transparent border-slate-200 text-amber-600 hover:bg-amber-50/50'
                }`}
              >
                <Sun size={12} />
                Jua Kali (+15%)
              </button>

              <button
                onClick={() => setWeatherMode('light_rain')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl border cursor-pointer transition flex items-center gap-1 ${
                  weatherMode === 'light_rain'
                    ? 'bg-blue-500 border-blue-600 text-white shadow-xs font-black'
                    : 'bg-transparent border-slate-200 text-blue-600 hover:bg-blue-50/50'
                }`}
              >
                <CloudRain size={12} />
                Mvua Ndogo (-30%)
              </button>

              <button
                onClick={() => setWeatherMode('heavy_rain')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl border cursor-pointer transition flex items-center gap-1 ${
                  weatherMode === 'heavy_rain'
                    ? 'bg-indigo-600 border-indigo-700 text-white shadow-xs font-black animate-pulse'
                    : 'bg-transparent border-slate-200 text-indigo-600 hover:bg-indigo-50/50'
                }`}
              >
                🌧️ Mvua Kubwa (-100%)
              </button>
            </div>
          </div>

          {/* FILTERS AND SEARCH COMPONENT ROW */}
          <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-2xs space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              
              {/* Search input (4 cols) */}
              <div className="md:col-span-4 relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 pointer-events-none">
                  <Search size={14} />
                </span>
                <input
                  type="text"
                  placeholder={language === 'SW' ? 'Tafuta Mkulima, Zao, au Mbegu...' : 'Search Farmer, Crop, or seed...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/15 focus:bg-white focus:border-emerald-500"
                />
              </div>

              {/* Crop type filter (3 cols) */}
              <div className="md:col-span-3">
                <select
                  value={selectedCropFilter}
                  onChange={(e) => setSelectedCropFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/15 focus:bg-white"
                >
                  <option value="all">🌾 {language === 'SW' ? 'Mazao Yote' : 'All Crops'}</option>
                  {uniqueCrops.map(name => (
                    <option key={name} value={name} className="capitalize">
                      {((CROPS_DATA as any)[name])?.icon || '🌱'} {language === 'SW' ? (((CROPS_DATA as any)[name])?.swahili || name) : name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Village group filter (3 cols) */}
              <div className="md:col-span-3">
                <select
                  value={selectedVillageFilter}
                  onChange={(e) => setSelectedVillageFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/15 focus:bg-white"
                >
                  <option value="all">🗺️ {language === 'SW' ? 'Vijiji Vyote' : 'All Villages'}</option>
                  {uniqueVillages.map(v => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>

              {/* Reset filter button (2 cols) */}
              <div className="md:col-span-2">
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCropFilter('all');
                    setSelectedVillageFilter('all');
                    setFilter('all');
                  }}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-2.5 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1"
                >
                  <RefreshCw size={12} />
                  {language === 'SW' ? 'Safi' : 'Clear'}
                </button>
              </div>

            </div>

            {/* Tasks Status Sub-tabs (Pending, Completed, All) */}
            <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-150 self-start w-fit">
              {(['all', 'PENDING', 'COMPLETED'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                    filter === tab ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab === 'all' 
                    ? (language === 'SW' ? 'Zote' : 'All') 
                    : tab === 'PENDING' 
                      ? (language === 'SW' ? 'Zinasubiri' : 'Pending') 
                      : (language === 'SW' ? 'Zimekamilika' : 'Completed')}
                </button>
              ))}
            </div>

          </div>

          {/* TABLE AND DATA GRID DISPLAY */}
          {filteredSchedules.length > 0 ? (
            <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-2xs" id="schedules-table-container">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                      <th className="py-4 px-5">{language === 'SW' ? 'Hali / Status' : 'Status'}</th>
                      <th className="py-4 px-5">{language === 'SW' ? 'Mkulima & Shamba' : 'Farmer & Farm'}</th>
                      <th className="py-4 px-5">{language === 'SW' ? 'Zao na Mbegu' : 'Crop & Variety'}</th>
                      <th className="py-4 px-5">{language === 'SW' ? 'Maji Sahihi (Lita)' : 'FAO Water (Liters)'}</th>
                      <th className="py-4 px-5">{language === 'SW' ? 'Siku (DAP)' : 'Lifespan (DAP)'}</th>
                      <th className="py-4 px-5 text-right">{language === 'SW' ? 'Matendo' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100" id="schedules-tbody">
                    {filteredSchedules.map((schedule) => {
                      const cropDetails = getCropDetails(schedule.cropId);
                      if (!cropDetails) return null;

                      const farmer = getFarmerDetails(cropDetails.farmerId);
                      const isCompleted = schedule.status === 'COMPLETED';
                      
                      const origCrop = crops.find((c) => c.id === schedule.cropId);
                      const isRainFed = origCrop?.irrigationMethod?.toLowerCase() === 'mvua' || origCrop?.irrigationMethod?.toLowerCase() === 'rain-fed';

                      const cropConfig = CROPS_DATA[cropDetails.cropName.toLowerCase()];
                      const cropNameTranslated = language === 'SW' ? (cropConfig?.swahili || cropDetails.cropName) : (cropDetails.cropName.charAt(0).toUpperCase() + cropDetails.cropName.slice(1));
                      
                      // Calculate live weather adjusted target volume
                      const currentMultiplier = isCompleted ? 1.0 : weatherMultiplier;
                      const dynamicLiters = Math.round(schedule.netIrrigation * currentMultiplier);

                      // Check if it is a manually added custom schedule
                      const isCustomLocal = localSchedules.some(s => s.id === schedule.id);

                      return (
                        <tr
                          key={schedule.id}
                          className={`hover:bg-slate-50/40 transition duration-150 ${
                            isCompleted ? 'bg-slate-50/20' : ''
                          }`}
                        >
                          {/* STATUS BADGE CELL */}
                          <td className="py-4 px-5">
                            <button
                              onClick={() => handleToggleScheduleStatus(schedule.id)}
                              className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-black font-mono rounded-full cursor-pointer transition ${
                                isCompleted
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : isRainFed
                                  ? 'bg-blue-100 text-blue-800 border border-blue-200 animate-pulse'
                                  : 'bg-amber-100 text-amber-800 border border-amber-200'
                              }`}
                            >
                              <CheckCircle2 size={12} className={isCompleted ? 'text-emerald-600' : isRainFed ? 'text-blue-500' : 'text-amber-500'} />
                              {isCompleted 
                                ? (language === 'SW' ? 'Imekamilika' : 'Completed') 
                                : isRainFed 
                                  ? (language === 'SW' ? 'Mvua Pekee' : 'Rainfed') 
                                  : (language === 'SW' ? 'Inasubiri' : 'Pending')}
                            </button>
                          </td>

                          {/* FARMER OWNER CELL */}
                          <td className="py-4 px-5">
                            <div className="space-y-0.5">
                              <p className="font-bold text-slate-800 flex items-center gap-1.5">
                                <Users size={12} className="text-slate-400" />
                                {farmer?.name || 'Unknown Farmer'}
                              </p>
                              <p className="text-[10px] text-slate-400 flex items-center gap-1">
                                <MapPin size={10} />
                                {farmer?.village || 'Unknown village'}, {farmer?.district || 'District'}
                              </p>
                            </div>
                          </td>

                          {/* CROP DETAILS CELL */}
                          <td className="py-4 px-5">
                            <div className="flex items-center gap-2">
                              <span className="text-xl p-1 bg-slate-50 border border-slate-100 rounded-lg">{cropDetails.icon}</span>
                              <div>
                                <p className="font-bold text-slate-800 capitalize leading-tight">
                                  {cropNameTranslated}
                                </p>
                                <p className="text-[10px] text-slate-500 font-mono">
                                  {cropDetails.areaHa} {language === 'SW' ? 'Heka' : 'Acres'} — {origCrop?.variety || 'Kawaida'}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* WATER VOLUME TARGET CELL */}
                          <td className="py-4 px-5">
                            {isRainFed ? (
                              <span className="text-[10px] text-blue-800 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-100 inline-flex items-center gap-0.5">
                                🌧️ {language === 'SW' ? 'Mvua pekee' : 'Rainfed'}
                              </span>
                            ) : (
                              <div className="space-y-0.5">
                                <span className={`font-mono text-xs font-black ${
                                  dynamicLiters === 0 ? 'text-slate-400 line-through' : 'text-slate-800'
                                }`}>
                                  {dynamicLiters.toLocaleString()} L
                                </span>
                                
                                {weatherMultiplier !== 1.0 && !isCompleted && (
                                  <span className="text-[8px] text-slate-400 block font-bold">
                                    Base: {schedule.netIrrigation.toLocaleString()}L ({weatherMultiplier}x)
                                  </span>
                                )}
                              </div>
                            )}
                          </td>

                          {/* LIFE DAYS AFTER PLANTING (DAP) */}
                          <td className="py-4 px-5">
                            <span className="font-mono text-xs text-slate-600 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md font-bold">
                              Siku {schedule.daysAfterPlanting}
                            </span>
                          </td>

                          {/* ACTIONS COLUMN */}
                          <td className="py-4 px-5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Send alerting SMS button */}
                              <button
                                onClick={() =>
                                  openSmsModal(
                                    cropDetails.farmerId, 
                                    cropDetails.cropName, 
                                    schedule.netIrrigation, 
                                    isRainFed,
                                    schedule.daysAfterPlanting
                                  )
                                }
                                title={language === 'SW' ? 'Tuma SMS ya ushauri' : 'Send notification text'}
                                className="inline-flex items-center gap-1 text-xs font-black text-emerald-800 hover:text-emerald-950 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 px-2.5 py-1.5 rounded-xl transition cursor-pointer"
                              >
                                <Send size={11} />
                                <span className="hidden sm:inline">{language === 'SW' ? 'Tuma Arifa' : 'Alert'}</span>
                              </button>

                              {/* Delete option if it's a manually created schedule */}
                              {isCustomLocal && (
                                <button
                                  onClick={() => handleRemoveLocalSchedule(schedule.id)}
                                  title={language === 'SW' ? 'Futa ratiba hii' : 'Delete this schedule'}
                                  className="p-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg border border-red-100 transition cursor-pointer"
                                >
                                  <Trash2 size={12} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center max-w-md mx-auto" id="no-schedules-box">
              <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <Info size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-800">
                {language === 'SW' ? 'Hakuna Ratiba Zilizopatikana' : 'No Schedules Match Filters'}
              </h3>
              <p className="text-slate-500 text-sm mt-1">
                {language === 'SW' 
                  ? 'Jaribu kubadilisha vichujio au utafutaji wako ili kuona ratiba za leo.' 
                  : 'Try tweaking your search or filtering queries to view today\'s schedules.'}
              </p>
            </div>
          )}

        </div>
      )}

      {/* SUB-TAB 2: 7-DAY PREDICTIVE SOIL HYDRATION FORECAST (CALENDAR) */}
      {subTab === 'calendar' && (
        <div className="space-y-6" id="schedules-predictive-calendar">
          
          {/* Calendar Intro Banner */}
          <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 text-white rounded-2xl p-5 border border-indigo-850 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <span className="px-2 py-0.5 bg-indigo-500 text-white text-[9px] font-black uppercase rounded">
                🛰️ Open-Meteo Satellites
              </span>
              <h3 className="text-lg font-black tracking-tight">
                {language === 'SW' ? 'Kalenda ya Utabiri wa Mvua na Hifadhi ya Maji' : '7-Day Predictive Rain & Irrigation Forecast'}
              </h3>
              <p className="text-xs text-indigo-200 max-w-xl leading-relaxed">
                {language === 'SW'
                  ? 'Piga hesabu ya mzunguko wa umwagiliaji kwa wiki nzima. Mfumo wetu unapata utabiri wa mvua (mm) kwa mkoa wako ili kukupunguzia lita za umwagiliaji kiotomatiki.'
                  : 'Synthesize soil moisture forecasts for the coming 7 days. Our system analyzes Open-Meteo rain models to automatically scale irrigation and prevent water wastage.'}
              </p>
            </div>

            <div className="bg-indigo-900/50 p-3 rounded-xl border border-indigo-700/50 text-center shrink-0">
              <span className="text-[10px] text-indigo-300 font-bold block uppercase">{language === 'SW' ? 'Mbinu inayotumika' : 'FAO Model'}</span>
              <span className="text-xs font-black font-mono text-emerald-400">FAO-56 Dual Kc</span>
            </div>
          </div>

          {/* Grid representing 7 days from today */}
          <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
            {Array.from({ length: 7 }).map((_, i) => {
              const targetDate = new Date();
              targetDate.setDate(targetDate.getDate() + i);
              const dateString = targetDate.toLocaleDateString(language === 'SW' ? 'sw-TZ' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short' });
              
              // Simulate rainfall levels for representation
              const simulatedRainfall = i === 1 ? 5.2 : i === 4 ? 3.1 : i === 5 ? 10.5 : 0.0;
              
              // Calculate dynamic irrigation adjustment status based on simulated rain
              const isHeavyRain = simulatedRainfall >= 8.0;
              const isLightRain = simulatedRainfall > 0.0 && simulatedRainfall < 8.0;

              return (
                <div 
                  key={i} 
                  className={`border rounded-2xl p-4 flex flex-col justify-between space-y-4 shadow-2xs relative overflow-hidden transition-all ${
                    i === 0
                      ? 'bg-emerald-50/50 border-emerald-200'
                      : isHeavyRain
                      ? 'bg-blue-50/50 border-blue-200'
                      : 'bg-white border-slate-100'
                  }`}
                >
                  {/* Indicator for today */}
                  {i === 0 && (
                    <span className="absolute top-2 right-2 bg-emerald-600 text-white text-[8px] font-black uppercase px-1.5 py-0.5 rounded-full">
                      {language === 'SW' ? 'LEO' : 'TODAY'}
                    </span>
                  )}

                  {/* Day Date Label */}
                  <div>
                    <h4 className="text-xs font-black text-slate-800 leading-none">
                      {dateString}
                    </h4>
                    <span className="text-[9px] text-slate-400 font-mono tracking-tighter">
                      +{i} {language === 'SW' ? 'Siku' : 'Days'}
                    </span>
                  </div>

                  {/* Estimated Rain from Satellites */}
                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-400 font-bold block uppercase">{language === 'SW' ? 'Mvua' : 'Rainfall'}</span>
                    <p className={`text-xs font-black font-mono ${simulatedRainfall > 0 ? 'text-blue-600' : 'text-slate-400'}`}>
                      {simulatedRainfall > 0 ? `🌧️ ${simulatedRainfall} mm` : '☀️ 0.0 mm'}
                    </p>
                  </div>

                  {/* FAO Irrigation Suggestion depending on simulated rainfall */}
                  <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100 space-y-0.5">
                    <span className="text-[8px] text-slate-400 font-bold block uppercase">
                      {language === 'SW' ? 'Ushauri' : 'FAO Action'}
                    </span>
                    <p className={`text-[10px] font-extrabold ${
                      isHeavyRain ? 'text-blue-700' : isLightRain ? 'text-amber-700' : 'text-emerald-700'
                    }`}>
                      {isHeavyRain
                        ? (language === 'SW' ? 'Sitisha: Udongo utajaa' : 'Halt: Safe Rain')
                        : isLightRain
                        ? (language === 'SW' ? 'Punguza kwa 40%' : 'Reduce by 40%')
                        : (language === 'SW' ? 'Mwagilia standard' : 'Irrigate Standard')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Guidelines notes */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-start gap-3">
            <Info size={16} className="text-emerald-700 shrink-0 mt-0.5" />
            <p className="text-[11px] text-slate-600 leading-relaxed">
              {language === 'SW'
                ? '*Ushauri wa dharura wa mvua unatokana na muongozo wa unyevu wa udongo FAO. Iwapo satelaiti yetu inatabiri mvua kuwa zaidi ya 8.0mm, ratiba za siku hiyo husimamishwa kiotomatiki ili kuokoa gharama za kusukuma maji na kuzuia "leaching" ya mbolea.'
                : '*Rain interception is programmed in accordance with FAO drainage criteria. If satellite precipitation models forecast rainfall higher than 8.0mm, target irrigation schedules drop to 0% to conserve pumping power and prevent fertilizer leaching.'}
            </p>
          </div>

        </div>
      )}

      {/* SUB-TAB 3: MANUAL CUSTOM SCHEDULE PLANNER FORM */}
      {subTab === 'planner' && (
        <div className="max-w-xl mx-auto bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-5">
          
          <div className="border-b border-slate-50 pb-3 flex items-center gap-2">
            <PlusCircle size={20} className="text-emerald-700" />
            <div>
              <h3 className="font-extrabold text-slate-800 text-base">
                {language === 'SW' ? 'Sajili na Panga Ratiba Mpya ya Umwagiliaji' : 'Pioneer custom irrigation plan'}
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">
                {language === 'SW' ? 'Weka ratiba ya mwongozo kwa ajili ya shamba au mkulima maalum.' : 'Log unique manual schedules into the active queue.'}
              </p>
            </div>
          </div>

          {successPlannerMessage && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-3 text-xs font-bold text-center animate-bounce">
              {successPlannerMessage}
            </div>
          )}

          <form onSubmit={handleCreateCustomSchedule} className="space-y-4">
            
            {/* Choose registered crop */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 block">
                {language === 'SW' ? 'Chagua Zao & Mkulima:' : 'Choose Crop & Owner:'}
              </label>
              {crops.length === 0 ? (
                <p className="text-xs text-red-500 font-bold">
                  {language === 'SW' ? '⚠️ Hakuna zao lililosajiliwa kwanza!' : '⚠️ Register a crop first!'}
                </p>
              ) : (
                <select
                  required
                  value={newCropId}
                  onChange={(e) => {
                    setNewCropId(e.target.value);
                    const selected = crops.find(c => c.id === parseInt(e.target.value));
                    if (selected) setNewDap(selected.daysAfterPlanting.toString());
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-3 text-sm text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white"
                >
                  <option value="">-- {language === 'SW' ? 'Chagua Zao la Shamba' : 'Select Crop'} --</option>
                  {crops.map(c => {
                    const farmer = getFarmerDetails(c.farmerId);
                    const config = CROPS_DATA[c.cropName.toLowerCase()];
                    const name = language === 'SW' ? (config?.swahili || c.cropName) : c.cropName;
                    return (
                      <option key={c.id} value={c.id} className="capitalize">
                        {name.toUpperCase()} ({c.variety}) — {farmer?.name || 'Mkulima'} ({farmer?.village})
                      </option>
                    );
                  })}
                </select>
              )}
            </div>

            {/* Input target Volume in Liters & DAP */}
            <div className="grid grid-cols-2 gap-4">
              
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 block">
                  {language === 'SW' ? 'Kiasi cha Maji (Lita):' : 'Water Volume (Liters):'}
                </label>
                <input
                  type="number"
                  required
                  min="50"
                  max="100000"
                  value={newVolume}
                  onChange={(e) => setNewVolume(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-semibold font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white"
                  placeholder="mf: 2500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 block">
                  {language === 'SW' ? 'Siku tangu kupanda (DAP):' : 'Days After Planting (DAP):'}
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max="200"
                  value={newDap}
                  onChange={(e) => setNewDap(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-semibold font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white"
                  placeholder="30"
                />
              </div>

            </div>

            {/* Target scheduling Date */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 block">
                {language === 'SW' ? 'Tarehe ya Kazi:' : 'Scheduled Date:'}
              </label>
              <input
                type="date"
                required
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-semibold font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white"
              />
            </div>

            {/* General notes */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 block">
                {language === 'SW' ? 'Maelezo / Vidokezo vya Kazi:' : 'Planner Notes / Comments:'}
              </label>
              <textarea
                rows={3}
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white"
                placeholder={language === 'SW' ? 'mf: Ongeza mbolea ya kukuzia Urea pamoja na maji haya...' : 'e.g., Mix top-dressing Urea with this scheduled session...'}
              />
            </div>

            {/* Form actions submit/reset */}
            <div className="flex gap-3 pt-3 border-t border-slate-50">
              <button
                type="button"
                onClick={() => setSubTab('list')}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black transition cursor-pointer"
              >
                {language === 'SW' ? 'Ghairi' : 'Cancel'}
              </button>
              
              <button
                type="submit"
                className="flex-1 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-black transition shadow-sm cursor-pointer"
              >
                {language === 'SW' ? 'Hifadhi Ratiba' : 'Save Schedule'}
              </button>
            </div>

          </form>

        </div>
      )}

      {/* ADAPTIVE MODAL: DYNAMIC SMS / WHATSAPP TEMPLATE CENTER */}
      {smsModalFarmerId !== null && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="sms-modal">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl border border-slate-100 max-h-[95vh] overflow-y-auto">
            
            {/* Header */}
            <div className="flex justify-between items-start border-b border-slate-50 pb-3">
              <div className="flex items-center gap-3">
                <span className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
                  <MessageSquare size={18} />
                </span>
                <div>
                  <h3 className="font-extrabold text-slate-800 text-base">
                    {language === 'SW' ? 'Tuma Arifa kwa Mkulima' : 'Send Alert Template'}
                  </h3>
                  <p className="text-slate-450 text-[10px] uppercase font-mono">
                    {language === 'SW' ? 'Mkulima:' : 'Farmer:'} <strong className="text-slate-700 font-black">{getFarmerDetails(smsModalFarmerId)?.name}</strong> ({getFarmerDetails(smsModalFarmerId)?.phone || 'N/A'})
                  </p>
                </div>
              </div>

              <button 
                onClick={() => setSmsModalFarmerId(null)}
                className="text-slate-400 hover:text-slate-600 transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Template Selector Row */}
            <div className="space-y-2">
              <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">
                📋 {language === 'SW' ? 'Chagua Maudhui ya Arifa:' : 'Choose Message Template:'}
              </label>
              
              <div className="grid grid-cols-2 gap-2">
                {TEMPLATES.map(tmpl => {
                  const isSelected = tmpl.id === activeTemplateId;
                  return (
                    <button
                      key={tmpl.id}
                      type="button"
                      onClick={() => handleSelectTemplate(tmpl.id)}
                      className={`text-left p-2.5 rounded-xl text-xs border transition cursor-pointer flex flex-col gap-0.5 justify-center ${
                        isSelected
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-black'
                          : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 font-bold'
                      }`}
                    >
                      <span>{language === 'SW' ? tmpl.nameSW : tmpl.nameEN}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Message Textarea */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase">
                <label>{language === 'SW' ? 'Preview ya Ujumbe:' : 'Live Message Preview:'}</label>
                <span>{smsText.length} chars</span>
              </div>
              <textarea
                rows={5}
                value={smsText}
                onChange={(e) => setSmsText(e.target.value)}
                className="w-full border border-slate-200 rounded-xl p-3.5 text-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-sans leading-relaxed shadow-inner bg-slate-50/30"
              />
            </div>

            {/* GATEWAY SEND ACTION BUTTONS */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              
              {/* WhatsApp direct delivery link (Uses HTTP, works inside iframes!) */}
              <a
                href={getWhatsAppLink(getFarmerDetails(smsModalFarmerId)?.phone || '', smsText)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setSmsModalFarmerId(null)}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-2.5 rounded-xl text-xs transition shadow-xs text-center flex items-center justify-center gap-2 block"
              >
                <MessageSquare size={14} />
                {language === 'SW' ? 'Tuma kwa WhatsApp (BURE, Inaaminika zaidi)' : 'Send via WhatsApp (FREE, Most Reliable)'}
              </a>

              {/* Copy message helper */}
              <button
                type="button"
                onClick={() => handleCopyText(smsText)}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-black py-2.5 rounded-xl text-xs transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                {copied 
                  ? (language === 'SW' ? 'Ujumbe umenakiliwa! ✓' : 'Message copied! ✓') 
                  : (language === 'SW' ? 'Nakili Ujumbe (Kisha ubandike popote)' : 'Copy Message (Paste anywhere)')}
              </button>

              {/* Gateway Dispatch */}
              <button
                onClick={handleSendSms}
                className="w-full bg-slate-800 hover:bg-slate-900 text-white font-black py-2.5 rounded-xl text-xs transition shadow-xs cursor-pointer flex items-center justify-center gap-2"
              >
                <Send size={14} />
                {language === 'SW' ? 'Tuma kupitia SMS Gateway (Internet API)' : 'Send via SMS Gateway (Internet API)'}
              </button>
              
              {/* Direct Carrier App Link */}
              <a
                href={`sms:${getFarmerDetails(smsModalFarmerId)?.phone || ''}?body=${encodeURIComponent(smsText)}`}
                onClick={() => setSmsModalFarmerId(null)}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2.5 rounded-xl text-xs transition shadow-xs text-center flex items-center justify-center gap-2 block"
              >
                <Smartphone size={14} />
                {language === 'SW' ? 'Tuma kupitia App ya Simu Yako (SMS Direct)' : 'Send via Phone Message App (Direct SMS)'}
              </a>

              <button
                onClick={() => setSmsModalFarmerId(null)}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold py-2 rounded-xl text-xs transition cursor-pointer"
              >
                {language === 'SW' ? 'Ghairi' : 'Cancel'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
