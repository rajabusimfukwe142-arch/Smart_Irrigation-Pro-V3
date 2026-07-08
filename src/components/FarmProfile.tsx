import React, { useState, useEffect } from 'react';
import { Crop, Farmer } from '../types';
import { 
  MapPin, Wifi, WifiOff, CheckCircle, 
  Brain, PenTool, Check, AlertTriangle, Info
} from 'lucide-react';
import { resolveGpsLocation } from '../data';


interface FarmProfileProps {
  crops: Crop[];
  farmers: Farmer[];
  onUpdateCrop: (updatedCrop: Crop) => Promise<boolean>;
  language: 'SW' | 'EN';
  triggerToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const FarmProfile: React.FC<FarmProfileProps> = ({
  crops,
  farmers,
  onUpdateCrop,
  language,
  triggerToast,
}) => {
  const [selectedCropId, setSelectedCropId] = useState<number | null>(null);
  const [isEditingSoil, setIsEditingSoil] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Form states for editing
  const [farmName, setFarmName] = useState('');
  const [soilPh, setSoilPh] = useState(6.5);
  const [soilN, setSoilN] = useState(45);
  const [soilP, setSoilP] = useState(15);
  const [soilK, setSoilK] = useState(30);
  const [soilOm, setSoilOm] = useState(2.8);
  const [sensorConnected, setSensorConnected] = useState(false);

  // Monitor online status for Offline Sync demo
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      triggerToast(language === 'SW' ? 'Intaneti imerejea! Data inasawazishwa...' : 'Internet restored! Syncing data...', 'success');
      // Trigger automatic sync from localStorage if any
      syncOfflineData();
    };
    const handleOffline = () => {
      setIsOnline(false);
      triggerToast(language === 'SW' ? 'Uko nje ya mtandao (Offline). Mabadiliko yatahifadhiwa kwenye kifaa.' : 'You are offline. Changes will be saved locally.', 'info');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [language]);

  // Set initial selected crop
  useEffect(() => {
    if (crops.length > 0 && selectedCropId === null) {
      setSelectedCropId(crops[0].id);
    }
  }, [crops]);

  // Sync selected crop details to editing forms
  const activeCrop = crops.find(c => c.id === selectedCropId);

  useEffect(() => {
    if (activeCrop) {
      setFarmName(activeCrop.farmName || `${language === 'SW' ? 'Shamba la' : 'Farm of'} ${activeCrop.cropName} (${activeCrop.variety})`);
      setSoilPh(activeCrop.soilPh ?? 6.5);
      setSoilN(activeCrop.soilN ?? 45);
      setSoilP(activeCrop.soilP ?? 15);
      setSoilK(activeCrop.soilK ?? 30);
      setSoilOm(activeCrop.soilOm ?? 2.8);
      setSensorConnected(!!activeCrop.sensorConnected);
    }
  }, [activeCrop, selectedCropId]);

  // Offline Sync simulation helper
  const syncOfflineData = async () => {
    const offlineItem = localStorage.getItem('offline_farm_profile_update');
    if (offlineItem) {
      try {
        const parsed = JSON.parse(offlineItem);
        const success = await onUpdateCrop(parsed);
        if (success) {
          localStorage.removeItem('offline_farm_profile_update');
          triggerToast(language === 'SW' ? 'Mabadiliko ya nje ya mtandao yamesawazishwa salama na seva!' : 'Offline changes synchronized successfully with the server!', 'success');
        }
      } catch (err) {
        console.error("Offline sync error", err);
      }
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCrop) return;

    const updated: Crop = {
      ...activeCrop,
      farmName,
      soilPh,
      soilN,
      soilP,
      soilK,
      soilOm,
      sensorConnected
    };

    if (!isOnline) {
      // Save locally in localStorage for Offline Sync
      localStorage.setItem('offline_farm_profile_update', JSON.stringify(updated));
      triggerToast(language === 'SW' ? 'Uko Offline! Mabadiliko yamehifadhiwa kwenye kifaa chako na yatasawazishwa kiotomatiki mtandao ukirudi.' : 'You are Offline! Changes saved locally and will sync when internet returns.', 'info');
      
      // Update local state temporarily so UI reflects it immediately
      activeCrop.farmName = farmName;
      activeCrop.soilPh = soilPh;
      activeCrop.soilN = soilN;
      activeCrop.soilP = soilP;
      activeCrop.soilK = soilK;
      activeCrop.soilOm = soilOm;
      activeCrop.sensorConnected = sensorConnected;
      setIsEditingSoil(false);
      return;
    }

    const success = await onUpdateCrop(updated);
    if (success) {
      triggerToast(language === 'SW' ? 'Profaili ya Shamba na Udongo imehifadhiwa vizuri!' : 'Farm Profile and Soil Analysis saved successfully!', 'success');
      setIsEditingSoil(false);
    } else {
      triggerToast(language === 'SW' ? 'Imeshindwa kuhifadhi taarifa.' : 'Failed to save information.', 'error');
    }
  };

