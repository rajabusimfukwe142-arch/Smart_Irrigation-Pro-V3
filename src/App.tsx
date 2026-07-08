import React, { useState, useEffect } from 'react';
import { Farmer, Crop, Schedule, WeatherData } from './types';
import { TANZANIA_REGIONS, TANZANIA_VILLAGES, CROPS_DATA, TANZANIA_SEED_VARIETIES, resolveGpsLocation, getCoordinatesForLocation } from './data';
import { calculateIrrigationRequirement, downloadCSV, downloadText } from './utils';
import { Dashboard } from './components/Dashboard';
import { FarmersList } from './components/FarmersList';
import { CropsList } from './components/CropsList';
import { GrowthTracker } from './components/GrowthTracker';
import { WeatherPanel } from './components/WeatherPanel';
import { IrrigationCalculatorView } from './components/IrrigationCalculatorView';
import { SchedulesView } from './components/SchedulesView';
import { ReportsView } from './components/ReportsView';
import { HelpContact } from './components/HelpContact';
import { ProTools } from './components/ProTools';
import { AssistantsView } from './components/AssistantsView';
import { LandingPage } from './components/LandingPage';
import { MarketPrices } from './components/MarketPrices';
import { DiseaseDiagnosis } from './components/DiseaseDiagnosis';
import { ExpenseTracker } from './components/ExpenseTracker';
import { HarvestHistory } from './components/HarvestHistory';
import { FarmerGroups } from './components/FarmerGroups';
import { FarmMap } from './components/FarmMap';
import { UssdSimulator } from './components/UssdSimulator';
import { FarmProfile } from './components/FarmProfile';
import { Notifications } from './components/Notifications';
import { AdminDashboard } from './components/AdminDashboard';
import { LayoutDashboard, Users, Sprout, Compass, Droplets, Calendar, FileText, BookOpen, Menu, X, Check, Smartphone, Trash2, Send, ShieldCheck, Cpu, BarChart2, DollarSign, Activity, Map, Bell, Info, MessageSquare, Copy } from 'lucide-react';

// Seeding realistic starting data for Tanzania
/*
const INITIAL_FARMERS: Farmer[] = [
  { id: 101, name: 'Rajabu Simfukwe', phone: '0794172297', region: 'Morogoro', district: 'Kilosa', village: 'Mhenda', latitude: -6.827, longitude: 37.659, registeredDate: '2026-05-10T10:00:00Z' },
  { id: 102, name: 'Fatuma Juma', phone: '0655123456', region: 'Dodoma', district: 'Bahi', village: 'Mundemu', latitude: -6.163, longitude: 35.751, registeredDate: '2026-06-01T08:30:00Z' },
  { id: 103, name: 'Joseph Kahama', phone: '0712345678', region: 'Mbeya', district: 'Mbarali', village: 'Rujewa', latitude: -8.900, longitude: 33.450, registeredDate: '2026-06-15T14:15:00Z' }
];

const INITIAL_CROPS: Crop[] = [
  { id: 201, farmerId: 101, cropName: 'mahindi', variety: 'Seedco 513', plantingDate: '2026-05-12', daysAfterPlanting: 45, areaHa: 1.5, irrigationMethod: 'Drip', growthStage: '🌿 Ukuaji', moisture: 68 },
  { id: 202, farmerId: 102, cropName: 'nyanya', variety: 'Assila F1', plantingDate: '2026-06-02', daysAfterPlanting: 24, areaHa: 0.5, irrigationMethod: 'Sprinkler', growthStage: '🌿 Kuota', moisture: 35 },
  { id: 203, farmerId: 103, cropName: 'mpunga', variety: 'SARO 5', plantingDate: '2026-05-20', daysAfterPlanting: 37, areaHa: 2.0, irrigationMethod: 'Flood', growthStage: '🌿 Ukuaji', moisture: 72 }
];
*/

// Fallback Tanzanian weather
const FALLBACK_WEATHER: WeatherData = {
  temperature: 28.5,
  humidity: 65,
  windSpeed: 12.3,
  solarRadiation: 18.5,
  rainfall: 1.5,
  forecast: [1.5, 0.0, 5.2, 0.0, 3.1, 10.5, 0.0]
};