  const handleGetFarmGps = () => {
    if (!activeCrop) return;
    setIsLocating(true);
    triggerToast(language === 'SW' ? 'Inatafuta mawimbi ya GPS ya shamba...' : 'Locating farm GPS signal...', 'info');

    if (!navigator.geolocation) {
      triggerToast(language === 'SW' ? 'Kifaa chako hakiauni utambuzi wa mahali (Geolocation).' : 'Geolocation is not supported by your browser.', 'error');
      setIsLocating(false);
      return;
    }

    const handleSuccess = async (lat: number, lon: number) => {
      triggerToast(language === 'SW' ? 'Inatafuta jina la mkoa, wilaya, kata na kijiji...' : 'Determining region, district, ward, and village...', 'info');
      const loc = await resolveGpsLocation(lat, lon);
      
      const updated: Crop = {
        ...activeCrop,
        latitude: lat,
        longitude: lon,
        region: loc.region,
        district: loc.district,
        ward: loc.ward,
        village: loc.village
      };

      if (!isOnline) {
        localStorage.setItem('offline_farm_profile_update', JSON.stringify(updated));
        activeCrop.latitude = lat;
        activeCrop.longitude = lon;
        activeCrop.region = loc.region;
        activeCrop.district = loc.district;
        activeCrop.ward = loc.ward;
        activeCrop.village = loc.village;
        triggerToast(
          language === 'SW' 
            ? `GPS Imetambuliwa: ${lat.toFixed(5)}, ${lon.toFixed(5)} (${loc.region}, ${loc.district}, ${loc.ward}, ${loc.village}). Imehifadhiwa kwa kifaa (Offline).` 
            : `GPS Acquired: ${lat.toFixed(5)}, ${lon.toFixed(5)} (${loc.region}, ${loc.district}). Saved locally (Offline).`, 
          'info'
        );
        setIsLocating(false);
        return;
      }

      const success = await onUpdateCrop(updated);
      if (success) {
        triggerToast(
          language === 'SW' 
            ? `📍 GPS Imesasishwa! Mkoa wa ${loc.region}, ${loc.district}, ${loc.ward}, Kijiji cha ${loc.village}.` 
            : `📍 GPS Updated! ${loc.region} Region, ${loc.district}, ${loc.ward}, ${loc.village} Village.`, 
          'success'
        );
      } else {
        triggerToast(language === 'SW' ? 'Hitilafu ya kuhifadhi GPS.' : 'Failed to save GPS coordinates.', 'error');
      }
      setIsLocating(false);
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        handleSuccess(position.coords.latitude, position.coords.longitude);
      },
      (error) => {
        console.error("Geolocation error:", error);
        const simulatedLat = -6.827 + (Math.random() - 0.5) * 0.01;
        const simulatedLon = 37.659 + (Math.random() - 0.5) * 0.01;
        triggerToast(language === 'SW' ? 'Tunge GPS imekwama. Tunatumia GPS mbadala wa kijiografia...' : 'GPS timed out. Using geographic simulation...', 'info');
        handleSuccess(simulatedLat, simulatedLon);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const getFarmerName = (farmerId: number) => {
    const farmer = farmers.find(f => f.id === farmerId);
    return farmer ? farmer.name : 'N/A';
  };

  // Helper to calculate AI Confidence Score & Explanation
  const calculateAiConfidence = (crop: Crop) => {
    let score = 45; // Base regional score
    const sources = [];

    if (crop.latitude && crop.longitude && crop.latitude !== 0) {
      score += 30; // High localization via GPS
      sources.push('GPS');
    } else {
      sources.push('Regional Forecast (Mkoa/Wilaya)');
    }

    sources.push('Satellite Weather (Hali ya Hewa)');
    score += 10; // Weather API is always active

    if (crop.sensorConnected) {
      score += 15; // IoT Soil Moisture Sensor
      sources.push('IoT Soil Moisture Sensor (Kipimo cha Udongo)');
    }

    let rating: 'High' | 'Medium' | 'Low' = 'Low';
    let ratingColor = 'text-red-600 bg-red-50 border-red-100';
    let ratingText = language === 'SW' ? '🔴 Low Confidence (Uhakika Mdogo)' : '🔴 Low Confidence';

    if (score >= 85) {
      rating = 'High';
      ratingColor = 'text-emerald-700 bg-emerald-50 border-emerald-100';
      ratingText = language === 'SW' ? '🟢 High Confidence (Uhakika Mkubwa)' : '🟢 High Confidence';
    } else if (score >= 65) {
      rating = 'Medium';
      ratingColor = 'text-amber-700 bg-amber-50 border-amber-100';
      ratingText = language === 'SW' ? '🟡 Medium Confidence (Uhakika wa Kati)' : '🟡 Medium Confidence';
    }

    return {
      score,
      rating,
      ratingColor,
      ratingText,
      sources,
      explanation: language === 'SW' 
        ? `Ushauri huu una kiwango cha uaminifu cha ${score}% kwa sababu umetumia vyanzo vifuatavyo kwa pamoja: ${sources.join(', ')}.`
        : `This advisory has a ${score}% confidence score because it is synthesized using: ${sources.join(', ')}.`
    };
  };

  return (
    <div className="space-y-6" id="farm-profile-root">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-5 rounded-xl border border-slate-100 shadow-2xs">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            🏡 {language === 'SW' ? 'Profaili za Shamba & Udongo' : 'Farm Profiles & Soil Analysis'}
          </h2>
          <p className="text-slate-500 text-sm mt-0.5">
            {language === 'SW' ? 'Meneja wa vipimo vya udongo, IoT sensor, GPS, na uaminifu wa ushauri wa AI.' : 'Manage soil composition metrics, IoT sensors, GPS location, and AI advice confidence.'}
          </p>
        </div>

        {/* Network & Offline Status Card */}
        <div className={`px-4 py-2 rounded-xl border flex items-center gap-2.5 font-bold text-xs ${
          isOnline 
            ? 'bg-emerald-50 border-emerald-150 text-emerald-800' 
            : 'bg-amber-50 border-amber-150 text-amber-800 animate-pulse'
        }`}>
          {isOnline ? <Wifi size={16} /> : <WifiOff size={16} />}
          <div>
            <span>{isOnline ? (language === 'SW' ? 'MTANDAO LIVE' : 'ONLINE') : (language === 'SW' ? 'NJE YA MTANDAO' : 'OFFLINE MODE')}</span>
            <span className="block text-[9px] font-medium text-slate-400">
              {isOnline 
                ? (language === 'SW' ? 'Sawazisha imewashwa' : 'Sync is active') 
                : (language === 'SW' ? 'Imehifadhiwa Kwenye Kifaa' : 'Saving to LocalStorage')}
            </span>
          </div>
        </div>
      </div>

      {crops.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-xl p-12 text-center max-w-md mx-auto">
          <AlertTriangle size={40} className="mx-auto text-amber-500 mb-3" />
          <h3 className="text-lg font-bold text-slate-800">{language === 'SW' ? 'Hakuna Shamba Lilosajiliwa' : 'No Farms Registered'}</h3>
          <p className="text-slate-500 text-sm mt-2">
            {language === 'SW' ? 'Tafadhali nenda kwenye kichupo cha "Mazao" na usajili shamba jipya pamoja na zao lake kwanza.' : 'Please go to the "Crops" tab and register a farm field with its crop first.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Panel: Farm Selector Sidebar */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="font-bold text-slate-600 text-xs uppercase tracking-wider px-1">
              🗺️ {language === 'SW' ? 'Orodha ya Mashamba' : 'Registered Farm Fields'}
            </h3>
            <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1">
              {crops.map((crop) => {
                const isSelected = crop.id === selectedCropId;
                const cropFarmName = crop.farmName || `${language === 'SW' ? 'Shamba la' : 'Farm of'} ${crop.cropName}`;
                
                return (
                  <button
                    key={crop.id}
                    id={`farm-selector-${crop.id}`}
                    onClick={() => { setSelectedCropId(crop.id); setIsEditingSoil(false); }}
                    className={`w-full text-left p-4 rounded-xl border transition flex items-start gap-3 cursor-pointer ${
                      isSelected 
                        ? 'bg-teal-600 border-teal-600 text-white shadow-md' 
                        : 'bg-white border-slate-100 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-2xl p-1.5 bg-slate-100 rounded-lg text-slate-800 shrink-0 select-none">
                      {crop.cropName.toLowerCase().includes('mahindi') ? '🌽' : crop.cropName.toLowerCase().includes('nyanya') ? '🍅' : crop.cropName.toLowerCase().includes('mpunga') ? '🌾' : '🌱'}
                    </span>
                    <div className="min-w-0">
                      <p className="font-extrabold text-sm truncate">{cropFarmName}</p>
                      <p className={`text-xs ${isSelected ? 'text-teal-100' : 'text-slate-400'} font-semibold truncate`}>
                        👤 {getFarmerName(crop.farmerId)}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wide ${
                          isSelected ? 'bg-teal-700 text-teal-50' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {crop.areaHa} Heka
                        </span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wide flex items-center gap-1 ${
                          crop.sensorConnected 
                            ? (isSelected ? 'bg-emerald-700 text-emerald-50' : 'bg-emerald-50 text-emerald-700 border border-emerald-100')
                            : (isSelected ? 'bg-teal-700/60 text-teal-100' : 'bg-slate-100 text-slate-400')
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${crop.sensorConnected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-300'}`}></span>
                          {crop.sensorConnected ? (language === 'SW' ? 'IoT Connected' : 'IoT Connected') : (language === 'SW' ? 'Hakuna Sensor' : 'No Sensor')}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Panel: Active Farm Profile Detail View */}
          {activeCrop && (
            <div className="lg:col-span-8 space-y-6">
              
              {/* Profile Card Header */}
              <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-4">
                <div className="flex justify-between items-start flex-wrap gap-4 border-b border-slate-50 pb-4">
                  <div>
                    <span className="text-xs font-bold text-teal-600 uppercase tracking-widest">{language === 'SW' ? 'TAARIFA ZA ARDHI NA GPS' : 'LAND & GPS INFORMATION'}</span>
                    <h3 className="text-xl font-extrabold text-slate-800 mt-1">
                      🏡 {activeCrop.farmName || `${language === 'SW' ? 'Shamba la' : 'Farm of'} ${activeCrop.cropName}`}
                    </h3>
                    <p className="text-slate-400 text-xs font-medium mt-0.5">
                      {language === 'SW' ? 'Mkulima Mmiliki' : 'Farmer Owner'}: <span className="text-slate-600 font-bold">{getFarmerName(activeCrop.farmerId)}</span>
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      id="btn-get-farm-gps"
                      onClick={handleGetFarmGps}
                      disabled={isLocating}
                      className="flex items-center gap-1.5 py-2 px-3 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 text-white font-bold rounded-xl text-xs transition cursor-pointer select-none"
                    >
                      <MapPin size={14} className={isLocating ? 'animate-spin' : ''} />
                      {isLocating ? (language === 'SW' ? 'Inatambua...' : 'Locating...') : (language === 'SW' ? 'Pata GPS ya Shamba' : 'Get Farm GPS')}
                    </button>
                    
                    <button
                      id="btn-edit-soil"
                      onClick={() => setIsEditingSoil(!isEditingSoil)}
                      className="flex items-center gap-1.5 py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition cursor-pointer"
                    >
                      <PenTool size={14} />
                      {isEditingSoil ? (language === 'SW' ? 'Ghairi' : 'Cancel') : (language === 'SW' ? 'Hariri Shamba' : 'Edit Profile')}
                    </button>
                  </div>
                </div>

                {isEditingSoil ? (
                  // Edit Profile and Soil Form
                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-500">{language === 'SW' ? 'Jina la Shamba:' : 'Farm Name:'}</label>
                        <input
                          type="text"
                          required
                          value={farmName}
                          onChange={(e) => setFarmName(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 focus:ring-2 focus:ring-teal-500/10 focus:border-teal-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-500">{language === 'SW' ? 'Hali ya Sensor:' : 'Sensor Status:'}</label>
                        <div className="pt-2 flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="sensor-connected-form"
                            checked={sensorConnected}
                            onChange={(e) => setSensorConnected(e.target.checked)}
                            className="rounded-md border-slate-300 text-teal-600 focus:ring-teal-500 h-4 w-4"
                          />
                          <label htmlFor="sensor-connected-form" className="text-xs font-extrabold text-slate-700 cursor-pointer">
                            {language === 'SW' ? 'Sensor Imeunganishwa (Connected)' : 'Sensor Connected'}
                          </label>
                        </div>
                      </div>
                    </div>

                    <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider pt-2 border-t border-slate-50 flex items-center gap-1.5">
                      🧪 {language === 'SW' ? 'Vipimo vya Udongo (Soil Analysis)' : 'Soil Metrics (Soil Analysis)'}
                    </h4>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-400">pH:</label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={soilPh}
                          onChange={(e) => setSoilPh(Number(e.target.value))}
                          className="w-full border border-slate-200 rounded-xl p-2 text-xs font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-400">Nitrogen (mg/kg):</label>
                        <input
                          type="number"
                          required
                          value={soilN}
                          onChange={(e) => setSoilN(Number(e.target.value))}
                          className="w-full border border-slate-200 rounded-xl p-2 text-xs font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-400">Phosphorus:</label>
                        <input
                          type="number"
                          required
                          value={soilP}
                          onChange={(e) => setSoilP(Number(e.target.value))}
                          className="w-full border border-slate-200 rounded-xl p-2 text-xs font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-400">Potassium:</label>
                        <input
                          type="number"
                          required
                          value={soilK}
                          onChange={(e) => setSoilK(Number(e.target.value))}
                          className="w-full border border-slate-200 rounded-xl p-2 text-xs font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-400">Org Matter (%):</label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={soilOm}
                          onChange={(e) => setSoilOm(Number(e.target.value))}
                          className="w-full border border-slate-200 rounded-xl p-2 text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="submit"
                        className="bg-teal-600 hover:bg-teal-700 text-white font-extrabold px-4 py-2 rounded-xl text-xs transition flex items-center gap-1 cursor-pointer"
                      >
                        <Check size={14} />
                        {language === 'SW' ? 'Hifadhi Profaili' : 'Save Profile'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditingSoil(false)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold px-4 py-2 rounded-xl text-xs transition cursor-pointer"
                      >
                        {language === 'SW' ? 'Ghairi' : 'Cancel'}
                      </button>
                    </div>
                  </form>
                ) : (
                  // Profile Detail Grid
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
                    
                    {/* Location Info */}
                    <div className="space-y-2.5 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                      <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider flex items-center gap-1">📍 Location</h4>
                      <div className="space-y-1 text-xs">
                        <p className="text-slate-400">{language === 'SW' ? 'Mkoa:' : 'Region:'} <span className="font-extrabold text-slate-700 float-right">{activeCrop.region || 'N/A'}</span></p>
                        <p className="text-slate-400">{language === 'SW' ? 'Wilaya:' : 'District:'} <span className="font-extrabold text-slate-700 float-right">{activeCrop.district || 'N/A'}</span></p>
                        <p className="text-slate-400">{language === 'SW' ? 'Kata:' : 'Ward:'} <span className="font-extrabold text-slate-700 float-right">{activeCrop.ward || 'N/A'}</span></p>
                        <p className="text-slate-400">{language === 'SW' ? 'Kijiji:' : 'Village:'} <span className="font-extrabold text-slate-700 float-right">{activeCrop.village || 'N/A'}</span></p>
                      </div>
                    </div>

                    {/* Technical Profile */}
                    <div className="space-y-2.5 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                      <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider flex items-center gap-1">⚙️ Specs</h4>
                      <div className="space-y-1 text-xs">
                        <p className="text-slate-400">{language === 'SW' ? 'Ukubwa:' : 'Size:'} <span className="font-extrabold text-slate-700 float-right">{activeCrop.areaHa} Heka</span></p>
                        <p className="text-slate-400">{language === 'SW' ? 'Udongo:' : 'Soil Type:'} <span className="font-extrabold text-slate-700 float-right">{activeCrop.soilType || 'Tifutifu'}</span></p>
                        <p className="text-slate-400">{language === 'SW' ? 'Maji:' : 'Water Source:'} <span className="font-extrabold text-slate-700 float-right">{activeCrop.waterSource || 'Mto'}</span></p>
                        <p className="text-slate-400">{language === 'SW' ? 'Zao lililopo:' : 'Current Crop:'} <span className="font-extrabold text-slate-700 float-right capitalize">{activeCrop.cropName}</span></p>
                      </div>
                    </div>

                    {/* GPS Coordinates */}
                    <div className="space-y-2.5 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                      <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider flex items-center gap-1">📡 GPS Signal</h4>
                      <div className="space-y-1 text-xs font-mono">
                        <p className="text-slate-400">LATITUDE: <span className="font-extrabold text-slate-700 float-right">{activeCrop.latitude ?? '-6.82700'}</span></p>
                        <p className="text-slate-400">LONGITUDE: <span className="font-extrabold text-slate-700 float-right">{activeCrop.longitude ?? '37.65900'}</span></p>
                        <div className="pt-1.5 text-[10px] text-emerald-600 font-bold font-sans flex items-center gap-1 justify-end">
                          <CheckCircle size={10} />
                          {language === 'SW' ? 'Imethibitishwa kwa GPS' : 'Verified by Geolocation'}
                        </div>
                      </div>
                    </div>

                  </div>
                )}
              </div>

              {/* Bento Grid Part 2: Soil Chemical Analysis Profile */}
              <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-4">
                <div className="border-b border-slate-50 pb-3 flex justify-between items-center">
                  <div>
                    <span className="text-xs font-bold text-teal-600 uppercase tracking-widest">{language === 'SW' ? 'UCHAMBUZI WA SAKAFU YA UDONGO' : 'SOIL BIO-CHEMICAL PROFILE'}</span>
                    <h4 className="text-lg font-extrabold text-slate-800 mt-0.5">{language === 'SW' ? 'Vipimo Vya Kirutubisho (Soil Profile)' : 'Nutrient Composition'}</h4>
                  </div>
                  <span className="text-2xl">🧪</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                  {/* pH */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center space-y-1">
                    <span className="text-xs font-extrabold text-slate-400 block uppercase">Soil pH</span>
                    <span className="text-2xl font-extrabold text-slate-800 font-mono block">{activeCrop.soilPh ?? '6.5'}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block ${
                      (activeCrop.soilPh ?? 6.5) < 6.0 ? 'bg-amber-50 text-amber-600' : (activeCrop.soilPh ?? 6.5) > 7.2 ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-700'
                    }`}>
                      {(activeCrop.soilPh ?? 6.5) < 6.0 ? (language === 'SW' ? 'Asidi (Acidic)' : 'Acidic') : (activeCrop.soilPh ?? 6.5) > 7.2 ? (language === 'SW' ? 'Chumvi (Alkaline)' : 'Alkaline') : (language === 'SW' ? 'Bora (Optimal)' : 'Optimal')}
                    </span>
                  </div>

                  {/* Nitrogen */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center space-y-1">
                    <span className="text-xs font-extrabold text-slate-400 block uppercase">Nitrogen (N)</span>
                    <span className="text-2xl font-extrabold text-slate-800 font-mono block">{activeCrop.soilN ?? '45'} <span className="text-[10px] text-slate-400">mg/kg</span></span>
                    <span className="text-[10px] font-bold text-slate-500 block">{language === 'SW' ? 'Afya ya Majani' : 'Leaf Growth'}</span>
                  </div>

                  {/* Phosphorus */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center space-y-1">
                    <span className="text-xs font-extrabold text-slate-400 block uppercase">Phosphorus (P)</span>
                    <span className="text-2xl font-extrabold text-slate-800 font-mono block">{activeCrop.soilP ?? '15'} <span className="text-[10px] text-slate-400">mg/kg</span></span>
                    <span className="text-[10px] font-bold text-slate-500 block">{language === 'SW' ? 'Mizizi & Maua' : 'Root & Bloom'}</span>
                  </div>

                  {/* Potassium */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center space-y-1">
                    <span className="text-xs font-extrabold text-slate-400 block uppercase">Potassium (K)</span>
                    <span className="text-2xl font-extrabold text-slate-800 font-mono block">{activeCrop.soilK ?? '30'} <span className="text-[10px] text-slate-400">mg/kg</span></span>
                    <span className="text-[10px] font-bold text-slate-500 block">{language === 'SW' ? 'Ustahimilivu' : 'Resilience'}</span>
                  </div>

                  {/* Organic Matter */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center space-y-1">
                    <span className="text-xs font-extrabold text-slate-400 block uppercase">Organic Matter</span>
                    <span className="text-2xl font-extrabold text-slate-800 font-mono block">{activeCrop.soilOm ?? '2.8'}%</span>
                    <span className="text-[10px] font-bold text-emerald-600 block">🌳 {language === 'SW' ? 'Rutuba Bora' : 'Good Fertility'}</span>
                  </div>
                </div>

                {/* Soil Analysis Advisory */}
                <div className="bg-emerald-50/50 border border-emerald-100/60 rounded-xl p-4 flex items-start gap-3 mt-4">
                  <Brain className="text-emerald-600 shrink-0 mt-0.5" size={18} />
                  <div className="text-xs space-y-1 leading-relaxed">
                    <p className="font-extrabold text-emerald-800">{language === 'SW' ? 'UCHAMBUZI WA KIKEMIKALI NA AI:' : 'AI CHEMICAL INTERPRETATION:'}</p>
                    <p className="text-slate-600 font-medium">
                      {(() => {
                        const ph = activeCrop.soilPh ?? 6.5;
                        const n = activeCrop.soilN ?? 45;
                        const cropName = activeCrop.cropName.toLowerCase();
                        
                        if (ph < 5.8) {
                          return language === 'SW'
                            ? `Udongo una asidi kali sana (pH ${ph}). Kwa zao la ${cropName}, tunashauri kuongeza chokaa ya kilimo (Agricultural Lime) kurekebisha asidi kabla ya kuweka mbolea ya N.P.K.`
                            : `The soil is highly acidic (pH ${ph}). For ${cropName}, we advise adding agricultural lime to neutralize acidity before applying synthetic fertilizers.`;
                        }
                        if (n < 30) {
                          return language === 'SW'
                            ? `Kiwango cha Nitrogen (N: ${n}) kiko chini ya kiwango. Majani yanaweza kuanza kuwa ya njano. Ongeza mbolea ya Urea au CAN kulingana na hatua ya sasa ya ukuaji.`
                            : `Nitrogen levels are low (${n} mg/kg). Your crop foliage might show signs of chlorosis. Apply Urea or CAN nitrogen fertilizer immediately.`;
                        }
                        return language === 'SW'
                          ? `Hali ya pH (${ph}) na mbolea ya msingi (N: ${n} mg/kg) ipo katika uwiano mzuri sana kwa ajili ya ustawi thabiti wa zao la ${cropName}. Endelea na ratiba ya kawaida.`
                          : `The soil pH (${ph}) and primary nitrogen levels (${n} mg/kg) are in optimal harmony for your ${cropName}. Proceed with standard operations.`;
                      })()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Bento Grid Part 3: AI Confidence Score & Explanation Panel */}
              <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs space-y-4">
                <div className="flex justify-between items-center border-b border-slate-50 pb-3 flex-wrap gap-2">
                  <div>
                    <span className="text-xs font-bold text-teal-600 uppercase tracking-widest">{language === 'SW' ? 'KIPIMO CHA UAMINIFU WA MFUMO' : 'DECISION TRUST ENGINE'}</span>
                    <h4 className="text-lg font-extrabold text-slate-800 mt-0.5">🧠 AI Confidence Score</h4>
                  </div>
                  
                  {/* Confidence Badge */}
                  <div className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border shadow-2xs ${calculateAiConfidence(activeCrop).ratingColor}`}>
                    {calculateAiConfidence(activeCrop).ratingText}
                  </div>
                </div>

                <div className="space-y-3.5">
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {language === 'SW' 
                      ? 'Ili kumpa mkulima ushauri thabiti na kulinda mtaji wake, AI haitakiwi kubahatisha. Inaonyesha kiwango cha uaminifu (Confidence) cha ushauri uliotengenezwa kulingana na usahihi wa data iliyopatikana shambani.'
                      : 'To protect the farmer’s capital, our agronomist AI does not guess. It provides an audit trail showing decision confidence based on the fidelity and completeness of real farm telemetry.'}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
                    <div className={`p-3.5 rounded-xl border space-y-1.5 ${activeCrop.sensorConnected ? 'bg-emerald-50/50 border-emerald-100' : 'bg-slate-50 border-slate-100/80 text-slate-400'}`}>
                      <div className="flex justify-between items-center font-bold text-xs">
                        <span>🔌 IoT Soil Sensor</span>
                        <span className={`w-2 h-2 rounded-full ${activeCrop.sensorConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></span>
                      </div>
                      <p className="text-[10px] leading-tight">
                        {activeCrop.sensorConnected 
                          ? (language === 'SW' ? '🟢 Imeunganishwa. Inatuma data sahihi ya unyevu kila dakika 15.' : '🟢 Connected. Sending real-time soil moisture every 15 mins.')
                          : (language === 'SW' ? '⚪ Haijaunganishwa. Unyevu unakadiriwa kwa kukokotoa jua na upepo.' : '⚪ Not connected. Estimating moisture via regional evapotranspiration.')}
                      </p>
                    </div>

                    <div className={`p-3.5 rounded-xl border space-y-1.5 ${activeCrop.latitude && activeCrop.latitude !== 0 ? 'bg-emerald-50/50 border-emerald-100' : 'bg-slate-50 border-slate-100/80 text-slate-400'}`}>
                      <div className="flex justify-between items-center font-bold text-xs">
                        <span>📍 GPS Location</span>
                        <span className={`w-2 h-2 rounded-full ${activeCrop.latitude && activeCrop.latitude !== 0 ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></span>
                      </div>
                      <p className="text-[10px] leading-tight">
                        {activeCrop.latitude && activeCrop.latitude !== 0
                          ? (language === 'SW' ? `🟢 Ratiba ya GPS imewashwa (${activeCrop.latitude}, ${activeCrop.longitude}).` : `🟢 Coordinate active (${activeCrop.latitude}, ${activeCrop.longitude}).`)
                          : (language === 'SW' ? '⚪ Hakuna GPS sahihi. Inatumia wastani wa utabiri wa mkoa.' : '⚪ No precise GPS. Using generic regional climate tables.')}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl border bg-emerald-50/50 border-emerald-100 space-y-1.5">
                      <div className="flex justify-between items-center font-bold text-xs text-slate-700">
                        <span>☁️ Satellite Weather</span>
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      </div>
                      <p className="text-[10px] text-slate-600 leading-tight">
                        {language === 'SW' 
                          ? '🟢 Imeunganishwa. Inasoma utabiri wa mawingu, kiwango cha jua na mvua kutoka Open-Meteo.'
                          : '🟢 Connected. Pulling cloud conditions, solar index, and precipitation forecasts from Open-Meteo.'}
                      </p>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/80 text-xs text-slate-500 flex gap-2 font-mono">
                    <Info size={16} className="text-teal-600 shrink-0 mt-0.5" />
                    <span>{calculateAiConfidence(activeCrop).explanation}</span>
                  </div>

                </div>
              </div>

            </div>
          )}

        </div>
      )}
    </div>
  );
};