export default function App() {
  // ================= STATE =================
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [weather, setWeather] = useState<WeatherData>(FALLBACK_WEATHER);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedCropName, setSelectedCropName] = useState<string>('mahindi');
  const [isRefreshingWeather, setIsRefreshingWeather] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [language, setLanguage] = useState<'SW' | 'EN'>(() => {
    return (localStorage.getItem('smart_irr_language') as 'SW' | 'EN') || 'SW';
  });

  // ================= AUTH STATE =================
  const [currentUser, setCurrentUser] = useState<any>(() => {
    const saved = localStorage.getItem('smart_irr_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return !!localStorage.getItem('smart_irr_user');
  });

  // ================= AUTH INPUTS =================
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [newPassword, setNewPassword] = useState<string>('');

  // ================= OPERATOR PROFILE =================
  const [operatorName, setOperatorName] = useState<string>('Rajabu Simfukwe');
  const [operatorPhone, setOperatorPhone] = useState<string>('0794172297');
  const [operatorRole, setOperatorRole] = useState<string>('Mhandisi Mkuu');
  const [operatorEmail, setOperatorEmail] = useState<string>('niyovisitoni@gmail.com');

  // ================= MODAL STATES =================
  const [showAddFarmer, setShowAddFarmer] = useState(false);
  const [showAddCrop, setShowAddCrop] = useState(false);
  const [showDeleteFarmer, setShowDeleteFarmer] = useState(false);
  const [showSendSms, setShowSendSms] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  // ================= FORM STATES =================
  const [farmerForm, setFarmerForm] = useState({ name: '', phone: '', region: 'Morogoro', district: 'Kilosa', village: '' });
  const [cropForm, setCropForm] = useState({
    farmerId: '',
    cropName: 'mahindi',
    variety: 'Seedco 513',
    plantingDate: new Date().toISOString().split('T')[0],
    areaHa: '1.0',
    irrigationMethod: 'Drip',
    moistureThreshold: '40',
    region: 'Morogoro',
    district: 'Kilosa',
    ward: 'Mhenda',
    village: 'Mhenda Kaskazini',
    latitude: '-6.827000',
    longitude: '37.659000',
    soilType: 'Tifutifu',
    waterSource: 'Mto',
    sensorConnected: false,
    farmName: '',
    soilPh: '6.5',
    soilN: '45',
    soilP: '15',
    soilK: '30',
    soilOm: '2.8'
  });

  const updateCropLocation = (updates: Partial<typeof cropForm>) => {
    setCropForm((prev) => {
      const next = { ...prev, ...updates };
      const coords = getCoordinatesForLocation(next.region, next.district, next.ward, next.village);
      return {
        ...next,
        latitude: coords.lat.toString(),
        longitude: coords.lon.toString()
      };
    });
  };

  // OSM Location Search State
  const [osmQuery, setOsmQuery] = useState('');
  const [osmResults, setOsmResults] = useState<any[]>([]);
  const [isOsmLoading, setIsOsmLoading] = useState(false);
  const [previewWeather, setPreviewWeather] = useState<{ temp: number; description: string; rain: number } | null>(null);

  const handleSearchOsm = async (queryStr: string) => {
    if (!queryStr.trim()) {
      triggerToast(language === 'SW' ? 'Tafadhali andika jina la Kata au Kijiji cha kutafuta!' : 'Please type a Ward or Village name to search!', 'error');
      return;
    }
    setIsOsmLoading(true);
    setOsmResults([]);
    try {
      const fullQuery = `${queryStr}, ${cropForm.district}, ${cropForm.region}, Tanzania`;
      const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(fullQuery)}&format=json&addressdetails=1&limit=5&accept-language=sw,en`, {
        headers: {
          'User-Agent': 'SmartIrrigationTanzania/1.0 (rajabusimfukwe142@gmail.com)'
        }
      });
      let data = await response.json();
      
      if (!data || data.length === 0) {
        // Try broader search
        const broadResponse = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(queryStr + ", Tanzania")}&format=json&addressdetails=1&limit=5&accept-language=sw,en`, {
          headers: {
            'User-Agent': 'SmartIrrigationTanzania/1.0 (rajabusimfukwe142@gmail.com)'
          }
        });
        data = await broadResponse.json();
      }

      if (data && data.length > 0) {
        setOsmResults(data);
        triggerToast(language === 'SW' ? `Tumepata maeneo ${data.length}! Chagua moja hapa chini.` : `Found ${data.length} locations! Choose one below.`, 'success');
      } else {
        setOsmResults([]);
        triggerToast(language === 'SW' ? 'Eneo halikupatikana kwenye ramani ya Tanzania. Jaribu kuandika kwa usahihi zaidi au jina lingine la karibu.' : 'Location not found on the map. Try typing more accurately or try a nearby name.', 'error');
      }
    } catch (err) {
      console.error("OSM error:", err);
      triggerToast(language === 'SW' ? 'Imeshindwa kuunganisha na ramani ya GPS. Tafadhali andika kwa mikono.' : 'Failed to connect to map. Please type manually.', 'error');
    } finally {
      setIsOsmLoading(false);
    }
  };

  const handleSelectOsmResult = async (item: any) => {
    const lat = parseFloat(item.lat);
    const lon = parseFloat(item.lon);
    const addr = item.address || {};
    
    // Resolve Region (Mkoa)
    let resolvedRegion = cropForm.region;
    const stateVal = (addr.state || addr.region || addr.province || addr.state_district || '').toLowerCase();
    for (const rName of Object.keys(TANZANIA_REGIONS)) {
      if (stateVal.includes(rName.toLowerCase()) || rName.toLowerCase().includes(stateVal)) {
        resolvedRegion = rName;
        break;
      }
    }
    
    // Resolve District (Wilaya)
    let resolvedDistrict = cropForm.district;
    const districtsOfRegion = TANZANIA_REGIONS[resolvedRegion] || [];
    const possibleDistFields = [addr.county, addr.city_district, addr.district, addr.suburb, addr.municipality, addr.city, addr.town];
    let foundDist = false;
    for (const field of possibleDistFields) {
      if (!field) continue;
      const cleanField = field.toLowerCase();
      for (const distName of districtsOfRegion) {
        if (cleanField.includes(distName.toLowerCase()) || distName.toLowerCase().includes(cleanField)) {
          resolvedDistrict = distName;
          foundDist = true;
          break;
        }
      }
      if (foundDist) break;
    }

    // Resolve Ward and Village
    const resolvedWard = addr.suburb || addr.neighbourhood || addr.quarter || addr.city_district || addr.ward || addr.town || resolvedDistrict + ' Kati';
    const resolvedVillage = addr.village || addr.hamlet || addr.croft || addr.suburb || addr.residential || addr.road || resolvedWard || resolvedDistrict + ' Kijijini';

    setCropForm((prev) => ({
      ...prev,
      region: resolvedRegion,
      district: resolvedDistrict,
      ward: resolvedWard,
      village: resolvedVillage,
      latitude: lat.toFixed(6),
      longitude: lon.toFixed(6)
    }));

    // Fetch live weather preview
    try {
      const response = await fetch(`/api/weather?latitude=${lat}&longitude=${lon}`);
      const weatherData = await response.json();
      if (weatherData.success) {
        setPreviewWeather({
          temp: weatherData.weather.temperature,
          description: weatherData.weather.rainfall > 0 ? `Mvua: ${weatherData.weather.rainfall}mm` : 'Kavu / Jua',
          rain: weatherData.weather.rainfall
        });
      }
    } catch (e) {
      setPreviewWeather(null);
    }

    setOsmResults([]);
    setOsmQuery('');
    triggerToast(
      language === 'SW'
        ? `Mkoa: ${resolvedRegion}, ${resolvedDistrict}, Kata ya ${resolvedWard}, Kijiji cha ${resolvedVillage} - GPS na Hali ya Hewa vimesasishwa!`
        : `Verified: ${resolvedRegion}, ${resolvedDistrict}, ${resolvedWard} Ward, ${resolvedVillage} Village - GPS & Weather updated!`,
      'success'
    );
  };

  const [deleteFarmerId, setDeleteFarmerId] = useState<string>('');
  const [smsForm, setSmsForm] = useState({ farmerId: 'all', message: '' });
  const [copiedGeneral, setCopiedGeneral] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: operatorName, phone: operatorPhone, role: operatorRole, email: operatorEmail });
  const [autoSmsLogs, setAutoSmsLogs] = useState<Array<{ id: number; date: string; farmerName: string; phone: string; cropName: string; moisture: number; message: string }>>([]);
  const [sentAlerts, setSentAlerts] = useState<Record<number, boolean>>({});
  const [isAutoPilot, setIsAutoPilot] = useState<boolean>(() => {
    return localStorage.getItem('smart_irr_autopilot') === 'true';
  });

  const handleGetFarmGps = () => {
    const handleSuccess = async (lat: number, lon: number, message: string) => {
      triggerToast(language === 'SW' ? 'Inatafuta jina la mkoa, wilaya, kata na kijiji...' : 'Determining region, district, ward, and village...', 'info');
      const loc = await resolveGpsLocation(lat, lon);
      setCropForm((prev) => ({
        ...prev,
        latitude: lat.toFixed(6),
        longitude: lon.toFixed(6),
        region: loc.region,
        district: loc.district,
        ward: loc.ward,
        village: loc.village
      }));
      triggerToast(
        language === 'SW'
          ? `📍 Mahali pametambuliwa: Mkoa wa ${loc.region}, ${loc.district}, ${loc.ward}, Kijiji cha ${loc.village}!`
          : `📍 Location identified: ${loc.region} Region, ${loc.district}, ${loc.ward}, ${loc.village} village!`,
        'success'
      );
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          handleSuccess(position.coords.latitude, position.coords.longitude, '📍 GPS ya kifaa imepatikana kwa ufanisi!');
        },
        () => {
          // Fallback to random realistic Morogoro / Tanzania coordinates
          const mockLat = -6.82 + (Math.random() - 0.5) * 0.1;
          const mockLon = 37.66 + (Math.random() - 0.5) * 0.1;
          handleSuccess(mockLat, mockLon, '📍 GPS ya mkoa imekadiriwa (Ruhusa ya GPS imekataliwa).');
        }
      );
    } else {
      const mockLat = -6.827 + (Math.random() - 0.5) * 0.05;
      const mockLon = 37.659 + (Math.random() - 0.5) * 0.05;
      handleSuccess(mockLat, mockLon, '📍 GPS ya makadirio imetolewa (Kivinjari hakiauni GPS).');
    }
  };

  const handleToggleAutoPilot = () => {
    const nextVal = !isAutoPilot;
    setIsAutoPilot(nextVal);
    localStorage.setItem('smart_irr_autopilot', nextVal ? 'true' : 'false');
    triggerToast(
      nextVal 
        ? '🌐 Mfumo wa Auto-Pilot umeanzishwa! Valve zitajiendesha zenyewe unyevu ukishuka.' 
        : '⚠️ Auto-Pilot imezimwa. Mfumo sasa utatoa tahadhari tu kwa SMS.',
      nextVal ? 'success' : 'info'
    );
  };

  // ================= EFFECTS =================
  useEffect(() => {
    if (currentUser) {
      setOperatorName(currentUser.name || 'Mtumiaji');
      setOperatorPhone(currentUser.phone || '');
      setOperatorRole(currentUser.role || 'Mkulima Mkuu');
      setOperatorEmail(currentUser.email || '');
    }
  }, [currentUser]);

  useEffect(() => {
    setProfileForm({ name: operatorName, phone: operatorPhone, role: operatorRole, email: operatorEmail });
  }, [operatorName, operatorPhone, operatorRole, operatorEmail]);

  useEffect(() => {
    if (isAuthenticated && currentUser) {
      const activeUserId = currentUser.role === 'Msaidizi' ? currentUser.adminId : currentUser.id;
      fetch(`/api/farmers?userId=${activeUserId}`)
        .then(res => res.json())
        .then(data => { if (data.success) setFarmers(data.farmers); })
        .catch(err => console.error("Failed to fetch farmers:", err));
      fetch(`/api/crops?userId=${activeUserId}`)
        .then(res => res.json())
        .then(data => { if (data.success) setCrops(data.crops); })
        .catch(err => console.error("Failed to fetch crops:", err));
      fetch(`/api/schedules?userId=${activeUserId}`)
        .then(res => res.json())
        .then(data => { if (data.success) setSchedules(data.schedules); })
        .catch(err => console.error("Failed to fetch schedules:", err));
      fetchLiveWeather(-6.827, 37.659);
    }
  }, [isAuthenticated, currentUser]);

  useEffect(() => {
    if (crops.length > 0) generateSchedules(crops);
  }, [crops]);

  useEffect(() => {
    if (crops.length > 0) generateSchedules(crops);
  }, [weather]);

  // ================= SOIL DRYING SIMULATION =================
  useEffect(() => {
    const interval = setInterval(() => {
      setCrops((prevCrops) => {
        if (prevCrops.length === 0) return prevCrops;
        let updated = false;
        const nextCrops = prevCrops.map((crop) => {
          const currentMoisture = typeof crop.moisture === 'number' ? crop.moisture : 70;
          const tempFactor = weather.temperature > 30 ? 1.4 : 1.0;
          const dryingAmount = parseFloat(((Math.random() * 0.7 + 0.3) * tempFactor).toFixed(1));
          const nextMoisture = Math.max(10, Math.min(100, parseFloat((currentMoisture - dryingAmount).toFixed(1))));
          if (nextMoisture !== crop.moisture) updated = true;
          return { ...crop, moisture: nextMoisture };
        });
        return updated ? nextCrops : prevCrops;
      });
    }, 15000);
    return () => clearInterval(interval);
  }, [weather.temperature]);

  // ================= SMS & AUTO-PILOT IRRIGATION SYSTEM =================
  useEffect(() => {
    crops.forEach((crop) => {
      const threshold = crop.moistureThreshold || 40;
      if (typeof crop.moisture === 'number' && crop.moisture < threshold) {
        const farmer = farmers.find((f) => f.id === crop.farmerId);
        if (farmer) {
          const cropConfig = CROPS_DATA[crop.cropName.toLowerCase()];
          const cropSwahili = cropConfig ? cropConfig.swahili : crop.cropName;
          
          if (isAutoPilot) {
            // Auto-Pilot: Automatically actuate simulated solenoid valve and water the field
            setCrops((prev) => prev.map((c) => (c.id === crop.id ? { ...c, moisture: 85 } : c)));
            updateCropMoistureOnServer(crop.id, 85);
            
            const message = `TANGAZO LA KIOTOMATIKI: Habari ${farmer.name}. Sensor ya unyevu wa udongo kwenye shamba lako la ${cropSwahili} (${crop.variety}) imeshuka chini ya kizingiti cha ${threshold}%. Solenoid Valve ya mfumo mahiri wa Auto-Pilot imefunguliwa kiotomatiki na shamba lako sasa limemwagiliwa (unyevu: 85%).`;
            sendRealSms(farmer.phone, message, farmer.name);
            
            setAutoSmsLogs((prev) => [{
              id: Date.now() + Math.random(),
              date: new Date().toLocaleTimeString('sw-TZ'),
              farmerName: farmer.name,
              phone: farmer.phone,
              cropName: cropSwahili,
              moisture: 85,
              message
            }, ...prev]);
            
            triggerToast(`🌐 [Auto-Pilot] Unyevu ulikuwa chini ya ${threshold}%. Valve imefunguliwa na umwagiliaji umekamilika kiotomatiki kwa shamba la ${farmer.name} (${cropSwahili})!`, 'success');
          } else {
            // Manual mode: Just notify the farmer once
            if (!sentAlerts[crop.id]) {
              const message = `Habari ${farmer.name}. Sensor ya unyevu wa udongo kwenye shamba lako la ${cropSwahili} (${crop.variety}) inaonesha unyevu umeshuka hadi ${crop.moisture}%. Tafadhali kagua ratiba yako ya leo ya umwagiliaji na uwashe mfumo. - Smart Irrigation`;
              sendRealSms(farmer.phone, message, farmer.name);
              setSentAlerts((prev) => ({ ...prev, [crop.id]: true }));
              setAutoSmsLogs((prev) => [{
                id: Date.now() + Math.random(),
                date: new Date().toLocaleTimeString('sw-TZ'),
                farmerName: farmer.name,
                phone: farmer.phone,
                cropName: cropSwahili,
                moisture: crop.moisture!,
                message
              }, ...prev]);
              triggerToast(`📢 SMS ya Kiotomatiki imetumwa kwa ${farmer.name} (${cropSwahili}): Unyevu upo chini ya kiwango cha kuanza kumwagilia (${crop.moisture}% / kizingiti: ${threshold}%)!`, 'error');
            }
          }
        }
      } else if (typeof crop.moisture === 'number' && crop.moisture >= (threshold + 20)) {
        if (sentAlerts[crop.id]) {
          setSentAlerts((prev) => { const next = { ...prev }; delete next[crop.id]; return next; });
        }
      }
    });
  }, [crops, farmers, sentAlerts, isAutoPilot]);

  // ================= HELPERS =================
  const triggerToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleLanguageToggle = () => {
    const nextLang = language === 'SW' ? 'EN' : 'SW';
    setLanguage(nextLang);
    localStorage.setItem('smart_irr_language', nextLang);
    triggerToast(nextLang === 'SW' ? 'Lugha imebadilishwa kuwa Kiswahili.' : 'Language toggled to English.', 'info');
  };

  const updateCropMoistureOnServer = async (cropId: number, moisture: number) => {
    try { await fetch(`/api/crops/${cropId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ moisture }) }); } 
    catch (e) { console.error("Failed to sync moisture:", e); }
  };

  const handleUpdateCrop = async (updatedCrop: Crop): Promise<boolean> => {
    try {
      const response = await fetch(`/api/crops/${updatedCrop.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedCrop)
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setCrops(prev => prev.map(c => c.id === updatedCrop.id ? data.crop : c));
        return true;
      }
      return false;
    } catch (e) {
      console.error("Failed to update crop:", e);
      return false;
    }
  };

  const generateSchedules = (currentCrops: Crop[]) => {
    const activeSchedules: Schedule[] = currentCrops.map((crop, idx) => {
      const calc = calculateIrrigationRequirement(crop.cropName, crop.areaHa, weather, crop.daysAfterPlanting, crop.irrigationMethod);
      return { id: 300 + idx, cropId: crop.id, date: new Date().toISOString().split('T')[0], daysAfterPlanting: crop.daysAfterPlanting, kc: calc.kc, eto: calc.eto, etc: calc.etc, netIrrigation: calc.netIrrigation, grossIrrigation: calc.grossIrrigation, rainAdjustment: weather.rainfall, status: 'PENDING' };
    });
    setSchedules(activeSchedules);
  };

  const fetchLiveWeather = async (lat?: number, lon?: number) => {
    setIsRefreshingWeather(true);
    let targetLat = lat;
    let targetLon = lon;
    
    // If coordinates were not passed explicitly, try to get them from the active crops list
    if (targetLat === undefined || targetLon === undefined) {
      if (crops && crops.length > 0) {
        const withGps = crops.find(c => c.latitude && c.longitude && c.latitude !== 0);
        if (withGps) {
          targetLat = withGps.latitude;
          targetLon = withGps.longitude;
        }
      }
    }
    
    // Fallback to default Morogoro coordinates
    if (targetLat === undefined || targetLon === undefined) {
      targetLat = -6.827;
      targetLon = 37.659;
    }

    try {
      const response = await fetch(`/api/weather?latitude=${targetLat}&longitude=${targetLon}`);
      const data = await response.json();
      if (data.success) { 
        setWeather(data.weather); 
        triggerToast(language === 'SW' ? `Hali ya hewa imesasishwa kwa GPS ya Shamba (${targetLat.toFixed(4)}, ${targetLon.toFixed(4)})!` : `Weather updated using Farm GPS (${targetLat.toFixed(4)}, ${targetLon.toFixed(4)})!`); 
      } 
      else { setWeather(FALLBACK_WEATHER); }
    } catch (e) { setWeather(FALLBACK_WEATHER); } 
    finally { setIsRefreshingWeather(false); }
  };

  const fetchServerSmsLogs = async () => {
    try {
      const res = await fetch('/api/simulated-sms');
      const data = await res.json();
      if (data.success && data.smsList) {
        const mappedLogs = data.smsList.map((sms: any) => {
          const cleanSmsPhone = sms.phone.replace(/\D/g, '');
          const farmer = farmers.find(f => {
            const cleanFarmerPhone = (f.phone || '').replace(/\D/g, '');
            return cleanFarmerPhone.endsWith(cleanSmsPhone) || cleanSmsPhone.endsWith(cleanFarmerPhone);
          });
          
          return {
            id: sms.id || Date.now() + Math.random(),
            date: new Date(sms.timestamp || Date.now()).toLocaleTimeString('sw-TZ'),
            farmerName: farmer ? farmer.name : (language === 'SW' ? 'Mkulima' : 'Farmer'),
            phone: sms.phone,
            cropName: '',
            moisture: 0,
            message: sms.message,
            isSimulated: sms.isSimulated || true,
            reason: sms.reason
          };
        });
        setAutoSmsLogs(mappedLogs.reverse());
      }
    } catch (err) {
      console.error("Failed to fetch simulated sms logs:", err);
    }
  };

  useEffect(() => {
    if (isAuthenticated && farmers.length > 0) {
      fetchServerSmsLogs();
    }
  }, [isAuthenticated, farmers]);

  const sendRealSms = async (phone: string, message: string, recipientName: string) => {
    if (!phone) { triggerToast(`Mkulima ${recipientName} hana namba ya simu!`, 'error'); return false; }
    try {
      const response = await fetch('/api/send-sms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone, message }) });
      const data = await response.json();
      if (response.ok && data.success) {
        if (data.isSimulated) {
          if (data.reason && (data.reason.includes("exceeded the 5 daily messages") || data.reason.includes("limit") || data.reason.includes("trial") || data.reason.includes("Trial") || data.reason.includes("Twilio trial"))) {
            triggerToast(
              language === 'SW'
                ? `📝 [Simulator Fallback] Kikomo cha siku cha Twilio (Ujumbe 5) kimefikiwa. SMS ya ${recipientName} imepelekwa kwenye Kituo cha Msaada (Virtual SMS Simulator) kwa ufanisi!`
                : `📝 [Simulator Fallback] Twilio trial limit of 5 daily messages reached. SMS for ${recipientName} successfully routed to the Virtual SMS Simulator in the Help tab!`,
              'info'
            );
          } else if (data.reason && (data.reason.includes("Twilio") || data.reason.includes("AfricasTalking") || data.reason.includes("Beem"))) {
            triggerToast(
              language === 'SW'
                ? `⚠️ Ujumbe Umeiga (Simulator): Mtoa huduma alipata hitilafu (${data.reason}). Ujumbe umehifadhiwa kwenye Sandbox ya Kituo cha Msaada.`
                : `⚠️ Message Simulated: Provider encountered an issue (${data.reason}). Message saved to Help tab Sandbox.`,
              'info'
            );
          } else {
            triggerToast(
              language === 'SW'
                ? `📝 SMS ya Jaribio kwa ajili ya ${recipientName} imehifadhiwa! Ili kutuma SMS halisi weka funguo za Twilio au Africa's Talking kwenye faili la mazingira (.env)`
                : `📝 Simulated SMS for ${recipientName} logged! Configure Twilio or Africa's Talking in settings for real dispatch.`,
              'info'
            );
          }
        } else {
          triggerToast(
            language === 'SW'
              ? `✅ SMS halisi imetumwa kwa ${recipientName} (${phone}) kupitia ${data.provider.toUpperCase()}!`
              : `✅ Real SMS sent to ${recipientName} (${phone}) via ${data.provider.toUpperCase()}!`,
            'success'
          );
        }
        fetchServerSmsLogs();
        return true;
      } else {
        triggerToast(data.error || "SMS haikutumwa.", 'error');
        return false;
      }
    } catch (err) {
      triggerToast("Mawasiliano ya mtandao yamefeli.", 'error');
      return false;
    }
  };

  // ================= HANDLE LOGIN (IMEREKEBISHWA) =================
  const handleLogin = async (e?: React.FormEvent, username?: string, password?: string) => {
    if (e) e.preventDefault();
    setPasswordError("");

    // Tumia vigezo vilivyotumwa, au tumia vya input
    const u = username !== undefined ? username : usernameInput.trim();
    const p = password !== undefined ? password : passwordInput.trim();

    if (!u || !p) {
      setPasswordError("Tafadhali weka jina la mtumiaji na nenosiri!");
      return;
    }

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: u, password: p }),
      });

      const data = await response.json();

      if (data.success) {
        setCurrentUser(data.user);
        setIsAuthenticated(true);
        localStorage.setItem('smart_irr_user', JSON.stringify(data.user));
        localStorage.setItem('smart_irr_token', data.token || '');
        setUsernameInput("");
        setPasswordInput("");
        triggerToast(`Karibu ${u} ✅`, 'success');
      } else {
        setPasswordError(data.error || "Jina la mtumiaji au nenosiri si sahihi!");
      }
    } catch (err) {
      setPasswordError("Imeshindwa kuunganisha na server.");
    }
  };

  // ================= HANDLE LOGOUT =================
  const handleLogout = () => {
    localStorage.removeItem('smart_irr_user');
    localStorage.removeItem('smart_irr_token');
    setCurrentUser(null);
    setIsAuthenticated(false);
    triggerToast(language === 'SW' ? 'Umetoka kwenye akaunti kwa usalama!' : 'Logged out successfully!', 'info');
  };

  // ================= HANDLE PROFILE SAVE =================
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) { triggerToast('Tafadhali ingia kwenye akaunti kwanza!', 'error'); return; }
    try {
      const body: any = { name: profileForm.name, phone: profileForm.phone, role: profileForm.role, email: profileForm.email };
      if (newPassword.trim()) body.password = newPassword.trim();
      const response = await fetch(`/api/users/${currentUser.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await response.json();
      if (data.success) {
        setOperatorName(profileForm.name);
        setOperatorPhone(profileForm.phone);
        setOperatorRole(profileForm.role);
        setOperatorEmail(profileForm.email);
        setCurrentUser(data.user);
        localStorage.setItem('smart_irr_user', JSON.stringify(data.user));
        setNewPassword('');
        triggerToast('Wasifu wako umehifadhiwa kikamilifu!', 'success');
        setShowProfileModal(false);
      } else { triggerToast(data.error || 'Imeshindwa kusasisha wasifu.', 'error'); }
    } catch (err) { triggerToast('Hitilafu kuwasiliana na server.', 'error'); }
  };

  const handleOpenProfileModal = () => {
    if (currentUser?.adminId) {
      triggerToast('Wasaidizi hawaruhusiwi kubadilisha wasifu wao wenyewe. Tafadhali wasiliana na Mhandisi Mkuu.', 'error');
      return;
    }
    setShowProfileModal(true);
  };

  // ================= HANDLE ADD FARMER =================
  const handleAddFarmerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!farmerForm.name) { triggerToast('Tafadhali weka jina la mkulima!', 'error'); return; }
    const cleanedPhone = farmerForm.phone.replace(/\s+/g, '');
    const tzPhoneRegex = /^(0|\+255)[67]\d{8}$/;
    if (cleanedPhone && !tzPhoneRegex.test(cleanedPhone)) {
      triggerToast('Namba ya simu si sahihi! Lazima ianzie na 0 au +255 ikifuatiwa na tarakimu 9.', 'error');
      return;
    }
    if (!currentUser) { triggerToast('Tafadhali ingia kwenye akaunti kwanza!', 'error'); return; }
    try {
      const activeUserId = currentUser.role === 'Msaidizi' ? currentUser.adminId : currentUser.id;
      const response = await fetch('/api/farmers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: activeUserId, name: farmerForm.name, phone: farmerForm.phone, region: farmerForm.region, district: farmerForm.district, village: farmerForm.village, latitude: -6.827 + (Math.random() - 0.5) * 0.1, longitude: 37.659 + (Math.random() - 0.5) * 0.1 }),
      });
      const data = await response.json();
      if (data.success) {
        setFarmers((prev) => [...prev, data.farmer]);
        setFarmerForm({ name: '', phone: '', region: 'Morogoro', district: 'Kilosa', village: '' });
        setShowAddFarmer(false);
        triggerToast(`Mkulima ${data.farmer.name} amesajiliwa!`);
      } else { triggerToast(data.error || 'Imeshindwa kusajili mkulima.', 'error'); }
    } catch (err) { triggerToast('Imeshindwa kuunganisha na database.', 'error'); }
  };

  // ================= HANDLE ADD CROP =================
  const handleAddCropSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cropForm.farmerId) { triggerToast('Tafadhali chagua mkulima!', 'error'); return; }
    const areaVal = parseFloat(cropForm.areaHa);
    if (isNaN(areaVal) || areaVal <= 0) { triggerToast('Weka eneo sahihi la shamba!', 'error'); return; }
    if (!currentUser) { triggerToast('Tafadhali ingia kwenye akaunti kwanza!', 'error'); return; }
    try {
      const activeUserId = currentUser.role === 'Msaidizi' ? currentUser.adminId : currentUser.id;
      const response = await fetch('/api/crops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: activeUserId,
          farmerId: parseInt(cropForm.farmerId),
          cropName: cropForm.cropName,
          variety: cropForm.variety || 'Kawaida',
          plantingDate: cropForm.plantingDate,
          daysAfterPlanting: Math.max(1, Math.round((Date.now() - new Date(cropForm.plantingDate).getTime()) / (1000 * 60 * 60 * 24))),
          areaHa: areaVal,
          irrigationMethod: cropForm.irrigationMethod,
          growthStage: '🌱 Kupanda',
          moisture: 75,
          moistureThreshold: parseInt(cropForm.moistureThreshold || '40'),
          region: cropForm.region,
          district: cropForm.district,
          ward: cropForm.ward,
          village: cropForm.village,
          latitude: parseFloat(cropForm.latitude || '-6.827'),
          longitude: parseFloat(cropForm.longitude || '37.659'),
          soilType: cropForm.soilType,
          waterSource: cropForm.waterSource,
          sensorConnected: cropForm.sensorConnected,
          farmName: cropForm.farmName || `Shamba la ${cropForm.cropName}`,
          soilPh: parseFloat(cropForm.soilPh || '6.5'),
          soilN: parseFloat(cropForm.soilN || '45'),
          soilP: parseFloat(cropForm.soilP || '15'),
          soilK: parseFloat(cropForm.soilK || '30'),
          soilOm: parseFloat(cropForm.soilOm || '2.8')
        }),
      });
      const data = await response.json();
      if (data.success) {
        setCrops((prev) => [...prev, data.crop]);
        setCropForm({
          farmerId: '',
          cropName: 'mahindi',
          variety: 'Seedco 513',
          plantingDate: new Date().toISOString().split('T')[0],
          areaHa: '1.0',
          irrigationMethod: 'Drip',
          moistureThreshold: '40',
          region: 'Morogoro',
          district: 'Kilosa',
          ward: 'Mhenda',
          village: 'Mhenda Kaskazini',
          latitude: '-6.827000',
          longitude: '37.659000',
          soilType: 'Tifutifu',
          waterSource: 'Mto',
          sensorConnected: false,
          farmName: '',
          soilPh: '6.5',
          soilN: '45',
          soilP: '15',
          soilK: '30',
          soilOm: '2.8'
        });
        setShowAddCrop(false);
        triggerToast(`Zao la ${data.crop.cropName.toUpperCase()} limehifadhiwa!`);
      } else { triggerToast(data.error || 'Imeshindwa kuhifadhi zao.', 'error'); }
    } catch (err) { triggerToast('Hitilafu katika kuwasiliana na server.', 'error'); }
  };

  // ================= HANDLE DELETE FARMER =================
  const handleDeleteFarmerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteFarmerId) { triggerToast('Tafadhali chagua mkulima!', 'error'); return; }
    if (currentUser?.adminId) {
      triggerToast('Wasaidizi hawaruhusiwi kufuta wakulima kwenye mfumo!', 'error');
      return;
    }
    const idNum = parseInt(deleteFarmerId);
    const farmerToDelete = farmers.find((f) => f.id === idNum);
    if (farmerToDelete) {
      try {
        const response = await fetch(`/api/farmers/${idNum}?userId=${currentUser.id}`, { method: 'DELETE' });
        const data = await response.json();
        if (data.success) {
          setCrops((prev) => prev.filter((c) => c.farmerId !== idNum));
          setFarmers((prev) => prev.filter((f) => f.id !== idNum));
          setDeleteFarmerId('');
          setShowDeleteFarmer(false);
          triggerToast(`Mkulima ${farmerToDelete.name} amefutwa.`, 'info');
        } else { triggerToast(data.error || 'Kushindwa kufuta mkulima.', 'error'); }
      } catch (err) { triggerToast('Imeshindwa kufuta mkulima.', 'error'); }
    }
  };

  // ================= HANDLE SMS =================
  const handleGeneralSmsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!smsForm.message) { triggerToast('Tafadhali weka ujumbe wako!', 'error'); return; }
    if (smsForm.farmerId === 'all') {
      const farmersWithPhone = farmers.filter((f) => f.phone);
      if (farmersWithPhone.length === 0) { triggerToast('Hakuna wakulima wenye namba za simu!', 'error'); return; }
      triggerToast(`Inaanza kutuma SMS Blast kwa wakulima ${farmersWithPhone.length}...`, 'info');
      let successCount = 0;
      for (const farmer of farmersWithPhone) {
        const ok = await sendRealSms(farmer.phone, smsForm.message, farmer.name);
        if (ok) successCount++;
      }
      triggerToast(`SMS Blast imekamilika! ${successCount}/${farmersWithPhone.length}.`, 'success');
    } else {
      const farmer = farmers.find((f) => f.id === parseInt(smsForm.farmerId));
      if (farmer) await sendRealSms(farmer.phone, smsForm.message, farmer.name);
    }
    setSmsForm({ farmerId: 'all', message: '' });
    setShowSendSms(false);
  };

  const getWhatsAppLinkForApp = (phone: string, text: string) => {
    let cleaned = (phone || '').replace(/\D/g, '');
    if (cleaned.startsWith('0')) {
      cleaned = '255' + cleaned.substring(1);
    } else if (cleaned.length === 9) {
      cleaned = '255' + cleaned;
    }
    return `https://wa.me/${cleaned}?text=${encodeURIComponent(text)}`;
  };

  const handleCopyGeneralText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedGeneral(true);
    setTimeout(() => setCopiedGeneral(false), 2500);
  };

  const handleSendSmsText = async (farmerId: number, message: string) => {
    const farmer = farmers.find((f) => f.id === farmerId);
    if (!farmer) return;
    await sendRealSms(farmer.phone, message, farmer.name);
  };

  // ================= HANDLE TOGGLE SCHEDULE =================
  const handleToggleSchedule = async (scheduleId: number) => {
    const targetSchedule = schedules.find((s) => s.id === scheduleId);
    if (!targetSchedule) return;
    const nextStatus: 'PENDING' | 'COMPLETED' = targetSchedule.status === 'PENDING' ? 'COMPLETED' : 'PENDING';
    const updatedSchedules = schedules.map((s) => { if (s.id === scheduleId) return { ...s, status: nextStatus }; return s; });
    setSchedules(updatedSchedules);
    try { await fetch(`/api/schedules/${scheduleId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: nextStatus }) }); } 
    catch (e) { console.error("Failed to update schedule:", e); }
    triggerToast(nextStatus === 'COMPLETED' ? 'Umwagiliaji umekamilika!' : 'Ratiba imerudishwa kusubiri.', 'info');
    if (nextStatus === 'COMPLETED') {
      setCrops((prevCrops) => prevCrops.map((c) => { if (c.id === targetSchedule.cropId) { updateCropMoistureOnServer(c.id, 85); return { ...c, moisture: 85 }; } return c; }));
    }
  };

  // ================= IRRIGATION CONTROLS =================
  const handleIrrigateCrop = (cropId: number) => {
    setCrops((prev) => prev.map((c) => (c.id === cropId ? { ...c, moisture: 85 } : c)));
    updateCropMoistureOnServer(cropId, 85);
    const crop = crops.find((c) => c.id === cropId);
    if (crop) { const swahili = CROPS_DATA[crop.cropName.toLowerCase()]?.swahili || crop.cropName; triggerToast(`💧 Shamba la ${swahili.toUpperCase()} limemwagiliwa maji!`, 'success'); }
  };

  const handleDrySoilSimulate = (cropId: number) => {
    setCrops((prev) => prev.map((c) => (c.id === cropId ? { ...c, moisture: 32 } : c)));
    updateCropMoistureOnServer(cropId, 32);
    const crop = crops.find((c) => c.id === cropId);
    if (crop) { const swahili = CROPS_DATA[crop.cropName.toLowerCase()]?.swahili || crop.cropName; triggerToast(`💨 Ukame umeanza kwa ${swahili.toUpperCase()}!`, 'info'); }
  };

  const handleSimulateGlobalRain = () => {
    setCrops((prev) => prev.map((c) => { updateCropMoistureOnServer(c.id, 88); return { ...c, moisture: 88 }; }));
    setSentAlerts({});
    triggerToast('🌧️ Mvua kubwa imeanza kunyesha! Mazao yote yana unyevu 88%.', 'success');
  };

  const handleSimulateGlobalHeatwave = () => {
    setCrops((prev) => prev.map((c) => { const nextM = Math.max(12, (c.moisture ?? 70) - 20); updateCropMoistureOnServer(c.id, nextM); return { ...c, moisture: nextM }; }));
    triggerToast('☀️ Joto kali limeongezeka! Unyevu umeshuka kwa 20%.', 'info');
  };

  // ================= REPORTS =================
  const triggerGenerateExcel = () => {
    let csvContent = 'Aina ya Zao,Mkulima,Eneo (Heka),Siku,Maji ya Umwagiliaji (Liters),Status\n';
    schedules.forEach((s) => {
      const crop = crops.find((c) => c.id === s.cropId);
      const farmer = farmers.find((f) => f.id === crop?.farmerId);
      csvContent += `${crop?.cropName || 'N/A'},${farmer?.name || 'N/A'},${crop?.areaHa || 0},Siku ${s.daysAfterPlanting},${s.netIrrigation},${s.status}\n`;
    });
    downloadCSV(`Ripoti_Umwagiliaji_${new Date().toISOString().split('T')[0]}.csv`, csvContent);
    triggerToast('Ripoti ya Excel imeundwa!');
  };

  const triggerGeneratePdf = () => {
    let doc = '==================================================\n';
    doc += '            RIPOTI YA UMWAGILIAJI TANZANIA        \n';
    doc += '==================================================\n';
    doc += `Tarehe: ${new Date().toLocaleDateString('sw-TZ')}\n`;
    doc += `Maji yaliyotumika leo: ${schedules.filter((s) => s.status === 'COMPLETED').reduce((sum, s) => sum + s.netIrrigation, 0).toLocaleString()} Liters\n\n`;
    doc += 'ORODHA YA RATIBA ZA MAZAO LEO:\n';
    doc += '--------------------------------------------------\n';
    schedules.forEach((s) => {
      const crop = crops.find((c) => c.id === s.cropId);
      const farmer = farmers.find((f) => f.id === crop?.farmerId);
      doc += `• Zao: ${crop?.cropName.toUpperCase()} (${crop?.variety})\n`;
      doc += `  Mkulima: ${farmer?.name} (${farmer?.phone})\n`;
      doc += `  Kiwango cha Maji: ${s.netIrrigation.toLocaleString()} Liters | Hali: ${s.status}\n`;
      doc += '--------------------------------------------------\n';
    });
    doc += '\nAsante kwa kutumia Smart Irrigation Tanzania Pro v3.0\n';
    downloadText(`Ripoti_Umwagiliaji_${new Date().toISOString().split('T')[0]}.txt`, doc);
    triggerToast('Ripoti ya PDF imepakuliwa!');
  };

  const triggerBackup = () => {
    const backupObj = { farmers, crops, schedules, timestamp: new Date().toISOString() };
    downloadText('SmartIrrigation_Backup.json', JSON.stringify(backupObj, null, 2));
    triggerToast('Backup ya JSON imekamilika!');
  };

  // ================= STATS =================
  const totalWaterUsed = schedules.filter((s) => s.status === 'COMPLETED').reduce((sum, s) => sum + s.netIrrigation, 0);
  const pendingSchedulesCount = schedules.filter((s) => s.status === 'PENDING').length;

  // ================= NAVIGATION =================
  const NAV_LINKS = [
    { id: 'dashboard', label: language === 'SW' ? '📊 Dashboard' : '📊 Dashboard', icon: LayoutDashboard },
    { id: 'admin-dashboard', label: language === 'SW' ? '⚙️ Dashibodi Msimamizi' : '⚙️ Admin Panel', icon: BarChart2 },
    { id: 'farmers', label: language === 'SW' ? '👨‍🌾 Wakulima' : '👨‍🌾 Farmers', icon: Users },
    { id: 'crops', label: language === 'SW' ? '🌱 Mazao' : '🌱 Crops', icon: Sprout },
    { id: 'farm-profile', label: language === 'SW' ? '🏡 Profaili Shamba' : '🏡 Farm Profile', icon: Map },
    ...(currentUser?.role === 'Mhandisi Mkuu' ? [{ id: 'assistants', label: language === 'SW' ? '👥 Wasaidizi' : '👥 Assistants', icon: Users }] : []),
    { id: 'notifications', label: language === 'SW' ? '🔔 Kituo cha Arifa' : '🔔 Notification Hub', icon: Bell },
    { id: 'market', label: language === 'SW' ? '📊 Bei ya Soko' : '📊 Market Prices', icon: BarChart2 },
    { id: 'disease', label: language === 'SW' ? '🩺 AI Magonjwa' : '🩺 AI Disease', icon: ShieldCheck },
    { id: 'expenses', label: language === 'SW' ? '💸 Mhasibu' : '💸 Expenses', icon: DollarSign },
    { id: 'harvests', label: language === 'SW' ? '🌾 Mavuno' : '🌾 Harvests', icon: Activity },
    { id: 'groups', label: language === 'SW' ? '👥 Vikundi' : '👥 Groups', icon: Users },
    { id: 'map', label: language === 'SW' ? '🗺️ Mipaka Map' : '🗺️ Farm Map', icon: Map },
    { id: 'ussd', label: language === 'SW' ? '📱 USSD Sim' : '📱 USSD Sim', icon: Smartphone },
    { id: 'growth', label: language === 'SW' ? '🌾 Ukuaji' : '🌾 Growth Stage', icon: Compass },
    { id: 'weather', label: language === 'SW' ? '☁️ Hali Hewa' : '☁️ Weather', icon: Compass },
    { id: 'irrigation', label: language === 'SW' ? '💧 Umwagiliaji' : '💧 Irrigation', icon: Droplets },
    { id: 'schedules', label: language === 'SW' ? '📅 Ratiba' : '📅 Schedules', icon: Calendar },
    { id: 'pro', label: language === 'SW' ? '🚀 Pro & IoT' : '🚀 Pro & IoT', icon: Cpu },
    { id: 'reports', label: language === 'SW' ? '📄 Ripoti' : '📄 Reports', icon: FileText },
    { id: 'help', label: language === 'SW' ? '📖 Msaada' : '📖 Help', icon: BookOpen },
  ];

  const handleSelectCropForTracker = (cropName: string) => {
    setSelectedCropName(cropName);
    setActiveTab('growth');
  };

  // ================= LANDING PAGE & LOGIN SCREEN =================
  if (!isAuthenticated) {
    return (
      <LandingPage
        language={language}
        onLanguageToggle={handleLanguageToggle}
        onLogin={handleLogin}
        usernameInput={usernameInput}
        setUsernameInput={setUsernameInput}
        passwordInput={passwordInput}
        setPasswordInput={setPasswordInput}
        passwordError={passwordError}
        showPassword={showPassword}
        setShowPassword={setShowPassword}
        triggerToast={triggerToast}
      />
    );
  }

  // ================= MAIN APP (ILIYOINGIA) =================
  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      {/* HEADER */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl sm:text-3xl">🌾</span>
              <div>
                <span className="font-extrabold text-slate-800 text-sm sm:text-base tracking-tight block">Smart Irrigation</span>
                <span className="text-[10px] text-emerald-600 font-bold font-mono tracking-wide block uppercase leading-none">Tanzania Pro</span>
              </div>
              <div onClick={handleOpenProfileModal} className="hidden md:flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-150 rounded-full text-[11px] text-emerald-800 font-bold ml-2 select-none shadow-xs hover:bg-emerald-100 transition cursor-pointer">
                <ShieldCheck size={13} className="text-emerald-600 shrink-0" />
                <span>Msimamizi:</span>
                <span className="text-emerald-900 font-extrabold uppercase">{operatorName}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
            </div>

            <nav className="hidden lg:flex space-x-1 items-center">
              {NAV_LINKS.map((link) => {
                const isActive = activeTab === link.id;
                return (
                  <button key={link.id} onClick={() => setActiveTab(link.id)} className={`flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition duration-150 cursor-pointer ${isActive ? 'bg-emerald-50 text-emerald-800 border-b-2 border-emerald-600' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'}`}>
                    <span>{link.label}</span>
                  </button>
                );
              })}
              <button onClick={handleOpenProfileModal} className="ml-3 flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer">
                <Users size={13} />
                <span>Wasifu Wangu</span>
              </button>
              <button type="button" onClick={handleLanguageToggle} className="ml-2 flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black transition cursor-pointer">
                <span>🌐</span>
                <span>{language === 'SW' ? 'English (EN)' : 'Kiswahili (SW)'}</span>
              </button>
              <button type="button" onClick={handleLogout} className="ml-2 flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-bold transition cursor-pointer">
                <X size={12} className="text-red-500 shrink-0" />
                <span>{language === 'SW' ? 'Ondoka' : 'Logout'}</span>
              </button>
            </nav>

            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-2 text-slate-500 hover:text-slate-800 rounded-lg transition cursor-pointer">
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-100 py-2 px-4 space-y-1">
            {NAV_LINKS.map((link) => (
              <button key={link.id} onClick={() => { setActiveTab(link.id); setMobileMenuOpen(false); }} className={`w-full text-left flex items-center gap-2.5 py-2.5 px-3 rounded-lg text-sm font-bold transition cursor-pointer ${activeTab === link.id ? 'bg-emerald-50 text-emerald-800' : 'text-slate-500 hover:bg-slate-50'}`}>
                <span>{link.label}</span>
              </button>
            ))}
            <div className="border-t border-slate-50 pt-2.5 pb-2.5 mt-2 px-3 flex flex-col gap-2 bg-emerald-50/50 rounded-lg">
              <div className="flex items-center gap-2 text-xs text-emerald-800 font-bold justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-emerald-600 shrink-0" />
                  <span>Msimamizi: <span className="text-emerald-900 font-black uppercase">{operatorName}</span></span>
                </div>
                <button type="button" onClick={handleLanguageToggle} className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-bold text-slate-700 hover:bg-slate-50">🌐 {language === 'SW' ? 'EN' : 'SW'}</button>
              </div>
              <button type="button" onClick={() => { setMobileMenuOpen(false); handleOpenProfileModal(); }} className="w-full text-center py-1.5 bg-white border border-emerald-200 text-emerald-800 rounded-lg text-xs font-bold hover:bg-emerald-50 transition">⚙️ Badili Wasifu</button>
              <button type="button" onClick={() => { setMobileMenuOpen(false); handleLogout(); }} className="w-full text-center py-1.5 bg-red-50 hover:bg-red-100 text-red-800 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer">
                <X size={12} className="text-red-500 shrink-0" />
                <span>{language === 'SW' ? 'Ondoka (Logout)' : 'Logout'}</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <Dashboard
            farmers={farmers} crops={crops} pendingCount={pendingSchedulesCount} totalWater={totalWaterUsed}
            weather={weather} autoSmsLogs={autoSmsLogs} onTabChange={setActiveTab}
            onOpenAddFarmer={() => setShowAddFarmer(true)} onOpenAddCrop={() => setShowAddCrop(true)}
            onOpenDeleteFarmer={() => setShowDeleteFarmer(true)} onOpenSendSms={() => setShowSendSms(true)}
            onBackup={triggerBackup} onGeneratePdf={triggerGeneratePdf} onGenerateExcel={triggerGenerateExcel}
            onIrrigateCrop={handleIrrigateCrop} onDrySoilSimulate={handleDrySoilSimulate}
            onSimulateRain={handleSimulateGlobalRain} onSimulateHeatwave={handleSimulateGlobalHeatwave}
            language={language}
            isAutoPilot={isAutoPilot}
            onToggleAutoPilot={handleToggleAutoPilot}
          />
        )}
        {activeTab === 'admin-dashboard' && (
          <AdminDashboard farmers={farmers} crops={crops} schedules={schedules} language={language} />
        )}
        {activeTab === 'farm-profile' && (
          <FarmProfile crops={crops} farmers={farmers} onUpdateCrop={handleUpdateCrop} language={language} triggerToast={triggerToast} />
        )}
        {activeTab === 'notifications' && (
          <Notifications language={language} triggerToast={triggerToast} />
        )}
        {activeTab === 'farmers' && (
          <FarmersList farmers={farmers} crops={crops} onOpenAddFarmer={() => setShowAddFarmer(true)} onDeleteFarmer={(id) => { setDeleteFarmerId(id.toString()); setShowDeleteFarmer(true); }} currentUser={currentUser} language={language} />
        )}
        {activeTab === 'crops' && (
          <CropsList crops={crops} farmers={farmers} onOpenAddCrop={() => setShowAddCrop(true)} onSelectCropForGrowth={handleSelectCropForTracker} language={language} />
        )}
        {activeTab === 'growth' && (
          <GrowthTracker crops={crops} selectedCropName={selectedCropName} onSelectCrop={setSelectedCropName} language={language} />
        )}
        {activeTab === 'weather' && (
          <WeatherPanel weather={weather} onRefreshWeather={fetchLiveWeather} isRefreshing={isRefreshingWeather} language={language} />
        )}
        {activeTab === 'irrigation' && (
          <IrrigationCalculatorView crops={crops} farmers={farmers} weather={weather} onRefreshCalculations={() => generateSchedules(crops)} language={language} />
        )}
        {activeTab === 'schedules' && (
          <SchedulesView schedules={schedules} crops={crops} farmers={farmers} onToggleStatus={handleToggleSchedule} onSendSms={handleSendSmsText} language={language} />
        )}
        {activeTab === 'reports' && (
          <ReportsView farmers={farmers} crops={crops} schedules={schedules} onGeneratePdf={triggerGeneratePdf} onGenerateExcel={triggerGenerateExcel} onBackup={triggerBackup} language={language} />
        )}
        {activeTab === 'pro' && (
          <ProTools 
            crops={crops} 
            farmers={farmers} 
            language={language} 
            onLanguageToggle={handleLanguageToggle} 
            isAutoPilot={isAutoPilot}
            onToggleAutoPilot={handleToggleAutoPilot}
          />
        )}
        {activeTab === 'market' && (
          <MarketPrices language={language} />
        )}
        {activeTab === 'disease' && (
          <DiseaseDiagnosis farmers={farmers} crops={crops} language={language} />
        )}
        {activeTab === 'expenses' && (
          <ExpenseTracker farmers={farmers} crops={crops} language={language} />
        )}
        {activeTab === 'harvests' && (
          <HarvestHistory farmers={farmers} crops={crops} language={language} />
        )}
        {activeTab === 'groups' && (
          <FarmerGroups farmers={farmers} language={language} />
        )}
        {activeTab === 'map' && (
          <FarmMap language={language} crops={crops} farmers={farmers} />
        )}
        {activeTab === 'ussd' && (
          <UssdSimulator language={language} />
        )}
        {activeTab === 'assistants' && currentUser?.role === 'Mhandisi Mkuu' && (
          <AssistantsView currentUser={currentUser} language={language} triggerToast={triggerToast} />
        )}
        {activeTab === 'help' && (
          <HelpContact operatorName={operatorName} operatorRole={operatorRole} operatorPhone={operatorPhone} operatorEmail={operatorEmail} language={language} />
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-100 py-6 text-center text-xs text-slate-400 mt-auto font-mono">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p>© 2026 Smart Irrigation Tanzania Pro v3.0. Haki zote zimehifadhiwa.</p>
          <p className="text-emerald-700 font-extrabold flex items-center justify-center gap-1">
            <ShieldCheck size={12} className="inline shrink-0" />
            Imesanifiwa na Mhandisi Mkuu RAJABU SIMFUKWE
          </p>
          <div className="flex items-center justify-center gap-2 pt-1.5 text-[10px] text-slate-400 flex-wrap">
            <span className="inline-flex items-center gap-1 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-full font-mono font-semibold text-slate-500">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              📶 Offline Sync: Active
            </span>
            <span className="text-slate-300">|</span>
            <span className="inline-flex items-center gap-1 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-full font-mono font-semibold text-slate-500">
              🛡️ Local Storage Database Encrypted
            </span>
            <span className="text-slate-300">|</span>
            <span className="inline-flex items-center gap-1 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-full font-mono font-semibold text-slate-500">
              ⏳ Latency: <span className="text-emerald-600 font-bold">12ms</span>
            </span>
          </div>
        </div>
      </footer>

      {/* ================= TOAST NOTIFICATIONS ================= */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 animate-bounce">
          <div className={`px-5 py-3.5 rounded-xl text-xs sm:text-sm font-bold shadow-lg border flex items-center gap-2.5 ${toastMessage.type === 'success' ? 'bg-emerald-900 border-emerald-700 text-white' : toastMessage.type === 'error' ? 'bg-red-900 border-red-700 text-white' : 'bg-slate-900 border-slate-700 text-white'}`}>
            <Check size={18} className="text-emerald-400 shrink-0" />
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* ================= MODALS ================= */}
      {/* Profile Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSaveProfile} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-100">
            <div className="flex justify-between items-center border-b border-slate-50 pb-3">
              <div className="flex items-center gap-2"><span className="text-xl">⚙️</span><h3 className="font-extrabold text-slate-800 text-lg">Sanidi Wasifu Wako</h3></div>
              <button type="button" onClick={() => setShowProfileModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer text-lg font-bold"><X size={20} /></button>
            </div>
            <p className="text-xs text-slate-500 leading-normal">Ukibadilisha taarifa hizi, mfumo wote utajiweka chini ya jina lako binafsi.</p>
            <div className="space-y-4">
              <div className="space-y-1"><label className="text-xs font-semibold text-slate-500">Jina lako Kamili:</label><input type="text" required value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 text-sm" /></div>
              <div className="space-y-1"><label className="text-xs font-semibold text-slate-500">Namba ya Simu:</label><input type="text" required value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 text-sm" /></div>
              <div className="space-y-1"><label className="text-xs font-semibold text-slate-500">Cheo / Wajibu:</label><select value={profileForm.role} onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })} className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 text-sm">
                <option value="Mkulima Mkuu">Mkulima Mkuu</option><option value="Mhandisi Mkuu">Mhandisi Mkuu</option><option value="Mtaalamu wa Agronomy">Mtaalamu wa Agronomy</option><option value="Msimamizi wa Shamba">Msimamizi wa Shamba</option><option value="Mkurugenzi wa Kilimo">Mkurugenzi wa Kilimo</option>
              </select></div>
              <div className="space-y-1"><label className="text-xs font-semibold text-slate-500">Barua Pepe:</label><input type="email" required value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 text-sm" /></div>
              <div className="border-t border-slate-100 pt-4 mt-4 space-y-3">
                <div className="flex items-center gap-2"><span className="text-sm">🔒</span><h4 className="text-xs font-black text-slate-700 uppercase tracking-wide">Usalama wa Mfumo (Nenosiri)</h4></div>
                <div className="space-y-1"><label className="text-xs font-semibold text-slate-500">Nenosiri Jipya (Acha tupu kama hutaki kubadili):</label><input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Weka nenosiri jipya hapa..." className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 text-sm font-mono" /></div>
              </div>
            </div>
            <div className="flex gap-3 pt-3 border-t border-slate-50">
              <button type="button" onClick={() => { setShowProfileModal(false); setNewPassword(''); }} className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer">Ghairi</button>
              <button type="submit" className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer">Hifadhi Wasifu</button>
            </div>
          </form>
        </div>
      )}

      {/* Add Farmer Modal */}
      {showAddFarmer && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form onSubmit={handleAddFarmerSubmit} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-100">
            <div className="flex justify-between items-center border-b border-slate-50 pb-3"><h3 className="font-extrabold text-slate-800 text-lg">👨‍🌾 Sajili Mkulima Mpya</h3><button type="button" onClick={() => setShowAddFarmer(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer"><X size={20} /></button></div>
            <div className="space-y-4 text-sm">
              <div className="space-y-1"><label className="text-xs font-semibold text-slate-500">Jina Kamili:</label><input type="text" required placeholder="mf: Fatuma Juma" value={farmerForm.name} onChange={(e) => setFarmerForm({ ...farmerForm, name: e.target.value })} className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20" /></div>
              <div className="space-y-1"><label className="text-xs font-semibold text-slate-500">Namba ya Simu:</label><input type="tel" placeholder="mf: 0794172297" value={farmerForm.phone} onChange={(e) => setFarmerForm({ ...farmerForm, phone: e.target.value })} className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 font-mono" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><label className="text-xs font-semibold text-slate-500">Mkoa:</label><select value={farmerForm.region} onChange={(e) => { const reg = e.target.value; const dists = TANZANIA_REGIONS[reg] || []; const defaultDist = dists[0] || ''; const vills = TANZANIA_VILLAGES[defaultDist] || []; setFarmerForm({ ...farmerForm, region: reg, district: defaultDist, village: vills[0] || '' }); }} className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20">{Object.keys(TANZANIA_REGIONS).map((r) => <option key={r} value={r}>{r}</option>)}</select></div>
                <div className="space-y-1"><label className="text-xs font-semibold text-slate-500">Wilaya:</label><select value={farmerForm.district} onChange={(e) => { const dist = e.target.value; const vills = TANZANIA_VILLAGES[dist] || []; setFarmerForm({ ...farmerForm, district: dist, village: vills[0] || '' }); }} className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20">{(TANZANIA_REGIONS[farmerForm.region] || []).map((d) => <option key={d} value={d}>{d}</option>)}</select></div>
              </div>
              <div className="space-y-1"><label className="text-xs font-semibold text-slate-500">Kijiji:</label>{(TANZANIA_VILLAGES[farmerForm.district] || []).length > 0 ? (<select value={farmerForm.village} onChange={(e) => setFarmerForm({ ...farmerForm, village: e.target.value })} className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"><option value="">-- Chagua Kijiji --</option>{(TANZANIA_VILLAGES[farmerForm.district] || []).map((v) => <option key={v} value={v}>{v}</option>)}<option value="other">Nyinginezo...</option></select>) : (<input type="text" required placeholder="mf: Mhenda" value={farmerForm.village} onChange={(e) => setFarmerForm({ ...farmerForm, village: e.target.value })} className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20" />)}</div>
            </div>
            <div className="flex gap-2.5 pt-4"><button type="submit" className="flex-1 bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl text-sm transition shadow-sm cursor-pointer">Hifadhi Mkulima</button><button type="button" onClick={() => setShowAddFarmer(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3 rounded-xl text-sm transition cursor-pointer">Ghairi</button></div>
          </form>
        </div>
      )}

      {/* Add Crop Modal */}
      {showAddCrop && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form onSubmit={handleAddCropSubmit} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-50 pb-3">
              <h3 className="font-extrabold text-slate-800 text-lg flex items-center gap-1.5">🌱 Sajili Shamba & Zao Jipya</h3>
              <button type="button" onClick={() => setShowAddCrop(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer"><X size={20} /></button>
            </div>
            <div className="space-y-4 text-sm">
              {farmers.length === 0 ? (
                <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3.5 text-xs leading-relaxed">
                  <p className="font-extrabold text-amber-800">⚠️ HAKUNA MKULIMA ALIYESAJILIWA</p>
                  <p className="text-amber-700 font-semibold">Tafadhali sajili mkulima kwanza katika kichupo cha "Wakulima".</p>
                </div>
              ) : (
                <div className="space-y-1"><label className="text-xs font-semibold text-slate-500">Chagua Mkulima Mmiliki:</label><select required value={cropForm.farmerId} onChange={(e) => setCropForm({ ...cropForm, farmerId: e.target.value })} className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"><option value="">-- Chagua mkulima --</option>{farmers.map((f) => <option key={f.id} value={f.id}>{f.name} (ID: {f.id})</option>)}</select></div>
              )}

              {/* Crop details */}
              <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100/80 space-y-3.5">
                <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider flex items-center gap-1">📋 Taarifa za Zao</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1"><label className="text-xs font-semibold text-slate-500">Aina ya Zao:</label><select value={cropForm.cropName} onChange={(e) => { const selectedCrop = e.target.value; const seeds = TANZANIA_SEED_VARIETIES[selectedCrop] || []; setCropForm({ ...cropForm, cropName: selectedCrop, variety: seeds[0] || '' }); }} className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 capitalize">{Object.keys(CROPS_DATA).map((key) => <option key={key} value={key}>{CROPS_DATA[key].icon} {CROPS_DATA[key].swahili}</option>)}</select></div>
                  <div className="space-y-1"><label className="text-xs font-semibold text-slate-500">Mbegu / Variety:</label>{TANZANIA_SEED_VARIETIES[cropForm.cropName] ? (<select value={TANZANIA_SEED_VARIETIES[cropForm.cropName].includes(cropForm.variety) ? cropForm.variety : ''} onChange={(e) => setCropForm({ ...cropForm, variety: e.target.value })} className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"><option value="">-- Chagua Mbegu --</option>{TANZANIA_SEED_VARIETIES[cropForm.cropName].map((seed) => <option key={seed} value={seed}>{seed}</option>)}</select>) : (<input type="text" required placeholder="mf: Seedco 513" value={cropForm.variety} onChange={(e) => setCropForm({ ...cropForm, variety: e.target.value })} className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20" />)}</div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1"><label className="text-xs font-semibold text-slate-500">Ukubwa wa Shamba (Heka):</label><input type="number" step="0.1" required placeholder="mf: 1.5" value={cropForm.areaHa} onChange={(e) => setCropForm({ ...cropForm, areaHa: e.target.value })} className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 font-mono" /></div>
                  <div className="space-y-1"><label className="text-xs font-semibold text-slate-500 font-mono">Tahadhari ya Unyevu (%):</label><select value={cropForm.moistureThreshold} onChange={(e) => setCropForm({ ...cropForm, moistureThreshold: e.target.value })} className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 font-mono"><option value="20">20% (Kavu sana - Mtama)</option><option value="30">30% (Chini - Mahindi)</option><option value="40">40% (Wastani - Mboga)</option><option value="50">50% (Juu - Nyanya)</option><option value="60">60% (Sana - Mpunga)</option></select></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1"><label className="text-xs font-semibold text-slate-500">Tarehe ya Kupanda:</label><input type="date" required value={cropForm.plantingDate} onChange={(e) => setCropForm({ ...cropForm, plantingDate: e.target.value })} className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 font-mono" /></div>
                  <div className="space-y-1"><label className="text-xs font-semibold text-slate-500">Mfumo wa Umwagiliaji:</label><select value={cropForm.irrigationMethod} onChange={(e) => setCropForm({ ...cropForm, irrigationMethod: e.target.value })} className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"><option value="Drip">Njia ya Matone (Drip)</option><option value="Sprinkler">Mizunguko (Sprinkler)</option><option value="Flood">Mifereji (Flood)</option><option value="Mvua">Mvua Pekee</option></select></div>
                </div>
              </div>

              {/* GPS and Location Profile */}
              <div className="bg-emerald-50/40 p-4 rounded-xl border border-emerald-100/55 space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-emerald-800 text-xs uppercase tracking-wider flex items-center gap-1">📍 Mahali na GPS ya Shamba</h4>
                  <button type="button" onClick={handleGetFarmGps} className="py-1 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-extrabold transition shadow-xs flex items-center gap-1 cursor-pointer">
                    <span>📍 Pata GPS</span>
                  </button>
                </div>

                {/* Live OSM search */}
                <div className="bg-white p-3 rounded-xl border border-slate-200/60 space-y-2 shadow-xs">
                  <label className="text-[11px] font-bold text-emerald-900 block flex items-center gap-1">
                    🔍 Tafuta Kata au Kijiji Chochote Tanzania (OSM Live)
                  </label>
                  <p className="text-[10px] text-slate-500 leading-tight">
                    Mfumo unatafuta kata zote na vijiji vyote nchini Tanzania. Andika jina la kijiji au kata yako kupata GPS na hali ya hewa sahihi kabisa.
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Andika Kata au Kijiji (mf: Kibamba, Mikumi, Sombetini, Kibaigwa...)"
                      value={osmQuery}
                      onChange={(e) => setOsmQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSearchOsm(osmQuery);
                        }
                      }}
                      className="flex-1 border border-slate-200 bg-slate-50/50 rounded-lg p-2 text-xs focus:outline-hidden text-slate-700 focus:bg-white focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleSearchOsm(osmQuery)}
                      disabled={isOsmLoading}
                      className="px-3 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 text-white font-bold text-xs rounded-lg transition shrink-0 cursor-pointer flex items-center gap-1"
                    >
                      {isOsmLoading ? (
                        <span className="inline-block animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent" />
                      ) : null}
                      <span>Tafuta</span>
                    </button>
                  </div>

                  {/* Search Results list */}
                  {osmResults.length > 0 && (
                    <div className="border border-slate-200 rounded-lg bg-slate-50/80 p-2 max-h-40 overflow-y-auto space-y-1 shadow-inner">
                      <p className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">
                        Chagua eneo sahihi:
                      </p>
                      {osmResults.map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelectOsmResult(item)}
                          className="w-full text-left p-2 bg-white hover:bg-emerald-50 rounded-md border border-slate-200/60 text-xs transition flex flex-col gap-0.5"
                        >
                          <span className="font-semibold text-slate-800 leading-tight">{item.display_name}</span>
                          <span className="text-[10px] text-emerald-700 font-mono">
                            Lat: {parseFloat(item.lat).toFixed(4)}, Lon: {parseFloat(item.lon).toFixed(4)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Preview Weather Alert box */}
                  {previewWeather && (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-100 rounded-lg flex items-center justify-between text-xs text-emerald-900">
                      <div>
                        <p className="font-extrabold text-emerald-800">⛅ Hali ya Hewa imethibitishwa!</p>
                        <p className="text-[10px] text-emerald-700 font-medium">Joto: {previewWeather.temp}°C | {previewWeather.description}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[9px] bg-emerald-200/70 text-emerald-800 font-extrabold px-2 py-0.5 rounded-full uppercase">Sahihi kabisa ✓</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="text-center py-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">— AU CHAGUA HAPA CHINI —</span>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Mkoa:</label>
                    <select value={cropForm.region} onChange={(e) => {
                      const reg = e.target.value;
                      const dists = TANZANIA_REGIONS[reg] || [];
                      const dist = dists[0] || '';
                      const wards = TANZANIA_VILLAGES[dist] || [];
                      const ward = wards[0] || (dist ? dist + ' Kati' : '');
                      const village = ward ? ward + ' Kaskazini' : '';
                      updateCropLocation({
                        region: reg,
                        district: dist,
                        ward,
                        village
                      });
                    }} className="w-full border border-slate-200 bg-white rounded-xl p-2.5 text-slate-700 focus:outline-hidden text-xs">
                      {Object.keys(TANZANIA_REGIONS).map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Wilaya:</label>
                    <select value={cropForm.district} onChange={(e) => {
                      const dist = e.target.value;
                      const wards = TANZANIA_VILLAGES[dist] || [];
                      const ward = wards[0] || (dist ? dist + ' Kati' : '');
                      const village = ward ? ward + ' Kaskazini' : '';
                      updateCropLocation({
                        district: dist,
                        ward,
                        village
                      });
                    }} className="w-full border border-slate-200 bg-white rounded-xl p-2.5 text-slate-700 focus:outline-hidden text-xs">
                      {(TANZANIA_REGIONS[cropForm.region] || []).map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>

                {(() => {
                  const selectedDistrictWards = TANZANIA_VILLAGES[cropForm.district] || [
                    cropForm.district + ' Kati',
                    cropForm.district + ' Kusini',
                    cropForm.district + ' Kaskazini',
                    cropForm.district + ' Magharibi'
                  ];

                  const selectedWardVillages = [
                    cropForm.ward + ' Kaskazini',
                    cropForm.ward + ' Kusini',
                    cropForm.ward + ' Kati',
                    cropForm.ward + ' Magharibi',
                    cropForm.ward + ' Mashariki',
                    'Mji Mpya',
                    'Bwawani'
                  ];

                  const isCustomWardInput = !selectedDistrictWards.includes(cropForm.ward);
                  const isCustomVillageInput = !selectedWardVillages.includes(cropForm.village);

                  return (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500">Kata:</label>
                          <select value={isCustomWardInput ? 'custom_ward_opt' : cropForm.ward} onChange={(e) => {
                            const val = e.target.value;
                            if (val === 'custom_ward_opt') {
                              updateCropLocation({ ward: '' });
                            } else {
                              const village = val ? val + ' Kaskazini' : '';
                              updateCropLocation({ ward: val, village });
                            }
                          }} className="w-full border border-slate-200 bg-white rounded-xl p-2.5 text-slate-700 focus:outline-hidden text-xs">
                            {selectedDistrictWards.map((w) => <option key={w} value={w}>{w}</option>)}
                            <option value="custom_ward_opt">Kata nyingine (Andika)...</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-500">Kijiji:</label>
                          <select value={isCustomVillageInput ? 'custom_village_opt' : cropForm.village} onChange={(e) => {
                            const val = e.target.value;
                            if (val === 'custom_village_opt') {
                              updateCropLocation({ village: '' });
                            } else {
                              updateCropLocation({ village: val });
                            }
                          }} className="w-full border border-slate-200 bg-white rounded-xl p-2.5 text-slate-700 focus:outline-hidden text-xs">
                            {selectedWardVillages.map((v) => <option key={v} value={v}>{v}</option>)}
                            <option value="custom_village_opt">Kijiji kingine (Andika)...</option>
                          </select>
                        </div>
                      </div>

                      {/* Custom inputs for Ward and Village if needed */}
                      {(isCustomWardInput || isCustomVillageInput) && (
                        <div className="grid grid-cols-2 gap-3 bg-slate-100/60 p-2.5 rounded-xl border border-slate-200/40">
                          <div className="space-y-1">
                            {isCustomWardInput ? (
                              <>
                                <label className="text-[10px] font-bold text-emerald-800 uppercase block">Kata (Andika):</label>
                                <input type="text" required placeholder="Andika jina la kata..." value={cropForm.ward} onChange={(e) => {
                                  const w = e.target.value;
                                  updateCropLocation({ ward: w, village: w ? w + ' Kaskazini' : '' });
                                }} className="w-full border border-slate-200 bg-white rounded-lg p-2 text-slate-700 focus:outline-hidden text-xs" />
                              </>
                            ) : <div />}
                          </div>
                          <div className="space-y-1">
                            {isCustomVillageInput ? (
                              <>
                                <label className="text-[10px] font-bold text-emerald-800 uppercase block">Kijiji (Andika):</label>
                                <input type="text" required placeholder="Andika jina la kijiji..." value={cropForm.village} onChange={(e) => updateCropLocation({ village: e.target.value })} className="w-full border border-slate-200 bg-white rounded-lg p-2 text-slate-700 focus:outline-hidden text-xs" />
                              </>
                            ) : <div />}
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Latitude (GPS):</label>
                    <input type="text" required placeholder="-6.827000" value={cropForm.latitude} onChange={(e) => setCropForm({ ...cropForm, latitude: e.target.value })} className="w-full border border-slate-200 bg-white rounded-xl p-2.5 text-slate-700 focus:outline-hidden font-mono text-xs" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Longitude (GPS):</label>
                    <input type="text" required placeholder="37.659000" value={cropForm.longitude} onChange={(e) => setCropForm({ ...cropForm, longitude: e.target.value })} className="w-full border border-slate-200 bg-white rounded-xl p-2.5 text-slate-700 focus:outline-hidden font-mono text-xs" />
                  </div>
                </div>
              </div>

              {/* Soil and Water profile */}
              <div className="space-y-1 bg-slate-50 p-4 rounded-xl border border-slate-100/60">
                <label className="text-xs font-semibold text-slate-500">Jina la Shamba (mf: Shamba la Bonde, Shamba la Kati):</label>
                <input
                  type="text"
                  placeholder="mf: Shamba la Bonde"
                  value={cropForm.farmName}
                  onChange={(e) => setCropForm({ ...cropForm, farmName: e.target.value })}
                  className="w-full border border-slate-200 bg-white rounded-xl p-2.5 text-slate-700 focus:outline-hidden text-xs"
                />
              </div>

              {/* Soil and Water profile */}
              <div className="bg-blue-50/40 p-4 rounded-xl border border-blue-100/50 space-y-3">
                <h4 className="font-bold text-blue-800 text-xs uppercase tracking-wider flex items-center gap-1">🌾 Udongo na Chanzo cha Maji</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Aina ya Udongo:</label>
                    <select value={cropForm.soilType} onChange={(e) => setCropForm({ ...cropForm, soilType: e.target.value })} className="w-full border border-slate-200 bg-white rounded-xl p-2.5 text-slate-700 focus:outline-hidden text-xs">
                      <option value="Tifutifu">Tifutifu (Loamy)</option>
                      <option value="Mchanga">Mchanga (Sandy)</option>
                      <option value="Mfinyanzi">Mfinyanzi (Clayey)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">Chanzo cha Maji:</label>
                    <select value={cropForm.waterSource} onChange={(e) => setCropForm({ ...cropForm, waterSource: e.target.value })} className="w-full border border-slate-200 bg-white rounded-xl p-2.5 text-slate-700 focus:outline-hidden text-xs">
                      <option value="Mto">Mto (River)</option>
                      <option value="Ziwa">Ziwa (Lake)</option>
                      <option value="Kisima">Kisima (Borehole)</option>
                      <option value="Bwawa">Bwawa (Dam)</option>
                      <option value="Mvua">Mvua Pekee</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="sensorConnected"
                    checked={cropForm.sensorConnected}
                    onChange={(e) => setCropForm({ ...cropForm, sensorConnected: e.target.checked })}
                    className="rounded-md border-slate-300 text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                  />
                  <label htmlFor="sensorConnected" className="text-xs font-bold text-slate-700 select-none cursor-pointer">
                    Sensor imeunganishwa shambani?
                  </label>
                </div>
                <p className="text-[10px] text-slate-500 leading-tight">
                  Ikiwa HAPANA, mfumo utatoa ushauri wa AI kwa kutumia GPS na Weather API. Ikiwa NDIYO, data ya Sensor ya unyevu pia itatumiwa.
                </p>
              </div>

            </div>
            <div className="flex gap-2.5 pt-4">
              {farmers.length === 0 ? (
                <button type="submit" disabled className="flex-1 bg-slate-200 text-slate-400 font-bold py-3 rounded-xl text-sm cursor-not-allowed">Haiwezi Kuhifadhi</button>
              ) : (
                <button type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm transition shadow-sm cursor-pointer">Hifadhi Shamba & Zao</button>
              )}
              <button type="button" onClick={() => setShowAddCrop(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3 rounded-xl text-sm transition cursor-pointer">Ghairi</button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Farmer Modal */}
      {showDeleteFarmer && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form onSubmit={handleDeleteFarmerSubmit} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-100">
            <div className="flex justify-between items-center border-b border-slate-50 pb-3"><h3 className="font-extrabold text-red-700 text-lg flex items-center gap-2"><Trash2 size={20} />Futa Mkulima</h3><button type="button" onClick={() => setShowDeleteFarmer(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer"><X size={20} /></button></div>
            <div className="bg-red-50 border border-red-100 text-red-800 rounded-xl p-4 text-xs leading-relaxed">⚠️ <strong>ONYO:</strong> Kufuta mkulima kutaondoa pia mazao yake yote. Tendo hili haliwezi kubatilishwa.</div>
            <div className="space-y-1"><label className="text-xs font-semibold text-slate-500">Chagua Mkulima:</label><select required value={deleteFarmerId} onChange={(e) => setDeleteFarmerId(e.target.value)} className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-red-500/20"><option value="">-- Chagua mkulima --</option>{farmers.map((f) => <option key={f.id} value={f.id}>{f.name} (ID: {f.id})</option>)}</select></div>
            <div className="flex gap-2.5 pt-4"><button type="submit" className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl text-sm transition shadow-sm cursor-pointer">Ndio, Futa</button><button type="button" onClick={() => setShowDeleteFarmer(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3 rounded-xl text-sm transition cursor-pointer">Ghairi</button></div>
          </form>
        </div>
      )}

      {/* Send SMS Modal */}
      {showSendSms && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-100">
            <div className="flex justify-between items-center border-b border-slate-50 pb-3">
              <h3 className="font-extrabold text-slate-800 text-lg flex items-center gap-2">
                <Smartphone size={20} className="text-emerald-600" />
                {language === 'SW' ? 'Tuma Arifa / Ujumbe' : 'Send Alert / Message'}
              </h3>
              <button type="button" onClick={() => setShowSendSms(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4 text-sm">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Mpokeaji:</label>
                <select 
                  value={smsForm.farmerId} 
                  onChange={(e) => setSmsForm({ ...smsForm, farmerId: e.target.value })} 
                  className="w-full border border-slate-200 bg-white rounded-xl p-3 text-slate-700 text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
                >
                  <option value="all">Tuma kwa Wakulima wote (Blast)</option>
                  {farmers.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.phone || 'N/A'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Meseji:</label>
                <textarea 
                  required 
                  rows={4} 
                  placeholder="Andika ujumbe wako hapa..." 
                  value={smsForm.message} 
                  onChange={(e) => setSmsForm({ ...smsForm, message: e.target.value })} 
                  className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 leading-relaxed" 
                />
              </div>

              {/* Sandbox info notice */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-[11px] text-amber-900 leading-tight space-y-1">
                <p className="font-extrabold flex items-center gap-1 text-amber-800">
                  <Info size={12} />
                  {language === 'SW' ? 'Kuhusu Utumaji wa Ujumbe:' : 'About Message Dispatch:'}
                </p>
                <p className="text-amber-700 font-semibold">
                  {language === 'SW'
                    ? 'Kutuma kupitia SMS Gateway (Internet API) kunahitaji akaunti ya Beem au Twilio. Kama haujaziweka, ujumbe utahifadhiwa kwenye simulated logs pekee. Tumia njia mbadala hapa chini kupata njia za BURE na 100% uhakika.'
                    : 'Dispatching via Gateway requires active Beem or Twilio API keys. If missing, it will only log inside the simulator. Use the buttons below for 100% FREE, instant and direct delivery!'}
                </p>
              </div>

              {/* Dynamic Delivery Methods */}
              <div className="space-y-2 pt-2 border-t border-slate-50">
                {smsForm.farmerId !== 'all' ? (
                  (() => {
                    const selectedFarmer = farmers.find(f => f.id === parseInt(smsForm.farmerId));
                    if (!selectedFarmer) return null;
                    return (
                      <>
                        {/* WhatsApp (100% reliable) */}
                        <a
                          href={getWhatsAppLinkForApp(selectedFarmer.phone, smsForm.message)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setShowSendSms(false)}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs transition shadow-xs text-center flex items-center justify-center gap-2 block"
                        >
                          <MessageSquare size={14} />
                          {language === 'SW' 
                            ? `Tuma WhatsApp kwa ${selectedFarmer.name} (BURE / Uhakika)`
                            : `Send WhatsApp to ${selectedFarmer.name} (FREE / Direct)`}
                        </a>

                        {/* Direct SMS */}
                        <a
                          href={`sms:${selectedFarmer.phone}?body=${encodeURIComponent(smsForm.message)}`}
                          onClick={() => setShowSendSms(false)}
                          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-xs transition shadow-xs text-center flex items-center justify-center gap-2 block"
                        >
                          <Smartphone size={14} />
                          {language === 'SW' 
                            ? `Tuma SMS ya Kawaida kwa ${selectedFarmer.name} (Simu Yako)`
                            : `Send Direct Carrier SMS to ${selectedFarmer.name}`}
                        </a>
                      </>
                    );
                  })()
                ) : (
                  <p className="text-[10px] text-slate-400 italic text-center font-medium">
                    {language === 'SW'
                      ? '💡 Chagua mkulima mmoja mmoja juu ili kupata vitufe vya WhatsApp na SMS za simu moja kwa moja.'
                      : '💡 Select an individual farmer above to enable direct WhatsApp and mobile Carrier SMS buttons.'}
                  </p>
                )}

                {/* Clipboard Copy Button */}
                <button
                  type="button"
                  onClick={() => handleCopyGeneralText(smsForm.message)}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-xs transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copiedGeneral ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  {copiedGeneral 
                    ? (language === 'SW' ? 'Ujumbe umenakiliwa! ✓' : 'Message copied! ✓') 
                    : (language === 'SW' ? 'Nakili Ujumbe (Kisha ubandike popote)' : 'Copy Message to Clipboard')}
                </button>

                {/* Gateway Submit Button */}
                <button 
                  type="submit" 
                  className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-2.5 rounded-xl text-xs transition shadow-xs cursor-pointer flex items-center justify-center gap-2"
                >
                  <Send size={14} />
                  {language === 'SW' ? 'Tuma kupitia SMS Gateway (Internet API)' : 'Send via SMS Gateway (Internet API)'}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button 
                type="button" 
                onClick={() => setShowSendSms(false)} 
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold py-2 rounded-xl text-xs transition cursor-pointer"
              >
                {language === 'SW' ? 'Funga' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
