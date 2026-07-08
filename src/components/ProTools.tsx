import React, { useState, useEffect } from 'react';
import { Crop, Farmer } from '../types';
import { CROPS_DATA } from '../data';
import {
  Cpu,
  DollarSign,
  ShoppingBag,
  Bug,
  Lock,
  Calendar as CalendarIcon,
  Droplet,
  Plus,
  Trash2,
  ShieldCheck,
  Check,
  Phone,
  MessageSquare,
  Terminal,
  FileCheck,
  Zap,
  Battery,
  Layers,
  Activity,
  Compass,
  Settings,
  Info,
  HelpCircle,
  TrendingUp,
  Sparkles,
  Calculator,
  AlertTriangle,
  Search,
  ArrowRight,
  FileText,
  ShieldAlert,
  RefreshCw,
  MapPin,
  CheckCircle2
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface ProToolsProps {
  crops: Crop[];
  farmers: Farmer[];
  language: 'SW' | 'EN';
  onLanguageToggle: () => void;
  isAutoPilot?: boolean;
  onToggleAutoPilot?: () => void;
}

interface FinancialLog {
  id: number;
  cropId: number;
  type: 'EXPENSE' | 'INCOME';
  category: string;
  amount: number;
  description: string;
  date: string;
}

interface AuditLog {
  id: number;
  timestamp: string;
  action: string;
  category: 'SECURITY' | 'IOT' | 'SYSTEM' | 'SMS';
  details: string;
  operator: string;
}

interface SoilType {
  id: 'loam' | 'clay' | 'sand';
  name_sw: string;
  name_en: string;
  dryAnalog: number;
  wetAnalog: number;
  idealMin: number;
  idealMax: number;
  desc_sw: string;
  desc_en: string;
}

const SOIL_TYPES: SoilType[] = [
  {
    id: 'loam',
    name_sw: 'Udongo wa Tifutifu (Loam)',
    name_en: 'Loam Soil (Tifutifu)',
    dryAnalog: 3200,
    wetAnalog: 1300,
    idealMin: 40,
    idealMax: 75,
    desc_sw: 'Udongo bora kabisa kwa kilimo cha mboga na nafaka. Unashikilia unyevu wastani na una rutuba kubwa.',
    desc_en: 'Excellent for vegetables and grains. Retains moderate moisture and is highly fertile.'
  },
  {
    id: 'clay',
    name_sw: 'Udongo wa Mfinyanzi (Clay)',
    name_en: 'Clay Soil (Mfinyanzi)',
    dryAnalog: 3400,
    wetAnalog: 1100,
    idealMin: 50,
    idealMax: 80,
    desc_sw: 'Unashikilia maji kwa muda mrefu sana. Unahitaji umwagiliaji wa polepole (Drip) ili kuzuia madimbwi.',
    desc_en: 'Retains water for a long time. Requires slow irrigation (drip) to prevent waterlogging.'
  },
  {
    id: 'sand',
    name_sw: 'Udongo wa Mchanga (Sandy)',
    name_en: 'Sandy Soil (Mchanga)',
    dryAnalog: 2900,
    wetAnalog: 1600,
    idealMin: 30,
    idealMax: 60,
    desc_sw: 'Maji yanapita kwa haraka sana. Unahitaji umwagiliaji wa mara kwa mara lakini kwa viwango vidogo vidogo.',
    desc_en: 'Drains very quickly. Requires frequent but light watering rounds.'
  }
];

export const ProTools: React.FC<ProToolsProps> = ({ 
  crops, 
  farmers: _farmers, 
  language = 'SW', 
  onLanguageToggle: _onLanguageToggle,
  isAutoPilot = false,
  onToggleAutoPilot
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'iot' | 'finance' | 'calendar' | 'pests' | 'market' | 'security'>('iot');

  // Soil & IoT States
  const [selectedSoil, setSelectedSoil] = useState<SoilType>(SOIL_TYPES[0]);
  const [selectedIotCropId, setSelectedIotCropId] = useState<number>(crops[0]?.id || 201);
  const [soilMoistureSim, setSoilMoistureSim] = useState<number>(38);
  const [tempSim, setTempSim] = useState<number>(29);
  const [humiditySim, setHumiditySim] = useState<number>(65);
  const [valveStatus, setValveStatus] = useState<'ON' | 'OFF'>('OFF');
  const [activeIotNode, setActiveIotNode] = useState<string>('NODE-TZ-01');
  
  // Power & Hydraulics Simulation States (Dynamic)
  const [batteryVoltage, setBatteryVoltage] = useState<number>(12.6);
  const [solarCurrent, setSolarCurrent] = useState<number>(1.4); // Amps
  const [waterFlowRate, setWaterFlowRate] = useState<number>(0); // Liters per minute
  const [totalWaterDischarged, setTotalWaterDischarged] = useState<number>(2450); // Liters
  
  // ESP32 Code Mode Toggle
  const [codeMode, setCodeMode] = useState<'wifi' | 'gprs' | 'sms'>('wifi');

  const [iotLogs, setIotLogs] = useState<string[]>([
    '[INIT] System initializing... Gateway Node active.',
    '[WiFi] Handshaking secure session via SSL/TLS SHA-256.',
    '[ESP32] Controller connected. MAC Address: 24:0A:C4:05:43:9A',
    '[CONFIG] Calibration payload parsed successfully from cloud.',
    '[READY] Core sensor loops actively returning payload.'
  ]);

  // Financial tracking state
  const [financeLogs, setFinanceLogs] = useState<FinancialLog[]>(() => {
    const saved = localStorage.getItem('smart_irr_finance');
    if (saved) return JSON.parse(saved);
    return [
      { id: 1, cropId: crops[0]?.id || 201, type: 'EXPENSE', category: 'Mbegu (Seeds)', amount: 45000, description: 'Kununua mbegu chotara SeedCo 513', date: '2026-05-12' },
      { id: 2, cropId: crops[0]?.id || 201, type: 'EXPENSE', category: 'Mbolea (Fertilizers)', amount: 110000, description: 'Minjingu Organic na Yara Mila Otesha', date: '2026-05-20' },
      { id: 3, cropId: crops[1]?.id || 202, type: 'EXPENSE', category: 'Dawa (Pesticides)', amount: 25000, description: 'Kuzuia wadudu na ukungu kwenye Nyanya', date: '2026-06-05' },
      { id: 4, cropId: crops[0]?.id || 201, type: 'INCOME', category: 'Mauzo ya Mavuno (Sales)', amount: 850000, description: 'Kuuza gunia 10 za Mahindi soko kuu', date: '2026-06-25' },
    ];
  });

  const [finForm, setFinForm] = useState({
    cropId: crops[0]?.id || 201,
    type: 'EXPENSE' as 'EXPENSE' | 'INCOME',
    category: 'Mbolea (Fertilizers)',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Pest state
  const [pestSearch, setPestSearch] = useState('');

  // Security and Audit log state
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem('smart_irr_audit_logs');
    if (saved) return JSON.parse(saved);
    return [
      { id: 1, timestamp: '2026-06-26T08:12:00Z', action: 'USER_LOGIN', category: 'SECURITY', details: 'Operator successfully verified with SHA-256 secret authorization token.', operator: 'Msimamizi' },
      { id: 2, timestamp: '2026-06-26T09:30:15Z', action: 'IOT_HEARTBEAT', category: 'IOT', details: 'IoT Device TZ-ESP32-9428 reported soil moisture 38% (Threshold trigger active).', operator: 'Auto-Daemon' },
      { id: 3, timestamp: '2026-06-26T10:15:30Z', action: 'SMS_ALERT_SENT', category: 'SMS', details: 'SMS warning broadcasted: Soil moisture low on Block A.', operator: 'System Router' },
      { id: 4, timestamp: '2026-06-26T11:05:00Z', action: 'DATABASE_BACKUP', category: 'SYSTEM', details: 'Automatic backup generated. Cryptographic hash sum verified.', operator: 'Admin DB' },
    ];
  });

  // Enhanced Finance States
  const [finCropFilter, setFinCropFilter] = useState<string>('ZOTE');
  const [finTypeFilter, setFinTypeFilter] = useState<string>('ZOTE');
  const [finSearch, setFinSearch] = useState<string>('');

  // Enhanced Calendar States
  const [calcHectares, setCalcHectares] = useState<number>(1);
  const [calcSoilPh, setCalcSoilPh] = useState<number>(6.5);
  const [customPlantingDate, setCustomPlantingDate] = useState<string>('2026-05-01');

  // Enhanced Pest States
  const [diagCrop, setDiagCrop] = useState<string>('');
  const [diagPart, setDiagPart] = useState<string>('');
  const [diagSymptom, setDiagSymptom] = useState<string>('');
  const [diagResult, setDiagResult] = useState<{ name: string; sci: string; solution: string; level: string } | null>(null);
  
  // Outbreaks database state
  const [outbreakReports, setOutbreakReports] = useState<Array<{ id: number; crop: string; pest: string; location: string; date: string; status: 'CRITICAL' | 'MONITORED' }>>([
    { id: 1, crop: 'Mahindi', pest: 'Kiwavi Jeshi (Armyworm)', location: 'Kilosa, Morogoro', date: '2026-06-30', status: 'CRITICAL' },
    { id: 2, crop: 'Nyanya', pest: 'Tuta absoluta (Kanitangaze)', location: 'Mvomero, Morogoro', date: '2026-07-02', status: 'MONITORED' },
    { id: 3, crop: 'Ndizi', pest: 'Minyauko ya Bakteria (BXW)', location: 'Bukoba, Kagera', date: '2026-06-25', status: 'CRITICAL' }
  ]);
  const [newOutbreakCrop, setNewOutbreakCrop] = useState<string>('Mahindi');
  const [newOutbreakPest, setNewOutbreakPest] = useState<string>('');
  const [newOutbreakLocation, setNewOutbreakLocation] = useState<string>('');

  // Enhanced Market States
  const [marketCategory, setMarketCategory] = useState<string>('Zote');
  const [marketRegion, setMarketRegion] = useState<string>('Zote');
  const [quoteCart, setQuoteCart] = useState<Array<{ name: string; pricePerUnit: number; qty: number; type: string }>>([
    { name: 'YaraMila Otesha Fertilizer', pricePerUnit: 115000, qty: 2, type: 'Mbolea' },
    { name: 'SeedCo Maize Hybrid 513 (10kg)', pricePerUnit: 45000, qty: 1, type: 'Mbegu' }
  ]);
  const [customQuoteSuppliers, setCustomQuoteSuppliers] = useState<string>('Yara Tanzania Ltd');
  const [generatedQuotation, setGeneratedQuotation] = useState<any | null>(null);

  // Enhanced Security States
  const [auditFilter, setAuditFilter] = useState<string>('ZOTE');
  const [verifyingLogId, setVerifyingLogId] = useState<number | null>(null);
  const [tamperedText, setTamperedText] = useState<string>('');
  const [validationResult, setValidationResult] = useState<{ status: 'VALID' | 'TAMPERED'; originalHash: string; currentHash: string } | null>(null);

  // Soil pH advice helper
  const getSoilPhAdvice = (ph: number) => {
    if (ph < 5.5) {
      return {
        status: 'ASIDI KALI (Acidic)',
        color: 'text-rose-600 bg-rose-50 border-rose-200',
        recommendation: 'Udongo wako una asidi kali sana. Inapendekezwa kuweka Chokaa ya Kilimo (Agricultural Lime/Dolome) tani 1.5 kwa Heka kabla ya kupanda, na utumie mbolea isiyoongeza asidi kama CAN badala ya Urea.'
      };
    } else if (ph >= 5.5 && ph <= 7.0) {
      return {
        status: 'BORA SANA (Optimal)',
        color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
        recommendation: 'PH ya udongo wako iko vizuri sana kwa mazao mengi ya Tanzania! Endelea kutumia NPK na mbolea za asili (Samadi) kuhifadhi rutuba hii.'
      };
    } else {
      return {
        status: 'ALKALINI KALI (Alkaline)',
        color: 'text-amber-600 bg-amber-50 border-amber-200',
        recommendation: 'PH iko juu (alkalini). Inashauriwa kutumia Gypsum ya kilimo na mbolea zenye asidi kama Ammonium Sulphate (SA) ili kushusha pH hadi kiwango cha kati.'
      };
    }
  };

  // Sync states to storage
  useEffect(() => {
    localStorage.setItem('smart_irr_finance', JSON.stringify(financeLogs));
  }, [financeLogs]);

  useEffect(() => {
    localStorage.setItem('smart_irr_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  // IoT logic triggers with simulation API post
  useEffect(() => {
    const activeCrop = crops.find(c => c.id === selectedIotCropId) || crops[0];
    const threshold = activeCrop?.moistureThreshold || selectedSoil.idealMin;

    if (soilMoistureSim < threshold) {
      if (valveStatus === 'OFF') {
        setValveStatus('ON');
        setWaterFlowRate(15.4); // liters per minute
        addIotLog(`⚠️ ALARM: Soil moisture (${soilMoistureSim}%) fell below ${threshold}% threshold. Actuating Solenoid Valve ON.`);
        addAuditLog('VALVE_ACTUATE', 'IOT', `Solenoid Valve automatically switched ON. Moisture: ${soilMoistureSim}%, Soil Type: ${selectedSoil.name_sw}`);
        
        // POST to live endpoint to sync backend State
        fetch('/api/telemetry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cropId: selectedIotCropId, moisture: soilMoistureSim, temperature: tempSim, humidity: humiditySim })
        }).then(res => res.json())
          .then(data => {
            if (data.success) addIotLog(`[API Sync] Live cloud sync succeeded. Valve Command status: ${data.valve}`);
          }).catch(() => {});
      }
    } else {
      if (valveStatus === 'ON') {
        setValveStatus('OFF');
        setWaterFlowRate(0);
        addIotLog(`✅ SAFE: Soil moisture (${soilMoistureSim}%) restored above threshold. Closing Solenoid Valve OFF.`);
        addAuditLog('VALVE_ACTUATE', 'IOT', `Solenoid Valve automatically closed OFF. Moisture: ${soilMoistureSim}%`);

        // POST to live endpoint to sync backend State
        fetch('/api/telemetry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cropId: selectedIotCropId, moisture: soilMoistureSim, temperature: tempSim, humidity: humiditySim })
        }).then(res => res.json())
          .then(data => {
            if (data.success) addIotLog(`[API Sync] Live cloud sync succeeded. Valve Command status: ${data.valve}`);
          }).catch(() => {});
      }
    }
  }, [soilMoistureSim, selectedIotCropId, crops, valveStatus, selectedSoil]);

  // Power and Cumulative Water simulator interval
  useEffect(() => {
    const timer = setInterval(() => {
      // Simulate slight fluctuations in battery and solar charging
      setBatteryVoltage(prev => {
        const delta = valveStatus === 'ON' ? -0.05 : 0.02; // drain battery when valve is on
        const chargingFactor = tempSim > 30 ? 0.03 : 0.01;
        return parseFloat(Math.max(10.8, Math.min(13.8, prev + delta + chargingFactor)).toFixed(2));
      });
      
      setSolarCurrent(prev => {
        const target = tempSim > 32 ? 2.1 : tempSim > 25 ? 1.4 : 0.5;
        return parseFloat((target + (Math.random() - 0.5) * 0.2).toFixed(2));
      });

      if (valveStatus === 'ON') {
        setTotalWaterDischarged(prev => prev + Math.round(waterFlowRate / 60 * 2));
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [valveStatus, tempSim, waterFlowRate]);

  const addIotLog = (msg: string) => {
    setIotLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 30)]);
  };

  const addAuditLog = (action: string, category: 'SECURITY' | 'IOT' | 'SYSTEM' | 'SMS', details: string) => {
    const newLog: AuditLog = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      action,
      category,
      details,
      operator: 'Msimamizi wa Mfumo'
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const handleAddFinance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!finForm.amount || isNaN(Number(finForm.amount))) return;
    const newLog: FinancialLog = {
      id: Date.now(),
      cropId: Number(finForm.cropId),
      type: finForm.type,
      category: finForm.category,
      amount: Number(finForm.amount),
      description: finForm.description,
      date: finForm.date
    };
    setFinanceLogs((prev) => [newLog, ...prev]);
    addAuditLog('FINANCE_RECORD_ADD', 'SYSTEM', `Added finance record: ${finForm.type} - ${finForm.category} of TZS ${Number(finForm.amount).toLocaleString()}`);
    setFinForm({
      cropId: crops[0]?.id || 201,
      type: 'EXPENSE',
      category: 'Mbolea (Fertilizers)',
      amount: '',
      description: '',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const handleDeleteFinance = (id: number) => {
    setFinanceLogs((prev) => prev.filter(log => log.id !== id));
    addAuditLog('FINANCE_RECORD_DELETE', 'SYSTEM', `Deleted financial entry ID: ${id}`);
  };

  // Pest dataset
  const PESTS_DATA = [
    {
      name: 'Kiwavi Jeshi wa Malisho (Fall Armyworm)',
      sciName: 'Spodoptera frugiperda',
      crop: 'Mahindi, Mtama, Ngano',
      symptoms_sw: 'Mashimo makubwa kwenye majani, vumbi la mbao (kinyesi cha kiwavi) katikati ya mche.',
      symptoms_en: 'Ragged holes in leaves, sawdust-like frass in the whorls of maize plants.',
      prevention_sw: 'Kupanda mapema, kuondoa magugu, kukagua shamba kila wiki, na kutumia mbegu bora zinazovumilia wadudu.',
      prevention_en: 'Early planting, weeding, weekly scouting, and using pest-tolerant high-quality seeds.',
      chemical_sw: 'Nyunyizia dawa za Chlorantraniliprole (Belt) au Emamectin Benzoate mapema asubuhi au jioni wadudu wanapokuwa hai.',
      chemical_en: 'Spray Chlorantraniliprole (Belt) or Emamectin Benzoate in early mornings or evenings.'
    },
    {
      name: 'Kanitangaze wa Nyanya (Tomato Leaf Miner)',
      sciName: 'Tuta absoluta',
      crop: 'Nyanya, Bilinganya, Viazi Mviringo',
      symptoms_sw: 'Madoa meupe au "migodi" kwenye majani, matundu kwenye matunda yanayopelekea kuoza.',
      symptoms_en: 'White papery mines on leaves, exit holes and rot on tomatoes fruits.',
      prevention_sw: 'Mzunguko wa mazao (Crop rotation), mitego ya mwanga au pheromone traps, kuangamiza mabaki ya mmea yaliyoambukizwa.',
      prevention_en: 'Crop rotation, pheromone/light traps, proper disposal of infested plant debris.',
      chemical_sw: 'Nyunyizia Abamectin au Spinotoram. Hakikisha unapishanisha dawa ili wasijenge usugu.',
      chemical_en: 'Apply Abamectin or Spinotoram, rotating chemicals to prevent resistance.'
    },
    {
      name: 'Ukungu wa Majani ya Kahawa (Coffee Leaf Rust)',
      sciName: 'Hemileia vastatrix',
      crop: 'Kahawa (Coffee)',
      symptoms_sw: 'Madoa ya unga ya njano au machungwa upande wa chini wa majani ya kahawa.',
      symptoms_en: 'Powdery yellow-orange spots on the lower surface of coffee leaves.',
      prevention_sw: 'Kupogoa vizuri matawi ya kahawa ili kuruhusu hewa na mwanga, na kupanda mbegu chotara zenye ustahimilivu.',
      prevention_en: 'Proper pruning to improve aeration/light penetration, and planting resistant hybrids.',
      chemical_sw: 'Nyunyizia fungicides za kopa (Copper-based fungicides) mwanzoni mwa msimu wa mvua.',
      chemical_en: 'Apply copper-based preventative fungicides at the onset of rainy seasons.'
    },
    {
      name: 'Minyauko ya Bakteria ya Ndizi (Banana Xanthomonas Wilt - BXW)',
      sciName: 'Xanthomonas campestris',
      crop: 'Ndizi (Banana)',
      symptoms_sw: 'Majani kuanza kuwa ya njano na kukauka haraka, ndizi kuiva kabla ya wakati na kuwa nyeusi au kuoza ndani.',
      symptoms_en: 'Premature yellowing/wilting of leaves, uneven fruit ripening and internal brown rot.',
      prevention_sw: 'Kutumia zana za kukatia zilizosafishwa na moto, kukata kengele ya kiume ya ndizi mara baada ya kuzaa.',
      prevention_en: 'Sterilize cutting tools using fire, and de-bud the male flower immediately after fruit set.',
      chemical_sw: 'Hakuna dawa ya kemikali. Mmea ulioambukizwa lazima ung\'olewe na kuchomwa moto.',
      chemical_en: 'No chemical treatment. Uproot and burn infected banana mats immediately.'
    }
  ];

  const filteredPests = PESTS_DATA.filter(pest =>
    pest.name.toLowerCase().includes(pestSearch.toLowerCase()) ||
    pest.crop.toLowerCase().includes(pestSearch.toLowerCase()) ||
    pest.sciName.toLowerCase().includes(pestSearch.toLowerCase())
  );

  // Supplier Marketplace dataset
  const SUPPLIERS = [
    { name: 'SeedCo Tanzania Ltd', region: 'Arusha', contact: '+255754888999', product: 'Mbegu bora za Mahindi, Alizeti na Mboga', type: 'Seeds' },
    { name: 'Kibo Seed Company', region: 'Arusha / Kilimanjaro', contact: '+255272548000', product: 'Mbegu chotara za Mboga, Mahindi na Ngano', type: 'Seeds' },
    { name: 'Minjingu Mines & Fertilizer Ltd', region: 'Manyara / Kanda zote', contact: '+255784111222', product: 'Mbolea za asili zenye virutubisho vya phosphate kwa udongo wa Tanzania', type: 'Fertilizers' },
    { name: 'Yara Tanzania Ltd', region: 'Dar es Salaam / Kanda zote', contact: '+255222120000', product: 'Mbolea maalumu kama YaraMila Otesha, YaraLiva Nitrabor', type: 'Fertilizers' },
    { name: 'Davis & Shirtliff (T) Ltd', region: 'Dar / Mwanza / Arusha', contact: '+255222112500', product: 'Pampu za maji za sola (Solar pumps) na mifumo ya drip', type: 'Equipment' },
    { name: 'Soko Kuu la Pembejeo Tanzania', region: 'Dodoma', contact: '+255655909090', product: 'Mabomba ya drip, solenoid valves na sensor za unyevu wa ardhi', type: 'Equipment' },
  ];

  const triggerCallSimulation = (name: string, phone: string) => {
    alert(`📞 UNAPIGA SIMU: ${name}\nNamba: ${phone}\n\n(Hapa simu yako ingepiga namba hii moja kwa moja kufanya oda!)`);
    addAuditLog('SUPPLIER_CONTACT', 'SYSTEM', `Initiated direct inquiry to supplier ${name} (${phone})`);
  };

  const triggerWhatsAppSimulation = (name: string, phone: string, item: string) => {
    const formattedPhone = phone.replace('+', '').trim();
    const txt = encodeURIComponent(`Habari ${name}, nimeona pembejeo yako ya "${item}" kwenye mfumo wa Smart Irrigation Tanzania. Naomba kupata maelezo ya bei na ununuzi.`);
    const url = `https://wa.me/${formattedPhone}?text=${txt}`;
    addAuditLog('SUPPLIER_WHATSAPP', 'SYSTEM', `Opened WhatsApp chat link for supplier ${name}`);
    window.open(url, '_blank');
  };

  // Generate Arduino Code based on states
  const activeIotCrop = crops.find(c => c.id === selectedIotCropId) || crops[0];
  const iotThreshold = activeIotCrop?.moistureThreshold || selectedSoil.idealMin;

  const getEsp32Code = () => {
    const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://tanzania-smart-irrigation.gov';
    const currentHostname = typeof window !== 'undefined' ? window.location.hostname : 'tanzania-smart-irrigation.gov';

    if (codeMode === 'wifi') {
      return `/*
  ==============================================================
  SMART IRRIGATION TANZANIA - SECURE WIFI NODE CONTROLLER
  MCU: ESP32 (NodeMCU Wroom-32)
  Sensors: Capacitive Soil Moisture, DHT22 (Temp & Humidity)
  Actuator: Solenoid Water Valve via GPIO 12 Relays
  Soil Profile: ${selectedSoil.name_en}
  --------------------------------------------------------------
  Seeding Variables Binds:
  - Analog Calibration DRY: ${selectedSoil.dryAnalog}
  - Analog Calibration WET: ${selectedSoil.wetAnalog}
  - Threshold Level: ${iotThreshold}%
  ==============================================================
*/

#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <DHT.h>

#define DHTPIN 4
#define DHTTYPE DHT22
#define SOIL_ANALOG_PIN 34
#define RELAY_SOLENOID_PIN 12

const char* ssid = "WIFI_YA_SHAMBA_YAKO";
const char* password = "WIFI_PASSWORD_YAKO";

// Endpoint halisi ya telemetry ya sasa ya mfumo wetu wa Tanzania Pro
const char* apiEndpoint = "${currentOrigin}/api/telemetry";

DHT dht(DHTPIN, DHTTYPE);

void setup() {
  Serial.begin(115200);
  pinMode(RELAY_SOLENOID_PIN, OUTPUT);
  digitalWrite(RELAY_SOLENOID_PIN, LOW); // Vali imefungwa kiusalama

  dht.begin();
  WiFi.begin(ssid, password);
  
  Serial.print("Inajaribu kuunganisha WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\\nWiFi Imeunganishwa kikamilifu! IP imepewa.");
}

void loop() {
  // 1. Kusoma unyevu wa udongo na kufanya kalibresheni kwa udongo uliotajwa
  int rawValue = analogRead(SOIL_ANALOG_PIN);
  int moisturePercent = map(rawValue, ${selectedSoil.dryAnalog}, ${selectedSoil.wetAnalog}, 0, 100);
  moisturePercent = constrain(moisturePercent, 0, 100);

  // 2. Kusoma joto na unyevunyevu wa hewa
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();

  if (isnan(temperature) || isnan(humidity)) {
    Serial.println("Hitilafu: Imeshindwa kusoma sensor ya DHT22!");
    temperature = 28.5; // Thamani ya dharura (Fallback)
    humidity = 60.0;
  }

  Serial.printf("Unyevu wa Udongo: %d%% | Joto: %.1fC | Hewa: %.1f%%\\n", moisturePercent, temperature, humidity);

  // 3. Kidhibiti cha dharura cha ndani (Fail-safe Autopilot)
  bool localValveState = false;
  if (moisturePercent < ${iotThreshold}) {
    digitalWrite(RELAY_SOLENOID_PIN, HIGH); // Fungua maji!
    localValveState = true;
    Serial.println("VALVE STATUS: [ON] Udongo una kiu! Vali imefunguliwa.");
  } else {
    digitalWrite(RELAY_SOLENOID_PIN, LOW);  // Funga maji
    localValveState = false;
    Serial.println("VALVE STATUS: [OFF] Unyevu upo salama.");
  }

  // 4. Kutuma telemetry salama kwenye mfumo wetu mkuu kwa HTTPS API (Tanzania Pro)
  if (WiFi.status() == WL_CONNECTED) {
    WiFiClientSecure client;
    client.setInsecure(); // Huruhusu HTTPS handshake bila SSL verification errors kwenye ESP32!
    
    HTTPClient http;
    http.begin(client, apiEndpoint);
    http.addHeader("Content-Type", "application/json");

    String jsonPayload = "{\\"cropId\\": ${selectedIotCropId}, \\"moisture\\": " + String(moisturePercent) + 
                         ", \\"temperature\\": " + String(temperature) + ", \\"humidity\\": " + String(humidity) + "}";

    int httpResponseCode = http.POST(jsonPayload);
    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.println("Server Response: " + response);
      
      // Kusoma amri kutoka kwa server (Cloud Override command)
      if (response.indexOf("\\"valve\\":\\"ON\\"") >= 0) {
        digitalWrite(RELAY_SOLENOID_PIN, HIGH);
        Serial.println("Server Override: WASHA VALI [ON]");
      } else if (response.indexOf("\\"valve\\":\\"OFF\\"") >= 0) {
        digitalWrite(RELAY_SOLENOID_PIN, LOW);
        Serial.println("Server Override: ZIMA VALI [OFF]");
      }
    } else {
      Serial.print("Hitilafu ya Mtandao wakati wa kutuma: ");
      Serial.println(httpResponseCode);
    }
    http.end();
  }

  delay(15000); // Tuma na kagua kila baada ya sekunde 15
}`;
    } else if (codeMode === 'gprs') {
      return `/*
  ==============================================================
  SMART IRRIGATION TANZANIA - REMOTE CELLULAR GPRS NODE
  MCU: ESP32 Dev Module
  GSM Modem: SIM800L (Airtel/Vodacom/Halotel/Tigo Support)
  Sensors: Capacitive Moisture, DHT22 (Temp & Humidity)
  Soil Profile: ${selectedSoil.name_en}
  --------------------------------------------------------------
  This configuration uses standard mobile network APN data
  to sync directly with the server without local WiFi!
  ==============================================================
*/

#define TINY_GSM_MODEM_SIM800
#include <TinyGsmClient.h>
#include <DHT.h>

#define DHTPIN 4
#define DHTTYPE DHT22
#define SOIL_ANALOG_PIN 34
#define RELAY_SOLENOID_PIN 12

// Serial pinout za kuunganisha SIM800L to ESP32 (Hardware Serial 2)
#define RXD2 16
#define TXD2 17

// Mitandao ya Tanzania APN configurations
const char apn[]      = "internet"; // Standard APN ya Airtel, Vodacom, Tigo au Halotel
const char gprsUser[] = "";
const char gprsPass[] = "";

const char server[]   = "${currentHostname}";
const char resource[] = "/api/telemetry";
const int  port       = 80; // Kama unatumia secure weka port 443 na TinyGsmClientSecure

HardwareSerial SerialAT(2);
TinyGsm modem(SerialAT);
TinyGsmClient client(modem);
DHT dht(DHTPIN, DHTTYPE);

void setup() {
  Serial.begin(115200);
  pinMode(RELAY_SOLENOID_PIN, OUTPUT);
  digitalWrite(RELAY_SOLENOID_PIN, LOW);

  SerialAT.begin(9600, SERIAL_8N1, RXD2, TXD2);
  delay(3000);

  Serial.println("Inaandaa modem ya SIM800L...");
  if (!modem.restart()) {
    Serial.println("Modem SIM800L haikupatikana! Kagua wiring ya pini za RXD2/TXD2.");
    while (true);
  }

  String modemInfo = modem.getModemInfo();
  Serial.print("Taarifa za Modem: ");
  Serial.println(modemInfo);

  Serial.println("Inatafuta mnara wa mtandao...");
  if (!modem.waitForNetwork()) {
    Serial.println("Mtandao umefeli! Hakikisha SIM kadi ina salio au imeingizwa sawa.");
    while (true);
  }
  Serial.println("Imeunganishwa kwenye mtandao wa simu.");

  Serial.print("Inafungua GPRS Internet...");
  if (!modem.gprsConnect(apn, gprsUser, gprsPass)) {
    Serial.println("Mawasiliano ya internet (GPRS) yamekataa!");
    while (true);
  }
  Serial.println("Internet ya GPRS ipo tayari!");
  dht.begin();
}

void loop() {
  int rawValue = analogRead(SOIL_ANALOG_PIN);
  int moisturePercent = map(rawValue, ${selectedSoil.dryAnalog}, ${selectedSoil.wetAnalog}, 0, 100);
  moisturePercent = constrain(moisturePercent, 0, 100);

  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();

  // Udhibiti wa kiotomatiki wa ndani (Local fail-safe)
  if (moisturePercent < ${iotThreshold}) {
    digitalWrite(RELAY_SOLENOID_PIN, HIGH);
    Serial.println("CELLULAR_NODE: Vali IMEFUNGULIWA [ON]");
  } else {
    digitalWrite(RELAY_SOLENOID_PIN, LOW);
    Serial.println("CELLULAR_NODE: Vali IMEFUNGWA [OFF]");
  }

  // Tuma data kwenye server kupitia cellular TCP Socket
  if (client.connect(server, port)) {
    String jsonPayload = "{\\"cropId\\": ${selectedIotCropId}, \\"moisture\\": " + String(moisturePercent) + 
                         ", \\"temperature\\": " + String(temperature) + ", \\"humidity\\": " + String(humidity) + "}";

    client.print(String("POST ") + resource + " HTTP/1.1\\r\\n");
    client.print(String("Host: ") + server + "\\r\\n");
    client.print("Connection: close\\r\\n");
    client.print("Content-Type: application/json\\r\\n");
    client.print("Content-Length: " + String(jsonPayload.length()) + "\\r\\n\\r\\n");
    client.print(jsonPayload);
    client.println();

    while (client.connected()) {
      String line = client.readStringUntil('\\n');
      if (line == "\\r") {
        break;
      }
    }
    String response = client.readString();
    Serial.println("Server Response via GPRS: " + response);
    
    // Kusoma amri kutoka kwa server ya kubadili hali ya vali
    if (response.indexOf("\\"valve\\":\\"ON\\"") >= 0) {
      digitalWrite(RELAY_SOLENOID_PIN, HIGH);
      Serial.println("Server Override (GPRS): Vali IMEFUNGULIWA [ON]");
    } else if (response.indexOf("\\"valve\\":\\"OFF\\"") >= 0) {
      digitalWrite(RELAY_SOLENOID_PIN, LOW);
      Serial.println("Server Override (GPRS): Vali IMEFUNGWA [OFF]");
    }
    client.stop();
  }

  delay(60000); // Tuma data kila baada ya dakika 1 ili kuokoa chaji ya betri
}`;
    } else {
      return `/*
  ==============================================================
  SMART IRRIGATION TANZANIA - AUTONOMOUS SMS CONTROLLER
  MCU: ESP32 Dev Module
  GSM Modem: SIM800L (Airtel/Vodacom/Halotel/Tigo Support)
  Sensors: Capacitive Moisture, DHT22 (Temp & Humidity)
  Soil Profile: ${selectedSoil.name_en}
  Language Response: KISWAHILI
  --------------------------------------------------------------
  This node functions fully offline! It accepts incoming SMS commands
  from registered farmers to turn water ON/OFF, and broadcasts alert
  messages if soil sensors detect a critical moisture drop.
  ==============================================================
*/

#include <DHT.h>

#define DHTPIN 4
#define DHTTYPE DHT22
#define SOIL_ANALOG_PIN 34
#define RELAY_SOLENOID_PIN 12

// Serial pinout za kuunganisha SIM800L kwa ESP32 (Hardware Serial 2)
#define RXD2 16
#define TXD2 17

HardwareSerial sim800l(2);
DHT dht(DHTPIN, DHTTYPE);
const String authorizedPhone = "+255794172297"; // Namba ya simu ya mkulima

void setup() {
  Serial.begin(115200);
  sim800l.begin(9600, SERIAL_8N1, RXD2, TXD2);
  pinMode(RELAY_SOLENOID_PIN, OUTPUT);
  digitalWrite(RELAY_SOLENOID_PIN, LOW);

  dht.begin();
  delay(5000); // Subiri GSM modem isajiliwe kwenye mnara wa simu

  sim800l.println("AT+CMGF=1"); // Set SMS mode to text
  delay(100);
  sim800l.println("AT+CNMI=2,2,0,0,0"); // Sanidi ili kupokea ujumbe na kuuweka kwenye Serial
  delay(100);
  Serial.println("SMS Autonomous Engine Online. Inasubiri amri shambani...");
}

void loop() {
  // 1. Kagua kama kuna SMS iliyoingia
  if (sim800l.available()) {
    String incoming = sim800l.readString();
    incoming.toLowerCase();

    Serial.println("SMS Mpya Raw: " + incoming);

    if (incoming.indexOf("washa maji") >= 0) {
      digitalWrite(RELAY_SOLENOID_PIN, HIGH);
      sendSmsResponse("HABARI YA SHAMBA: Solenoid valve imefunguliwa kikamilifu sasa! Umwagiliaji unaendelea.");
      Serial.println("[SMS Actuation]: Valve turned ON.");
    } 
    else if (incoming.indexOf("zima maji") >= 0) {
      digitalWrite(RELAY_SOLENOID_PIN, LOW);
      sendSmsResponse("HABARI YA SHAMBA: Solenoid valve imefungwa kiusalama. Umwagiliaji umesimama.");
      Serial.println("[SMS Actuation]: Valve turned OFF.");
    } 
    else if (incoming.indexOf("hali") >= 0) {
      int rawValue = analogRead(SOIL_ANALOG_PIN);
      int moisture = map(rawValue, ${selectedSoil.dryAnalog}, ${selectedSoil.wetAnalog}, 0, 100);
      moisture = constrain(moisture, 0, 100);
      float temp = dht.readTemperature();

      String statusSms = "RIPOTI SHAMBANI:\\n"
                         "- Unyevu wa Udongo: " + String(moisture) + "%\\n"
                         "- Hali ya Hewa: " + String(temp) + "C\\n"
                         "- Solenoid Valve: " + String(digitalRead(RELAY_SOLENOID_PIN) == HIGH ? "IMEWASHWA" : "IMEZIMWA") + "\\n"
                         "Maji yako salama na mfumo upo imara. - Smart Irrigation";
      sendSmsResponse(statusSms);
    }
  }

  // 2. Kagua unyevu kwa vipindi vya usalama (Autonomous alert system)
  static unsigned long lastCheck = 0;
  if (millis() - lastCheck > 600000) { // Angalia kila baada ya dakika 10
    lastCheck = millis();
    int rawValue = analogRead(SOIL_ANALOG_PIN);
    int moisture = map(rawValue, ${selectedSoil.dryAnalog}, ${selectedSoil.wetAnalog}, 0, 100);
    moisture = constrain(moisture, 0, 100);

    if (moisture < ${iotThreshold}) {
      // Tuma tahadhari kwa mkulima
      sendSmsResponse("TAHADHI: Unyevu wa udongo kwenye shamba lako umeshuka hadi " + String(moisture) + "% (Kizingiti chini ya " + String(${iotThreshold}) + "%). Tafadhali tuma SMS yenye maneno 'WASHA MAJI' kuanza kumwagilia.");
    }
  }
}

void sendSmsResponse(String message) {
  sim800l.print("AT+CMGS=\\\"");
  sim800l.print(authorizedPhone);
  sim800l.println("\\\"");
  delay(100);
  sim800l.print(message);
  delay(100);
  sim800l.write(26); // Send CTRL+Z command to dispatch SMS
  delay(1000);
  Serial.println("SMS response sent: " + message);
}`;
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
      {/* Upper info panel */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-3xl p-6 shadow-md border border-emerald-500/20">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-500 text-slate-950 text-xs px-3 py-1 rounded-full font-black tracking-widest uppercase">PRO VERSION</span>
              <span className="text-xs text-emerald-300 font-medium font-mono">📡 IoT Enabled // Cellular GPRS & SMS Backups // SHA-256</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2">
              <Cpu className="text-emerald-400" />
              <span>Zana za Juu na Mifumo ya IoT Shambani</span>
            </h2>
            <p className="text-xs text-slate-300 leading-normal max-w-2xl">
              Sanidi na uunganishe sensorer halisi za shambani, pakua msimbo wa Arduino kwa ESP32, calibresha kwa aina ya udongo nchini Tanzania, na dhibiti shajara ya fedha za mavuno katika sehemu moja salama.
            </p>
          </div>
          <div className="bg-slate-800/80 border border-slate-700/50 p-4 rounded-2xl flex items-center gap-4 shrink-0">
            <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/25">
              <Zap className="text-emerald-400 animate-pulse" size={24} />
            </div>
            <div className="font-mono text-[10px] text-slate-300">
              <p>Gateway Router: <span className="text-emerald-400 font-bold">CONNECTED</span></p>
              <p>Hardware Nodes: <span className="text-emerald-400 font-bold">1 ACTIVE ({activeIotNode})</span></p>
              <p>Local DB Latency: <span className="text-emerald-400 font-bold">4ms (SHA-255)</span></p>
            </div>
          </div>
        </div>

        {/* Sub Navigation Bar */}
        <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-slate-800">
          <button
            onClick={() => setActiveSubTab('iot')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === 'iot'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-750'
            }`}
          >
            <Cpu size={14} />
            <span>🛰️ Kihisi cha IoT & Wiring (Hardware Console)</span>
          </button>
          <button
            onClick={() => setActiveSubTab('finance')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === 'finance'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-750'
            }`}
          >
            <DollarSign size={14} />
            <span>💰 Shajara ya Fedha & Mavuno (Accounting Ledger)</span>
          </button>
          <button
            onClick={() => setActiveSubTab('calendar')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === 'calendar'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-750'
            }`}
          >
            <CalendarIcon size={14} />
            <span>🌱 Kalenda ya Kilimo (NPK / Urea Extension)</span>
          </button>
          <button
            onClick={() => setActiveSubTab('pests')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === 'pests'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-750'
            }`}
          >
            <Bug size={14} />
            <span>🐛 Wadudu na Magonjwa (TPRI Prescriptions)</span>
          </button>
          <button
            onClick={() => setActiveSubTab('market')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === 'market'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-750'
            }`}
          >
            <ShoppingBag size={14} />
            <span>🛒 Soko la Pembejeo (Certified Suppliers)</span>
          </button>
          <button
            onClick={() => setActiveSubTab('security')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === 'security'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-750'
            }`}
          >
            <Lock size={14} />
            <span>🔐 Matukio na Usalama (SHA-256 Audit Logs)</span>
          </button>
        </div>
      </div>

      {/* IoT Sub-tab content */}
      {activeSubTab === 'iot' && (
        <div className="space-y-6">
          {/* Node Selector & Soil Calibrator */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 bg-white border border-slate-100 p-6 rounded-3xl shadow-xs space-y-4">
              <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="font-extrabold text-slate-800 text-sm">📡 Kuchagua Node & Zao</h3>
                  <p className="text-[10px] text-slate-400">Map kila bodi ya kimwili na shamba husika</p>
                </div>
                <span className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-mono font-bold">1 Node Active</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {['NODE-TZ-01', 'NODE-TZ-02'].map(node => (
                  <button
                    key={node}
                    onClick={() => {
                      setActiveIotNode(node);
                      addIotLog(`Changed active interface focus to physical hardware telemetry terminal: ${node}`);
                    }}
                    className={`py-2 text-center rounded-xl text-xs font-mono font-bold transition border ${
                      activeIotNode === node
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800 shadow-2xs'
                        : 'bg-white border-slate-150 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {node === 'NODE-TZ-01' ? '📍 Block A (Drip)' : '📍 Block B (Sprinkler)'}
                  </button>
                ))}
              </div>

              <div className="space-y-1 pt-1">
                <label className="text-[11px] font-black text-slate-500 block uppercase tracking-wider">Zao linalosimamiwa na node hii:</label>
                <select
                  value={selectedIotCropId}
                  onChange={(e) => setSelectedIotCropId(Number(e.target.value))}
                  className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500/10 font-bold"
                >
                  {crops.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.variety} ({c.cropName.toUpperCase()}) - {c.village || 'Shambani'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="border-t border-slate-100 pt-3 space-y-3">
                <div className="flex items-center gap-1">
                  <Droplet className="text-emerald-600" size={15} />
                  <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider">Kalibresheni ya Udongo (Calibration Profiles)</span>
                </div>
                <p className="text-[10px] text-slate-400 leading-normal">
                  Chagua aina ya udongo wa shamba hili ili kuongeza ufanisi wa sensor na kupata msimbo (code) sahihi.
                </p>

                <div className="space-y-2.5">
                  {SOIL_TYPES.map(soil => (
                    <button
                      key={soil.id}
                      onClick={() => {
                        setSelectedSoil(soil);
                        setSoilMoistureSim(soil.idealMin - 2); // Set simulated below threshold initially to show valve trigger
                        addIotLog(`Calibrated sensor algorithm for: ${soil.name_sw}. Wet limit: ${soil.wetAnalog}, Dry limit: ${soil.dryAnalog}`);
                        addAuditLog('SOIL_CALIBRATION', 'IOT', `Recalibrated sensor parameters to fit soil profile ${soil.name_sw}`);
                      }}
                      className={`w-full p-3 rounded-2xl border text-left transition flex justify-between items-center ${
                        selectedSoil.id === soil.id
                          ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950 shadow-2xs'
                          : 'bg-slate-50/50 border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <p className="text-xs font-extrabold">{soil.name_sw}</p>
                        <p className="text-[9px] text-slate-400 leading-tight max-w-[210px]">{soil.desc_sw}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[10px] font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-slate-200">
                          {soil.idealMin}% - {soil.idealMax}%
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Simulators & Gauges */}
            <div className="lg:col-span-8 bg-white border border-slate-100 p-6 rounded-3xl shadow-xs space-y-5">
              <div className="border-b border-slate-100 pb-3 flex justify-between items-center flex-wrap gap-2">
                <div>
                  <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                    <Activity size={16} className="text-emerald-600" />
                    <span>Dashibodi ya Live Telemetry, Hydraulic na Sola</span>
                  </h3>
                  <p className="text-[10px] text-slate-400">Vipimo halisi kutoka shambani na udhibiti wa sensor</p>
                </div>

                <div className="flex gap-2">
                  <div className="bg-emerald-50 border border-emerald-100 rounded-lg px-2.5 py-1 text-emerald-800 text-[10px] font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                    <span>Modem Sim800L Connected</span>
                  </div>
                </div>
              </div>

              {/* Simulation Sliders Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-extrabold text-slate-500">🌾 Unyevu wa Udongo</span>
                    <span className={`text-xs font-mono font-extrabold ${soilMoistureSim < iotThreshold ? 'text-red-600 font-black animate-pulse' : 'text-emerald-700'}`}>
                      {soilMoistureSim}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="90"
                    value={soilMoistureSim}
                    onChange={(e) => setSoilMoistureSim(Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                  />
                  <div className="flex justify-between text-[8px] font-mono text-slate-400">
                    <span>Ukame (Inahitaji Maji)</span>
                    <span>Udongo Una Unyevu</span>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-extrabold text-slate-500">🌡️ Joto (Temperature)</span>
                    <span className="text-xs font-mono font-extrabold text-amber-600">{tempSim}°C</span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="45"
                    value={tempSim}
                    onChange={(e) => setTempSim(Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                  <div className="flex justify-between text-[8px] font-mono text-slate-400">
                    <span>Muda wa Asubuhi/Usiku</span>
                    <span>Joto la Mchana (Kariakoo/Kilosa)</span>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-extrabold text-slate-500">☁️ Unyevunyevu Hewani</span>
                    <span className="text-xs font-mono font-extrabold text-blue-600">{humiditySim}%</span>
                  </div>
                  <input
                    type="range"
                    min="30"
                    max="95"
                    value={humiditySim}
                    onChange={(e) => setHumiditySim(Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                  <div className="flex justify-between text-[8px] font-mono text-slate-400">
                    <span>Mazingira Kavu</span>
                    <span>Kabla ya Mvua</span>
                  </div>
                </div>
              </div>

              {/* Dynamic Live Gauges Bar */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-slate-900 text-white p-3.5 rounded-2xl border border-slate-800 space-y-1 text-center">
                  <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <Battery size={12} className="text-emerald-400" />
                    <span>Betri ya Sola</span>
                  </div>
                  <p className="text-lg font-black font-mono text-emerald-400">{batteryVoltage} V</p>
                  <p className="text-[9px] text-slate-500">{batteryVoltage > 12.0 ? '✓ Hali ya Afya: Nzuri sana' : '⚠️ Chaji inakaribia kuisha'}</p>
                </div>

                <div className="bg-slate-900 text-white p-3.5 rounded-2xl border border-slate-800 space-y-1 text-center">
                  <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <Zap size={12} className="text-amber-400" />
                    <span>Solar Charging</span>
                  </div>
                  <p className="text-lg font-black font-mono text-amber-400">+{solarCurrent} A</p>
                  <p className="text-[9px] text-slate-500">Uzalishaji: {Math.round(solarCurrent * 12.6)} Watts</p>
                </div>

                <div className="bg-slate-900 text-white p-3.5 rounded-2xl border border-slate-800 space-y-1 text-center">
                  <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <Activity size={12} className="text-blue-400" />
                    <span>Mtiririko (Flow)</span>
                  </div>
                  <p className="text-lg font-black font-mono text-blue-400">{waterFlowRate} L/min</p>
                  <p className="text-[9px] text-slate-500">{valveStatus === 'ON' ? 'Inamwagilia kwa sasa' : 'Vali ya Maji imefungwa'}</p>
                </div>

                <div className="bg-slate-900 text-white p-3.5 rounded-2xl border border-slate-800 space-y-1 text-center">
                  <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <Droplet size={12} className="text-cyan-400" />
                    <span>Maji yaliyomwagwa</span>
                  </div>
                  <p className="text-lg font-black font-mono text-cyan-400">{totalWaterDischarged.toLocaleString()} L</p>
                  <p className="text-[9px] text-slate-500">Tangu kuanza kwa msimu</p>
                </div>
              </div>

              {/* Interactive Actuator Control & Serial console */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-4 bg-emerald-950/20 border border-emerald-500/10 rounded-2xl p-4 flex flex-col justify-between space-y-3">
                  <div className="space-y-1">
                    <span className="text-[9px] font-black text-emerald-700 tracking-widest uppercase block">Manual Actuator Relay Override</span>
                    <h4 className="text-xs font-extrabold text-slate-800">Udhibiti wa Swichi ya Vali</h4>
                    <p className="text-[10px] text-slate-400 leading-normal">
                      Unaweza kufungua au kufunga vali ya umwagiliaji kwa mkono kupitia mfumo hapa.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        const isCurrentlyOn = valveStatus === 'ON';
                        setValveStatus(isCurrentlyOn ? 'OFF' : 'ON');
                        setSoilMoistureSim(isCurrentlyOn ? 75 : selectedSoil.idealMin - 3);
                        addIotLog(`MANUAL OVERRIDE: Switched relay actuator ${isCurrentlyOn ? 'OFF' : 'ON'} via web-console.`);
                        addAuditLog('MANUAL_OVERRIDE', 'IOT', `Force-triggered Solenoid Valve relay ${isCurrentlyOn ? 'OFF' : 'ON'}`);
                      }}
                      className={`w-full py-2.5 rounded-xl font-bold text-xs transition cursor-pointer shadow-xs ${
                        valveStatus === 'ON'
                          ? 'bg-rose-600 text-white hover:bg-rose-700'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      {valveStatus === 'ON' ? '🛑 Funga Vali ya Maji' : '💧 Fungua Vali (Mwagilia)'}
                    </button>
                    
                    <div className="flex items-center gap-2 justify-center text-[10px] font-bold text-slate-500">
                      <span className={`w-2 h-2 rounded-full ${valveStatus === 'ON' ? 'bg-blue-500 animate-ping' : 'bg-slate-400'}`} />
                      <span>Hali ya Solenoid: <strong className="text-slate-800">{valveStatus === 'ON' ? 'OPENED' : 'CLOSED'}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-8 space-y-1.5">
                  <div className="flex justify-between items-center text-[11px] font-bold text-slate-500">
                    <span>📟 Koni ya Telemetry (Telemetry Serial Console)</span>
                    <button
                      onClick={() => setIotLogs([`[INFO] Console buffer cleared. Ready for telemetry.`])}
                      className="text-[9px] text-slate-400 hover:text-slate-600 font-mono underline"
                    >
                      Clear Logs
                    </button>
                  </div>
                  <div className="bg-slate-950 text-emerald-400 rounded-2xl p-4 font-mono text-[10px] space-y-1.5 overflow-y-auto h-[130px] border border-slate-900 shadow-inner">
                    {iotLogs.map((log, idx) => (
                      <div key={idx} className="leading-relaxed border-b border-slate-900 pb-1.5 last:border-0">
                        <span className="text-slate-600 select-none">&gt;</span> {log}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Electronic Circuit Wiring Diagram (Mchoro wa Kielektroniki) */}
          <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-xs space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                <Compass className="text-emerald-600" />
                <span>Mchoro wa Muunganisho wa Kielektroniki Shambani (Interactive Wiring Map)</span>
              </h3>
              <p className="text-[10px] text-slate-400 leading-normal">
                wiring salama ya mfumo wako wa bodi ya ESP32 ikiwa na battery, solar charge controller na solenoid valve. Pitisha panya (hover) juu ya sehemu kuona ufunguo wake.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Wiring diagram SVG block */}
              <div className="lg:col-span-8 bg-slate-950 border border-slate-900 p-4 rounded-3xl flex justify-center items-center overflow-x-auto">
                <svg width="600" height="320" viewBox="0 0 600 320" className="shrink-0 font-mono text-[10px] select-none text-white">
                  {/* Background Grid Lines */}
                  <g stroke="#1e293b" strokeWidth="1" strokeDasharray="3,3">
                    <line x1="50" y1="0" x2="50" y2="320" />
                    <line x1="150" y1="0" x2="150" y2="320" />
                    <line x1="250" y1="0" x2="250" y2="320" />
                    <line x1="350" y1="0" x2="350" y2="320" />
                    <line x1="450" y1="0" x2="450" y2="320" />
                    <line x1="550" y1="0" x2="550" y2="320" />
                    <line x1="0" y1="50" x2="600" y2="50" />
                    <line x1="0" y1="150" x2="600" y2="150" />
                    <line x1="0" y1="250" x2="600" y2="250" />
                  </g>

                  {/* 1. ESP32 Microcontroller Card */}
                  <g transform="translate(180, 80)">
                    <rect x="0" y="0" width="120" height="150" rx="10" fill="#1e293b" stroke="#10b981" strokeWidth="3" />
                    <text x="10" y="25" fill="#10b981" fontWeight="bold">ESP32 DEVKIT</text>
                    <text x="10" y="40" fill="#64748b" fontSize="8">Dual-Core Wifi</text>
                    {/* Pins */}
                    <rect x="-8" y="55" width="8" height="10" rx="2" fill="#ef4444" />
                    <text x="5" y="63" fill="#ffffff" fontSize="8">VIN (5V)</text>
                    <rect x="-8" y="75" width="8" height="10" rx="2" fill="#3b82f6" />
                    <text x="5" y="83" fill="#ffffff" fontSize="8">GND</text>
                    <rect x="-8" y="95" width="8" height="10" rx="2" fill="#f59e0b" />
                    <text x="5" y="103" fill="#ffffff" fontSize="8">GPIO 12 (Solenoid)</text>
                    <rect x="120" y="115" width="8" height="10" rx="2" fill="#8b5cf6" />
                    <text x="75" y="123" fill="#ffffff" fontSize="8">GPIO 4</text>
                    <rect x="120" y="135" width="8" height="10" rx="2" fill="#06b6d4" />
                    <text x="80" y="143" fill="#ffffff" fontSize="8">GPIO 34</text>
                  </g>

                  {/* 2. DHT22 Temperature & Humidity Sensor */}
                  <g transform="translate(420, 30)">
                    <rect x="0" y="0" width="80" height="60" rx="8" fill="#0f172a" stroke="#8b5cf6" strokeWidth="2" />
                    <text x="10" y="20" fill="#a78bfa" fontWeight="bold">DHT22</text>
                    <text x="10" y="32" fill="#64748b" fontSize="8">Temp/Humid</text>
                    <circle cx="5" cy="45" r="4" fill="#8b5cf6" />
                    <text x="15" y="48" fill="#ffffff" fontSize="7">GPIO 4 (Sg)</text>
                  </g>

                  {/* 3. Capacitive Soil Moisture Sensor */}
                  <g transform="translate(420, 120)">
                    <rect x="0" y="0" width="80" height="60" rx="8" fill="#0f172a" stroke="#06b6d4" strokeWidth="2" />
                    <text x="10" y="20" fill="#22d3ee" fontWeight="bold">SOIL SENSOR</text>
                    <text x="10" y="32" fill="#64748b" fontSize="8">Analog Cap v1.2</text>
                    <circle cx="5" cy="45" r="4" fill="#06b6d4" />
                    <text x="15" y="48" fill="#ffffff" fontSize="7">GPIO 34 (An)</text>
                  </g>

                  {/* 4. 12V Relay Switch Module */}
                  <g transform="translate(180, 250)">
                    <rect x="0" y="0" width="120" height="50" rx="8" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
                    <text x="10" y="20" fill="#fbbf24" fontWeight="bold">RELAY ACTUATOR</text>
                    <text x="10" y="32" fill="#64748b" fontSize="8">Optocoupled 5V/12V</text>
                    <circle cx="5" cy="42" r="3" fill="#f59e0b" />
                    <text x="12" y="45" fill="#ffffff" fontSize="7">IN: GPIO 12</text>
                  </g>

                  {/* 5. Solenoid Valve Node */}
                  <g transform="translate(40, 245)">
                    <rect x="0" y="0" width="80" height="60" rx="8" fill="#0f172a" stroke="#3b82f6" strokeWidth="2" />
                    <text x="10" y="20" fill="#60a5fa" fontWeight="bold">SOLENOID</text>
                    <text x="10" y="32" fill="#3b82f6" fontWeight="bold">VALVE (12V)</text>
                    <text x="10" y="45" fill="#64748b" fontSize="8">1/2" Water Pipe</text>
                  </g>

                  {/* 6. Power block (Solar + Battery) */}
                  <g transform="translate(20, 30)">
                    <rect x="0" y="0" width="100" height="90" rx="8" fill="#0f172a" stroke="#ef4444" strokeWidth="2" />
                    <text x="10" y="20" fill="#f87171" fontWeight="bold">POWER UNIT</text>
                    <text x="10" y="35" fill="#64748b" fontSize="8">12V Sol. Battery</text>
                    <text x="10" y="47" fill="#64748b" fontSize="8">Solar Charger Controller</text>
                    <rect x="10" y="58" width="80" height="20" rx="4" fill="#334155" />
                    <text x="15" y="71" fill="#4ade80" fontSize="8" fontWeight="bold">⚡ 12.6V Sola</text>
                  </g>

                  {/* Wiring Lines */}
                  {/* Power lines */}
                  <path d="M 120,70 L 172,135" fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="3,3" /> {/* VIN Red line */}
                  <path d="M 120,100 L 172,155" fill="none" stroke="#3b82f6" strokeWidth="2" strokeDasharray="3,3" /> {/* GND Blue line */}

                  {/* Sensor lines */}
                  <path d="M 300,195 L 420,60" fill="none" stroke="#8b5cf6" strokeWidth="2" /> {/* GPIO 4 -> DHT22 */}
                  <path d="M 300,215 L 420,150" fill="none" stroke="#06b6d4" strokeWidth="2" /> {/* GPIO 34 -> Soil */}

                  {/* Relay control line */}
                  <path d="M 180,175 L 180,250" fill="none" stroke="#f59e0b" strokeWidth="2.5" /> {/* GPIO 12 -> Relay */}

                  {/* Solenoid Line through Relay */}
                  <path d="M 120,90 L 140,90 L 140,275 L 180,275" fill="none" stroke="#ef4444" strokeWidth="2" /> {/* Power Red to Relay */}
                  <path d="M 300,275 L 340,275 M 120,275 L 40,275" fill="none" stroke="#3b82f6" strokeWidth="2" /> {/* Solenoid load */}
                </svg>
              </div>

              {/* Pin mapping checklist Swahili */}
              <div className="lg:col-span-4 space-y-4">
                <h4 className="font-extrabold text-xs text-slate-700 uppercase tracking-wider">Ufunguo na Mwongozo wa Wire:</h4>
                <div className="space-y-2.5 text-xs">
                  <div className="flex gap-2 items-start bg-slate-50 p-2 rounded-xl">
                    <span className="w-4 h-4 rounded-full bg-red-100 text-red-700 text-[10px] font-bold flex items-center justify-center shrink-0">1</span>
                    <div>
                      <p className="font-bold text-slate-800">VIN & Power (Nyekundu)</p>
                      <p className="text-[10px] text-slate-500">Unganisha kutoka kwenye Battery 12V kupitia kibadilisha umeme (Buck Converter) kwenda kwenye pini ya VIN ya ESP32.</p>
                    </div>
                  </div>

                  <div className="flex gap-2 items-start bg-slate-50 p-2 rounded-xl">
                    <span className="w-4 h-4 rounded-full bg-yellow-100 text-yellow-700 text-[10px] font-bold flex items-center justify-center shrink-0">2</span>
                    <div>
                      <p className="font-bold text-slate-800">GPIO 12 (Relay control)</p>
                      <p className="text-[10px] text-slate-500">Inatoa ishara ya kuwasha swichi ya relay inayowasha 12V Solenoid valve kwa ufunguaji wa maji.</p>
                    </div>
                  </div>

                  <div className="flex gap-2 items-start bg-slate-50 p-2 rounded-xl">
                    <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold flex items-center justify-center shrink-0">3</span>
                    <div>
                      <p className="font-bold text-slate-800">GPIO 34 (Analog Soil Sensor)</p>
                      <p className="text-[10px] text-slate-500">Soma voltage inayotokana na unyevu wa udongo. Map thamani kwa kiwango cha calibration uliyochagua.</p>
                    </div>
                  </div>

                  <div className="flex gap-2 items-start bg-slate-50 p-2 rounded-xl">
                    <span className="w-4 h-4 rounded-full bg-purple-100 text-purple-700 text-[10px] font-bold flex items-center justify-center shrink-0">4</span>
                    <div>
                      <p className="font-bold text-slate-800">GPIO 4 (DHT22 sensor)</p>
                      <p className="text-[10px] text-slate-500">Wiring ya DHT22 kwa ajili ya kupokea vipimo vya joto na unyevunyevu wa anga.</p>
                    </div>
                  </div>
                </div>

                <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-3 text-[10px] leading-relaxed flex gap-2">
                  <Info className="shrink-0 text-amber-600" size={16} />
                  <div>
                    <span className="font-bold uppercase block">Kumbuka Salama:</span>
                    Hakikisha unatumia diode ya usalama (flyback diode 1N4007) kwenye vali ili kuzuia voltage ya nyuma isiharibu relay na bodi ya ESP32 wakati vali inapozimika.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Arduino / ESP32 Code Generator block */}
          <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-xs space-y-4">
            <div className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                  <Terminal className="text-emerald-600" />
                  <span>Kupakua Msimbo kwa Bodi yako (C++ Arduino Sketch Generator)</span>
                </h3>
                <p className="text-[10px] text-slate-400 leading-normal">
                  Chagua jinsi ya kuunganisha msimbo wako halisi shambani. Unaweza kutumia WiFi, Cellular GPRS, au SMS kabisa.
                </p>
              </div>

              <div className="bg-slate-100 p-1 rounded-xl flex gap-1 self-start">
                <button
                  onClick={() => setCodeMode('wifi')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition cursor-pointer ${
                    codeMode === 'wifi' ? 'bg-white text-emerald-800 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  ESP32 + WiFi (API)
                </button>
                <button
                  onClick={() => setCodeMode('gprs')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition cursor-pointer ${
                    codeMode === 'gprs' ? 'bg-white text-emerald-800 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  SIM800L GPRS (Cellular internet)
                </button>
                <button
                  onClick={() => setCodeMode('sms')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition cursor-pointer ${
                    codeMode === 'sms' ? 'bg-white text-emerald-800 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  SIM800L SMS Autonomous (Offline)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 relative">
                <pre className="bg-slate-950 text-slate-200 rounded-2xl p-5 font-mono text-[9px] leading-relaxed overflow-x-auto max-h-[480px] border border-slate-900 shadow-inner">
                  <code>{getEsp32Code()}</code>
                </pre>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(getEsp32Code());
                    alert('Msimbo umekopishwa kwenye clipboard! Fungua Arduino IDE, weka kwenye sketch, na uipakie.');
                    addAuditLog('ESP32_CODE_COPY', 'SECURITY', `ESP32 firmware code (${codeMode}) successfully exported.`);
                  }}
                  className="absolute top-4 right-4 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 transition shadow-md cursor-pointer"
                >
                  <FileCheck size={13} />
                  <span>Kopi Sketch (C++)</span>
                </button>
                <div className="absolute bottom-4 right-4 bg-slate-900/95 text-[8px] text-slate-400 px-2 py-0.5 rounded font-mono border border-slate-800 uppercase">
                  {codeMode === 'wifi' ? 'esp32_wifi_drip.ino' : codeMode === 'gprs' ? 'esp32_gprs_sim800.ino' : 'esp32_sms_offline.ino'}
                </div>
              </div>

              <div className="lg:col-span-4 space-y-4 text-xs text-slate-600">
                <h4 className="font-extrabold text-xs text-slate-700 uppercase tracking-wider">Maelekezo ya Kuweka Msimbo:</h4>
                <div className="space-y-3">
                  <div className="space-y-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <p className="font-bold text-slate-800">1. Kufungua Kwenye Arduino IDE</p>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      Copy msimbo huu na uubandike kwenye window mpya ya programu yako ya Arduino IDE kwenye kompyuta.
                    </p>
                  </div>
                  <div className="space-y-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <p className="font-bold text-slate-800 font-mono">2. Kusanidi SSID / APN</p>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      Badilisha neno <code className="font-mono bg-slate-200 px-1 rounded">"WIFI_YA_SHAMBA_YAKO"</code> na uweke jina la WiFi ya shamba lako, au kadi ya SIM sahihi.
                    </p>
                  </div>
                  <div className="space-y-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <p className="font-bold text-slate-800">3. Pakia Kwenye Bodi</p>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      Unganisha ESP32 kwa kebo ya USB, chagua Port, kisha bofya kitufe cha <strong>"Upload"</strong>. Fungua Serial Monitor (115200) kuona logs.
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-2xl flex gap-2">
                  <ShieldCheck className="text-emerald-700 shrink-0" size={18} />
                  <div className="text-[10px] leading-relaxed text-emerald-950">
                    <span className="font-bold block uppercase">Live Server Sync ready:</span>
                    Msimbo huu unafanya HTTPS handshake salama na server yetu ya Tanzania Pro. Hakuna data inayopotea kwa sababu ina backup ya local autopilot.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Finance Ledger Sub-tab content */}
      {activeSubTab === 'finance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Ledger logger form */}
          <div className="lg:col-span-4 bg-white border border-slate-100 p-6 rounded-3xl h-fit space-y-4 shadow-xs">
            <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-slate-800 flex items-center gap-2 text-sm">
                  <DollarSign className="text-emerald-600" size={16} />
                  <span>Ingiza Muamala wa Shamba</span>
                </h3>
                <p className="text-[10px] text-slate-400">
                  Fuatilia mapato na matumizi yote kwa uendeshaji bora
                </p>
              </div>
              <Sparkles className="text-amber-500 animate-pulse" size={16} />
            </div>

            <form onSubmit={handleAddFinance} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Chagua Zao:</label>
                <select
                  value={finForm.cropId}
                  onChange={(e) => setFinForm({ ...finForm, cropId: Number(e.target.value) })}
                  className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 font-bold focus:outline-hidden focus:ring-2 focus:ring-emerald-500/10"
                >
                  {crops.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.variety} ({c.cropName.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Aina ya Muamala:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFinForm({ ...finForm, type: 'EXPENSE', category: 'Mbolea (Fertilizers)' })}
                    className={`py-2 px-3 rounded-xl font-bold transition border cursor-pointer text-center ${
                      finForm.type === 'EXPENSE'
                        ? 'bg-rose-50 border-rose-300 text-rose-800 shadow-3xs'
                        : 'bg-white border-slate-250 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    🔴 Matumizi
                  </button>
                  <button
                    type="button"
                    onClick={() => setFinForm({ ...finForm, type: 'INCOME', category: 'Mauzo ya Mavuno (Sales)' })}
                    className={`py-2 px-3 rounded-xl font-bold transition border cursor-pointer text-center ${
                      finForm.type === 'INCOME'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800 shadow-3xs'
                        : 'bg-white border-slate-250 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    🟢 Mapato
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Kipengele:</label>
                <select
                  value={finForm.category}
                  onChange={(e) => setFinForm({ ...finForm, category: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 font-semibold focus:outline-hidden"
                >
                  {finForm.type === 'EXPENSE' ? (
                    <>
                      <option value="Mbolea (Fertilizers)">Mbolea (Fertilizers)</option>
                      <option value="Mbegu (Seeds)">Mbegu (Seeds)</option>
                      <option value="Dawa za Kudhibiti Wadudu">Dawa za Wadudu (Pesticides)</option>
                      <option value="Gharama ya Maji & Umeme">Maji & Umeme (Water/Power)</option>
                      <option value="Kibarua & Maandalizi">Vibarua & Maandalizi</option>
                      <option value="Zana & Vifaa vya Umwagiliaji">Zana & Vipuri vya Umwagiliaji</option>
                    </>
                  ) : (
                    <>
                      <option value="Mauzo ya Mavuno (Sales)">Mauzo ya Mavuno (Sales)</option>
                      <option value="Ruzuku za Serikali">Ruzuku za Serikali (Subsidies)</option>
                      <option value="Kukodisha Mitambo/Shamba">Kukodisha Mitambo (Renting)</option>
                    </>
                  )}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block font-mono">Kiasi cha Fedha (TZS):</label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-slate-400 font-extrabold font-mono text-[11px]">TZS</span>
                  <input
                    type="number"
                    required
                    min="500"
                    value={finForm.amount}
                    onChange={(e) => setFinForm({ ...finForm, amount: e.target.value })}
                    placeholder="Mfano: 50000"
                    className="w-full border border-slate-200 rounded-xl p-3 pl-11 text-slate-800 text-xs font-mono font-bold focus:outline-hidden focus:ring-2 focus:ring-emerald-500/10"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Maelezo fupi:</label>
                <input
                  type="text"
                  required
                  value={finForm.description}
                  onChange={(e) => setFinForm({ ...finForm, description: e.target.value })}
                  placeholder="Mfano: Kununua mfuko mmoja wa NPK"
                  className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500/10"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Tarehe ya Tukio:</label>
                <input
                  type="date"
                  required
                  value={finForm.date}
                  onChange={(e) => setFinForm({ ...finForm, date: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 text-xs focus:outline-hidden"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
              >
                <Plus size={14} />
                <span>Hifadhi Kwenye Shajara</span>
              </button>
            </form>
          </div>

          {/* Ledger results and tables */}
          <div className="lg:col-span-8 bg-white border border-slate-100 p-6 rounded-3xl space-y-6 shadow-xs">
            {/* Summary widgets */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl text-center space-y-1 relative overflow-hidden">
                <div className="absolute right-2 top-2 text-emerald-100 opacity-65"><TrendingUp size={24} /></div>
                <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest block">Mapato ya Mavuno</span>
                <p className="text-xl font-black font-mono text-emerald-600">
                  TZS {financeLogs.filter(l => l.type === 'INCOME').reduce((s, c) => s + c.amount, 0).toLocaleString()}
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl text-center space-y-1 relative overflow-hidden">
                <div className="absolute right-2 top-2 text-rose-100 opacity-65"><AlertTriangle size={24} /></div>
                <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest block">Matumizi Halisi</span>
                <p className="text-xl font-black font-mono text-rose-600">
                  TZS {financeLogs.filter(l => l.type === 'EXPENSE').reduce((s, c) => s + c.amount, 0).toLocaleString()}
                </p>
              </div>

              {(() => {
                const inc = financeLogs.filter(l => l.type === 'INCOME').reduce((s, c) => s + c.amount, 0);
                const exp = financeLogs.filter(l => l.type === 'EXPENSE').reduce((s, c) => s + c.amount, 0);
                const balance = inc - exp;
                return (
                  <div className={`p-4 rounded-2xl border text-center space-y-1 relative overflow-hidden ${balance >= 0 ? 'bg-emerald-50/50 border-emerald-200 text-emerald-950' : 'bg-rose-50/50 border-rose-200 text-rose-955'}`}>
                    <div className="absolute right-2 top-2 opacity-15"><CheckCircle2 size={24} /></div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest block">Faida (Net Profit)</span>
                    <p className="text-xl font-black font-mono">
                      TZS {balance.toLocaleString()}
                    </p>
                  </div>
                );
              })()}
            </div>

            {/* Recharts Area Chart Dashboard */}
            <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl space-y-3">
              <div className="flex justify-between items-center">
                <div className="space-y-0.5">
                  <h4 className="font-extrabold text-xs text-slate-800 flex items-center gap-1">
                    <TrendingUp size={14} className="text-emerald-600" />
                    <span>Mwenendo wa Mtiririko wa Kifedha (Cashflow Analytics)</span>
                  </h4>
                  <p className="text-[9px] text-slate-400">Mapato, matumizi, na faida kwa kila mwezi yenye kielelezo cha Recharts</p>
                </div>
                <span className="text-[9px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-mono font-bold">LIVE UPDATE</span>
              </div>
              <div className="h-[180px] w-full text-[10px] font-mono">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={(() => {
                    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                    const monthlyData = months.map((month, idx) => {
                      let income = 0;
                      let expense = 0;
                      financeLogs.forEach(log => {
                        const logMonth = new Date(log.date).getMonth();
                        if (logMonth === idx) {
                          if (log.type === 'INCOME') income += log.amount;
                          else expense += log.amount;
                        }
                      });
                      return { month, Mapato: income, Matumizi: expense, Faida: income - expense };
                    });
                    const activeMonths = monthlyData.filter(d => d.Mapato > 0 || d.Matumizi > 0);
                    return activeMonths.length > 0 ? activeMonths : [
                      { month: 'Mei', Mapato: 300000, Matumizi: 155000, Faida: 145000 },
                      { month: 'Jun', Mapato: 850000, Matumizi: 25000, Faida: 825000 },
                      { month: 'Jul', Mapato: 0, Matumizi: 120000, Faida: -120000 }
                    ];
                  })()} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <defs>
                      <linearGradient id="colorMapato" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorMatumizi" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="month" tickLine={false} />
                    <YAxis tickLine={false} />
                    <Tooltip formatter={(value: any) => [`TZS ${Number(value).toLocaleString()}`]} />
                    <Legend iconSize={8} />
                    <Area type="monotone" dataKey="Mapato" stroke="#10b981" fillOpacity={1} fill="url(#colorMapato)" strokeWidth={2} />
                    <Area type="monotone" dataKey="Matumizi" stroke="#f43f5e" fillOpacity={1} fill="url(#colorMatumizi)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Filter and search bar */}
            <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5 items-center justify-between">
                <span className="text-xs font-black text-slate-700 flex items-center gap-1 self-start sm:self-center">
                  <Search size={14} className="text-slate-400" />
                  <span>Kujichuja & Kutafuta Kwenye Shajara:</span>
                </span>
                
                <button
                  type="button"
                  onClick={() => {
                    alert('Ripoti ya Shajara (Smart Irrigation Ledger) imetayarishwa!\n\nImepakuliwa kwa fomu ya CSV:\n"shajara_mavuno_tz_2026.csv"\n\nInajumuisha mizania salama iliyoidhinishwa.');
                    addAuditLog('LEDGER_REPORT_DOWNLOAD', 'SYSTEM', 'Downloaded full financial ledger data in CSV format.');
                  }}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[10px] font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 transition cursor-pointer self-end"
                >
                  <FileText size={12} />
                  <span>Pakua Ripoti ya Fedha (CSV)</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1">Chuja kwa Zao:</label>
                  <select
                    value={finCropFilter}
                    onChange={(e) => setFinCropFilter(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700 focus:outline-hidden"
                  >
                    <option value="ZOTE">Mazao Yote</option>
                    {crops.map((c) => (
                      <option key={c.id} value={c.id}>{c.variety}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1">Aina ya Muamala:</label>
                  <select
                    value={finTypeFilter}
                    onChange={(e) => setFinTypeFilter(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700 focus:outline-hidden"
                  >
                    <option value="ZOTE">Zote (Mapato & Matumizi)</option>
                    <option value="INCOME">Mapato Tu</option>
                    <option value="EXPENSE">Matumizi Tu</option>
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1">Tafuta kwa neno:</label>
                  <input
                    type="text"
                    value={finSearch}
                    onChange={(e) => setFinSearch(e.target.value)}
                    placeholder="Mbolea, Mbegu..."
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* List Table of Logs */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-extrabold text-slate-800 text-sm">Orodha ya Shajara na Risiti:</h3>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-sm font-mono font-bold">
                  Inaonyesha {financeLogs.filter(log => {
                    const matchCrop = finCropFilter === 'ZOTE' || log.cropId === Number(finCropFilter);
                    const matchType = finTypeFilter === 'ZOTE' || log.type === finTypeFilter;
                    const matchSearch = finSearch === '' || 
                      log.description.toLowerCase().includes(finSearch.toLowerCase()) || 
                      log.category.toLowerCase().includes(finSearch.toLowerCase());
                    return matchCrop && matchType && matchSearch;
                  }).length} kati ya {financeLogs.length}
                </span>
              </div>
              <div className="border border-slate-150 rounded-2xl overflow-hidden shadow-2xs">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-100">
                    <tr>
                      <th className="py-3 px-4">Tarehe</th>
                      <th className="py-3 px-4">Zao / Kipengele</th>
                      <th className="py-3 px-4">Maelezo</th>
                      <th className="py-3 px-4 text-right">Kiasi</th>
                      <th className="py-3 px-4 text-center">Futa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(() => {
                      const list = financeLogs.filter(log => {
                        const matchCrop = finCropFilter === 'ZOTE' || log.cropId === Number(finCropFilter);
                        const matchType = finTypeFilter === 'ZOTE' || log.type === finTypeFilter;
                        const matchSearch = finSearch === '' || 
                          log.description.toLowerCase().includes(finSearch.toLowerCase()) || 
                          log.category.toLowerCase().includes(finSearch.toLowerCase());
                        return matchCrop && matchType && matchSearch;
                      });
                      if (list.length === 0) {
                        return (
                          <tr>
                            <td colSpan={5} className="text-center py-8 text-slate-400 font-mono text-xs bg-slate-50/20">
                              Hakuna muamala uliopatikana kwa vichujio vilivyowekwa.
                            </td>
                          </tr>
                        );
                      }
                      return list.map((log) => {
                        const associatedCrop = crops.find(c => c.id === log.cropId);
                        return (
                          <tr key={log.id} className="hover:bg-slate-50/50 transition">
                            <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">{log.date}</td>
                            <td className="py-3 px-4">
                              <span className="font-bold text-slate-800 block">
                                {associatedCrop ? `${associatedCrop.variety} (${associatedCrop.cropName.toUpperCase()})` : 'Zao Halikupatikana'}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono">{log.category}</span>
                            </td>
                            <td className="py-3 px-4 text-slate-500 leading-relaxed max-w-[200px] truncate" title={log.description}>
                              {log.description}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <span className={`font-mono font-black ${log.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {log.type === 'INCOME' ? '+' : '-'} {log.amount.toLocaleString()} TZS
                              </span>
                            </td>
                            <td className="py-3 px-4 text-center">
                              <button
                                type="button"
                                onClick={() => handleDeleteFinance(log.id)}
                                className="text-rose-400 hover:text-rose-600 transition p-1 cursor-pointer"
                              >
                                <Trash2 size={13} />
                              </button>
                            </td>
                          </tr>
                        );
                      });
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fertilizer calculator & Crop calendar */}
      {activeSubTab === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-white border border-slate-100 p-6 rounded-3xl h-fit space-y-4 shadow-xs text-xs">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-800 flex items-center gap-2 text-sm">
                <CalendarIcon className="text-emerald-600" size={16} />
                <span>Injini ya Ushauri & Ratiba ya Kilimo</span>
              </h3>
              <p className="text-[10px] text-slate-400">
                Kikokotoo mahiri cha Chokaa, NPK na Urea kulingana na PH na vipimo vya Tanzania.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase block">Chagua Zao Halisi la Shambani:</label>
                <select
                  value={selectedIotCropId}
                  onChange={(e) => setSelectedIotCropId(Number(e.target.value))}
                  className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 font-bold focus:outline-hidden focus:ring-2 focus:ring-emerald-500/10"
                >
                  {crops.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.variety} ({c.cropName.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase block font-mono">Ukubwa wa Shamba (Heka / Hectares):</label>
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={calcHectares}
                  onChange={(e) => setCalcHectares(Number(e.target.value))}
                  className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 font-mono font-bold focus:outline-hidden focus:ring-2 focus:ring-emerald-500/10"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase block font-mono">PH ya Udongo wako (pH level):</label>
                <input
                  type="number"
                  min="1"
                  max="14"
                  step="0.1"
                  value={calcSoilPh}
                  onChange={(e) => setCalcSoilPh(Number(e.target.value))}
                  className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 font-mono font-bold focus:outline-hidden focus:ring-2 focus:ring-emerald-500/10"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase block">Tarehe ya Kupanda (Planting Date):</label>
                <input
                  type="date"
                  value={customPlantingDate}
                  onChange={(e) => setCustomPlantingDate(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 focus:outline-hidden"
                />
              </div>

              {/* pH analysis warning box */}
              {(() => {
                const advice = getSoilPhAdvice(calcSoilPh);
                return (
                  <div className={`p-3.5 rounded-2xl border ${advice.color} space-y-1`}>
                    <span className="font-extrabold text-[10px] uppercase tracking-widest block">Uchunguzi wa PH ya Udongo:</span>
                    <p className="font-black text-sm">{advice.status}</p>
                    <p className="text-[10px] leading-relaxed font-medium">{advice.recommendation}</p>
                  </div>
                );
              })()}
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-slate-100 p-6 rounded-3xl space-y-5 shadow-xs">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-3 gap-2">
              <div>
                <h3 className="font-extrabold text-slate-800 flex items-center gap-2 text-sm">
                  <span>📅</span>
                  <span>Kalenda Mahiri ya Tarehe na Hatua za Mbolea</span>
                </h3>
                <p className="text-[10px] text-slate-400">Ratiba imeboreshwa na kuwa ya tarehe halisi kutokana na tarehe ya kupanda uliyochagua.</p>
              </div>
              <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded font-mono">TZ Extension Spec</span>
            </div>

            {(() => {
              const activeCrop = crops.find(c => c.id === selectedIotCropId) || crops[0];
              if (!activeCrop) {
                return (
                  <p className="text-center py-6 text-slate-400 text-xs font-mono">
                    Tafadhali kwanza sajili zao shambani ili kuzalisha kalenda.
                  </p>
                );
              }

              const steps = [
                {
                  days: 'Mwanzo (Siku 0-3)',
                  daysNum: 0,
                  title: 'Kupanda & DAP / Minjingu Phosphate',
                  desc: 'Mbolea ya kupandia yenye Phosphorous ya juu kwa ukuaji dhabiti wa mizizi na uimarishaji udongo.',
                  dosage: `${50 * calcHectares} kg za DAP au Minjingu kwa Heka (${calcHectares} Heka).`,
                  completed: activeCrop.daysAfterPlanting >= 3
                },
                {
                  days: 'Kupalilia (Siku 14-28)',
                  daysNum: 14,
                  title: 'Kupalilia Kwanza & Kukuzia (Urea/CAN)',
                  desc: 'Nitrogen inahitajika sana kuongeza nguvu ya photosynthesis na rangi ya kijani kibichi yenye tija.',
                  dosage: `${100 * calcHectares} kg za Urea/CAN kwa Heka (${calcHectares} Heka).`,
                  completed: activeCrop.daysAfterPlanting >= 28
                },
                {
                  days: 'Uzazi / Maua (Siku 45-60)',
                  daysNum: 45,
                  title: 'Uwekaji NPK Mchanganyiko & Umwagiliaji Makini',
                  desc: 'Kusaidia usitishaji mzuri wa mbegu, kuzuia kuanguka maua na kufunga matunda imara.',
                  dosage: `${150 * calcHectares} kg za NPK mchanganyiko dhabiti kulingana na pH.`,
                  completed: activeCrop.daysAfterPlanting >= 60
                },
                {
                  days: 'Mavuno (Siku 90-120)',
                  daysNum: 90,
                  title: 'Kukausha na Kusitisha Umwagiliaji',
                  desc: 'Kusitisha umwagiliaji kuzuia magonjwa ya kuoza wakati wa hifadhi na kukausha mazao kiasili.',
                  dosage: 'Kusitisha umwagiliaji kabisa siku 10 kabla ya kuvuna kiasili.',
                  completed: activeCrop.daysAfterPlanting >= 100
                }
              ];

              const addDaysToDate = (dateStr: string, days: number): string => {
                try {
                  const date = new Date(dateStr);
                  date.setDate(date.getDate() + days);
                  return date.toLocaleDateString('sw-TZ', { year: 'numeric', month: 'long', day: 'numeric' });
                } catch (e) {
                  return dateStr;
                }
              };

              return (
                <div className="relative border-l-2 border-slate-100 pl-6 ml-4 space-y-8 py-3">
                  {steps.map((step, idx) => {
                    const scheduledDate = addDaysToDate(customPlantingDate, step.daysNum);
                    return (
                      <div key={idx} className="relative">
                        {/* Bullet icon */}
                        <span className={`absolute -left-[35px] top-1.5 w-6 h-6 rounded-full flex items-center justify-center border font-bold text-[10px] ${
                          step.completed
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                            : 'bg-white text-slate-400 border-slate-200'
                        }`}>
                          {step.completed ? <Check size={12} /> : idx + 1}
                        </span>

                        <div className="bg-slate-50 hover:bg-slate-100/80 transition rounded-2xl p-4 border border-slate-100 space-y-1">
                          <div className="flex flex-wrap justify-between items-center text-xs gap-1">
                            <span className="font-mono text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100">
                              {step.days}
                            </span>
                            <span className="text-[10px] text-slate-400 font-bold font-mono">
                              📅 Tarehe ya Kazi: <span className="text-slate-700 underline">{scheduledDate}</span>
                            </span>
                          </div>
                          <h4 className="font-extrabold text-slate-800 text-sm">{step.title}</h4>
                          <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>
                          <div className="pt-2 text-[11px] text-slate-700 font-semibold border-t border-slate-200/50 flex justify-between flex-wrap gap-1">
                            <span>Kiwango cha Mbolea kulingana na {calcHectares} Heka:</span>
                            <span className="font-mono text-emerald-800">{step.dosage}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Pest Alerts & Warnings */}
      {activeSubTab === 'pests' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Diagnostics and Outbreaks submit */}
            <div className="lg:col-span-4 space-y-6 text-xs">
              {/* Pest Diagnostic Tool */}
              <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-xs space-y-4">
                <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                  <div>
                    <h3 className="font-extrabold text-slate-800 flex items-center gap-2 text-sm">
                      <ShieldAlert className="text-rose-600 animate-pulse" size={16} />
                      <span>Kikokotoo cha Utambuzi wa Wadudu</span>
                    </h3>
                    <p className="text-[10px] text-slate-400">Chagua dalili kupata utambuzi wa kisayansi haraka.</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase">Zao Linaloshambuliwa:</label>
                    <select
                      value={diagCrop}
                      onChange={(e) => setDiagCrop(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 font-bold focus:outline-hidden"
                    >
                      <option value="">-- Chagua Zao --</option>
                      <option value="Mahindi">Mahindi (Maize)</option>
                      <option value="Nyanya">Nyanya (Tomato)</option>
                      <option value="Ndizi">Ndizi (Banana)</option>
                      <option value="Vitunguu">Vitunguu (Onion)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase">Sehemu ya mmea yenye dalili:</label>
                    <select
                      value={diagPart}
                      onChange={(e) => setDiagPart(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 font-bold focus:outline-hidden"
                    >
                      <option value="">-- Chagua Sehemu --</option>
                      <option value="Majani">Majani (Leaves)</option>
                      <option value="Mashina">Mashina (Stems)</option>
                      <option value="Matunda">Matunda (Fruits/Cobs)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase">Dalili unazoona (Symptoms):</label>
                    <select
                      value={diagSymptom}
                      onChange={(e) => setDiagSymptom(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 font-bold focus:outline-hidden"
                    >
                      <option value="">-- Chagua Dalili --</option>
                      <option value="Matundu">Matundu na michubuko (Holes/Tunnels)</option>
                      <option value="Mnyauko">Mnyauko wa ghafla (Wilting)</option>
                      <option value="Madoa">Madoa ya njano/kahawia (Spots)</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!diagCrop || !diagPart || !diagSymptom) {
                        alert('Tafadhali chagua vigezo vyote vitatu ili kuendesha utambuzi wa kilimo.');
                        return;
                      }

                      // Diagnose logic
                      let name = 'Magonjwa ya Kuvu (Fungal Leaf Spot)';
                      let sci = 'Cercospora zeae-maydis';
                      let solution = 'Nyunyizia fungicides zenye shaba kama Copper Oxychloride au Mancozeb. Zingatia mzunguko wa mazao.';
                      let level = 'MEDIUM RISK';

                      if (diagCrop === 'Mahindi' && diagSymptom === 'Matundu') {
                        name = 'Kiwavi Jeshi la Vuli (Fall Armyworm)';
                        sci = 'Spodoptera frugiperda';
                        solution = 'Tumia dawa zenye Emamectin Benzoate (e.g., Belt au Destroyer). Nyunyizia asubuhi au jioni wadudu wanapokuwa hai.';
                        level = 'HIGHLY CRITICAL';
                      } else if (diagCrop === 'Nyanya' && diagPart === 'Matunda') {
                        name = 'Tuta Absoluta (Kanitangaze)';
                        sci = 'Tuta absoluta';
                        solution = 'Tumia mitego ya pheromone na dawa zilizoidhinishwa kama Coragen au Spinosad. Teketeza mabaki ya mazao.';
                        level = 'HIGHLY CRITICAL';
                      } else if (diagCrop === 'Ndizi' && diagSymptom === 'Mnyauko') {
                        name = 'Minyauko ya Bakteria ya Ndizi (BXW)';
                        sci = 'Xanthomonas vasicola pv. musacearum';
                        solution = 'Kata na uteketeze mmea wote ulioambukizwa. Safisha zana za kilimo kwa dawa ya Jik au moto.';
                        level = 'CRITICAL';
                      }

                      setDiagResult({ name, sci, solution, level });
                      addAuditLog('PEST_DIAGNOSIS_RUN', 'SYSTEM', `Ran agronomic diagnosis for ${diagCrop}. Detected ${name}.`);
                    }}
                    className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-center transition cursor-pointer shadow-xs"
                  >
                    🔍 Chunguza Mdudu / Ugonjwa
                  </button>
                </div>

                {diagResult && (
                  <div className="bg-rose-50/50 border border-rose-100 p-4 rounded-2xl space-y-2 mt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] bg-rose-100 text-rose-800 font-extrabold px-2 py-0.5 rounded font-mono uppercase tracking-wider">{diagResult.level}</span>
                      <button onClick={() => setDiagResult(null)} className="text-slate-400 hover:text-slate-600">×</button>
                    </div>
                    <div>
                      <h4 className="font-extrabold text-rose-950 text-xs">{diagResult.name}</h4>
                      <p className="text-[10px] text-rose-400 italic font-mono">{diagResult.sci}</p>
                    </div>
                    <p className="text-[10px] leading-relaxed text-rose-900 border-t border-rose-200/50 pt-2">
                      💡 <strong>Tiba ya TPRI:</strong> {diagResult.solution}
                    </p>
                  </div>
                )}
              </div>

              {/* Submit outbreak report */}
              <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-xs space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="font-extrabold text-slate-800 flex items-center gap-2 text-sm">
                    <AlertTriangle className="text-amber-500" size={16} />
                    <span>Ripoti Mlipuko Mpya wa Wadudu</span>
                  </h3>
                  <p className="text-[10px] text-slate-400">Tusaidie kukusanya taarifa za wadudu ili kulinda vijiji vya jirani.</p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newOutbreakPest || !newOutbreakLocation) {
                      alert('Tafadhali jaza jina la mdudu na eneo la mlipuko.');
                      return;
                    }
                    const newReport = {
                      id: outbreakReports.length + 1,
                      crop: newOutbreakCrop,
                      pest: newOutbreakPest,
                      location: newOutbreakLocation,
                      date: new Date().toISOString().split('T')[0],
                      status: 'CRITICAL' as const
                    };
                    setOutbreakReports([newReport, ...outbreakReports]);
                    setNewOutbreakPest('');
                    setNewOutbreakLocation('');
                    addAuditLog('OUTBREAK_REPORT_SUBMITTED', 'SYSTEM', `Reported outbreak of ${newOutbreakPest} in ${newOutbreakLocation}.`);
                    alert('Asante! Taarifa yako ya Mlipuko imesajiliwa na kusambazwa kwa maafisa ugani kanda yako.');
                  }}
                  className="space-y-3"
                >
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 block uppercase">Chagua Zao linaloathirika:</label>
                    <select
                      value={newOutbreakCrop}
                      onChange={(e) => setNewOutbreakCrop(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2 py-1.5 text-xs text-slate-700 font-bold focus:outline-hidden"
                    >
                      <option value="Mahindi">Mahindi (Maize)</option>
                      <option value="Nyanya">Nyanya (Tomato)</option>
                      <option value="Ndizi">Ndizi (Banana)</option>
                      <option value="Vitunguu">Vitunguu (Onion)</option>
                      <option value="Kahawa">Kahawa (Coffee)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 block uppercase">Mdudu au Ugonjwa (Mfano: Tuta absoluta):</label>
                    <input
                      type="text"
                      required
                      value={newOutbreakPest}
                      onChange={(e) => setNewOutbreakPest(e.target.value)}
                      placeholder="e.g. Kiwavi jeshi la vuli"
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-slate-700 text-xs focus:outline-hidden"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 block uppercase">Eneo na Kijiji (Wilaya, Mkoa):</label>
                    <input
                      type="text"
                      required
                      value={newOutbreakLocation}
                      onChange={(e) => setNewOutbreakLocation(e.target.value)}
                      placeholder="e.g. Mvomero, Morogoro"
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-slate-700 text-xs focus:outline-hidden"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-center transition cursor-pointer shadow-xs"
                  >
                    📢 Tuma Taarifa ya Tahadhari
                  </button>
                </form>
              </div>
            </div>

            {/* Right Column: Directory and Live outbreak alerts */}
            <div className="lg:col-span-8 space-y-6">
              {/* Directory */}
              <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-xs space-y-4">
                <div className="border-b border-slate-100 pb-3 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                  <div>
                    <h3 className="font-extrabold text-slate-800 flex items-center gap-2 text-sm">
                      <span>🐛</span>
                      <span>Orodha Kuu ya Wadudu nchini Tanzania (TPRI Standard)</span>
                    </h3>
                    <p className="text-xs text-slate-400">Orodha rasmi ya udhibiti wa wadudu shambani.</p>
                  </div>
                  <input
                    type="text"
                    value={pestSearch}
                    onChange={(e) => setPestSearch(e.target.value)}
                    placeholder="Tafuta wadudu au zao..."
                    className="border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 max-w-xs w-full focus:outline-hidden focus:ring-2 focus:ring-emerald-500/10"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredPests.length === 0 ? (
                    <p className="col-span-2 text-center py-6 text-slate-400 font-mono text-xs">
                      Hakuna wadudu waliopatikana kwa vichujio hivyo.
                    </p>
                  ) : (
                    filteredPests.map((pest, i) => (
                      <div key={i} className="bg-slate-50 hover:bg-slate-100/50 transition border border-slate-100 rounded-2xl p-4 space-y-3 flex flex-col justify-between">
                        <div className="space-y-2">
                          <div className="flex justify-between items-start gap-1">
                            <div>
                              <h4 className="font-black text-slate-800 text-xs">{pest.name}</h4>
                              <span className="text-[9px] italic text-slate-400 block font-mono">Sci: {pest.sciName}</span>
                            </div>
                            <span className="bg-amber-100 text-amber-900 border border-amber-200 text-[8px] font-bold px-2 py-0.5 rounded font-mono uppercase shrink-0">
                              Zao: {pest.crop}
                            </span>
                          </div>

                          <div className="space-y-1.5 text-[11px] text-slate-600">
                            <div>
                              <strong className="text-slate-800 font-bold block text-[9px] uppercase">🔴 Jinsi ya Kutambua (Symptoms):</strong>
                              <p className="leading-relaxed bg-white border border-slate-200/50 p-2 rounded-lg text-slate-500 font-medium">
                                {pest.symptoms_sw}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="p-2.5 bg-red-50 border border-red-100 rounded-xl text-red-950 font-medium text-[10px] leading-relaxed">
                          🧪 <strong>TPRI Approved:</strong> {pest.chemical_sw}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Outbreaks Alert Dashboard */}
              <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-xs space-y-4">
                <div>
                  <h3 className="font-extrabold text-slate-800 flex items-center gap-1.5 text-sm">
                    <span className="text-rose-600 animate-pulse">●</span>
                    <span>Mlisho wa Live Tahadhari za Milipuko nchini Tanzania</span>
                  </h3>
                  <p className="text-[10px] text-slate-400">Taarifa zilizoripotiwa hivi karibuni na wakulima katika mikoa mbalimbali.</p>
                </div>

                <div className="space-y-3">
                  {outbreakReports.map((report) => (
                    <div key={report.id} className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 flex justify-between items-center gap-4 text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-slate-800">{report.pest}</span>
                          <span className="bg-slate-200 text-slate-800 font-bold text-[8px] px-1.5 py-0.5 rounded uppercase">
                            {report.crop}
                          </span>
                        </div>
                        <p className="text-slate-400 text-[10px] flex items-center gap-1 font-mono">
                          <MapPin size={10} />
                          <span>{report.location} • {report.date}</span>
                        </p>
                      </div>

                      <span className={`px-2 py-1 rounded font-mono font-bold text-[9px] uppercase tracking-wider ${
                        report.status === 'CRITICAL'
                          ? 'bg-rose-100 text-rose-800 border border-rose-200 animate-pulse'
                          : 'bg-amber-100 text-amber-800 border border-amber-200'
                      }`}>
                        {report.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Supplier Marketplace */}
      {activeSubTab === 'market' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Quotation Builder & Cart */}
            <div className="lg:col-span-5 space-y-6 text-xs">
              <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-xs space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="font-extrabold text-slate-800 flex items-center gap-2 text-sm">
                    <Calculator className="text-emerald-600" size={16} />
                    <span>Mjenzi wa Ankara za Makadirio (Quotation Builder)</span>
                  </h3>
                  <p className="text-[10px] text-slate-400">Kadiria gharama za pembejeo na kupata ankara rasmi ya makadirio.</p>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase block">Chagua Muuzaji (Supplier):</label>
                    <select
                      value={customQuoteSuppliers}
                      onChange={(e) => setCustomQuoteSuppliers(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-slate-700 font-bold focus:outline-hidden"
                    >
                      {SUPPLIERS.map((s, idx) => (
                        <option key={idx} value={s.name}>{s.name} ({s.region})</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5 border-t border-slate-100 pt-3">
                    <label className="text-[10px] font-black text-slate-500 uppercase block">Ongeza Bidhaa Kwenye Kikokotoo:</label>
                    <div className="grid grid-cols-1 gap-2">
                      {[
                        { name: 'YaraMila Otesha Fertilizer (50kg)', price: 115000, type: 'Mbolea' },
                        { name: 'SeedCo Maize Hybrid 513 (10kg)', price: 45000, type: 'Mbegu' },
                        { name: 'Minjingu Phosphate (50kg)', price: 75000, type: 'Mbolea' },
                        { name: 'Drip Kit Basic (1 Hectare)', price: 850000, type: 'Mifumo' },
                        { name: 'Solenoid Valve Actuator 12V', price: 120000, type: 'Mifumo' }
                      ].map((prod, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            const existingIdx = quoteCart.findIndex(item => item.name === prod.name);
                            if (existingIdx > -1) {
                              const updated = [...quoteCart];
                              updated[existingIdx].qty += 1;
                              setQuoteCart(updated);
                            } else {
                              setQuoteCart([...quoteCart, { name: prod.name, pricePerUnit: prod.price, qty: 1, type: prod.type }]);
                            }
                            addAuditLog('CART_ITEM_ADD', 'SYSTEM', `Added ${prod.name} to quotation cart.`);
                          }}
                          className="flex justify-between items-center bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 transition border border-slate-100 rounded-xl p-2.5 font-medium text-slate-700 cursor-pointer text-[11px]"
                        >
                          <span className="flex items-center gap-1.5">
                            <Plus size={12} className="text-emerald-600" />
                            <span>{prod.name}</span>
                          </span>
                          <span className="font-mono font-bold text-emerald-800">{prod.price.toLocaleString()} TZS</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Cart Items List */}
                  {quoteCart.length > 0 && (
                    <div className="border-t border-slate-100 pt-3 space-y-2">
                      <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase">
                        <span>Bidhaa Zilizochaguliwa</span>
                        <button
                          onClick={() => {
                            setQuoteCart([]);
                            setGeneratedQuotation(null);
                          }}
                          className="text-rose-600 hover:underline capitalize"
                        >
                          Futa Zote
                        </button>
                      </div>

                      <div className="space-y-1 max-h-[140px] overflow-y-auto">
                        {quoteCart.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-slate-50 p-2 rounded-xl border border-slate-100 text-[11px]">
                            <div className="space-y-0.5">
                              <span className="font-bold text-slate-800 block">{item.name}</span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {item.qty} × {item.pricePerUnit.toLocaleString()} TZS
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-slate-800">{(item.pricePerUnit * item.qty).toLocaleString()} TZS</span>
                              <button
                                onClick={() => {
                                  const updated = quoteCart.filter((_, i) => i !== idx);
                                  setQuoteCart(updated);
                                }}
                                className="text-rose-400 hover:text-rose-600"
                              >
                                ×
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const subtotal = quoteCart.reduce((acc, item) => acc + (item.pricePerUnit * item.qty), 0);
                          const vat = Math.round(subtotal * 0.18);
                          const transport = 35000; // Flat transport rate in TZS
                          const total = subtotal + vat + transport;
                          const qNo = `QT-${Math.floor(100000 + Math.random() * 900000)}`;

                          setGeneratedQuotation({
                            quotationNo: qNo,
                            date: new Date().toLocaleDateString('sw-TZ', { year: 'numeric', month: 'long', day: 'numeric' }),
                            subtotal,
                            vat,
                            transport,
                            total,
                            supplier: customQuoteSuppliers
                          });
                          addAuditLog('QUOTATION_GENERATE', 'SYSTEM', `Generated pro-forma invoice ${qNo} total TZS ${total.toLocaleString()}`);
                        }}
                        className="w-full mt-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-center transition cursor-pointer shadow-xs"
                      >
                        📄 Tengeneza Ankara ya Makadirio (Pro-Forma)
                      </button>
                    </div>
                  )}
                </div>

                {/* Generated Quotation Box */}
                {generatedQuotation && (
                  <div className="bg-emerald-950/5 border border-emerald-500/20 p-5 rounded-2xl space-y-3 mt-4 text-[11px] text-slate-700 relative">
                    <div className="flex justify-between items-center border-b border-emerald-900/10 pb-2">
                      <div>
                        <span className="font-mono text-[9px] text-emerald-800 font-bold block">{generatedQuotation.quotationNo}</span>
                        <h4 className="font-extrabold text-slate-800 text-xs">Ankara ya Makadirio (Pro-Forma)</h4>
                      </div>
                      <span className="bg-emerald-100 text-emerald-900 border border-emerald-200 text-[8px] font-bold px-1.5 py-0.5 rounded font-mono">KIKAMILIFU</span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>Tarehe:</span>
                        <span className="font-bold">{generatedQuotation.date}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Muuzaji:</span>
                        <span className="font-bold">{generatedQuotation.supplier}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Bidhaa Jumla:</span>
                        <span className="font-bold font-mono">{generatedQuotation.subtotal.toLocaleString()} TZS</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>VAT / Kodi ya Serikali (18%):</span>
                        <span className="font-mono">{generatedQuotation.vat.toLocaleString()} TZS</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Gharama za Usafirishaji:</span>
                        <span className="font-mono">{generatedQuotation.transport.toLocaleString()} TZS</span>
                      </div>
                      <div className="flex justify-between text-emerald-900 border-t border-emerald-900/10 pt-2 font-bold text-xs">
                        <span>JUMLA KUU (Grand Total):</span>
                        <span className="font-mono text-sm underline font-black">{generatedQuotation.total.toLocaleString()} TZS</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        alert(`📥 MAFANIKIO!\nAnkara ya Makadirio ${generatedQuotation.quotationNo} imepakuliwa na kuhifadhiwa kwenye kumbukumbu za kodi za shamba.`);
                        addAuditLog('QUOTATION_DOWNLOAD', 'SYSTEM', `Downloaded quotation ${generatedQuotation.quotationNo} PDF backup.`);
                      }}
                      className="w-full py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-center transition cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Plus size={12} />
                      <span>Pakua Ankara (PDF)</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Suppliers Directory */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-xs space-y-4">
                <div className="border-b border-slate-50 pb-3 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                  <div>
                    <h3 className="font-extrabold text-slate-800 flex items-center gap-2 text-sm">
                      <ShoppingBag className="text-emerald-600" size={16} />
                      <span>Soko la Pembejeo za Kilimo & Wauzaji Tanzania</span>
                    </h3>
                    <p className="text-xs text-slate-400">Usiingie hasara kwa kupanda mbegu feki. Wasiliana na taasisi na mawakala walioidhinishwa.</p>
                  </div>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Aina ya Pembejeo:</label>
                    <select
                      value={marketCategory}
                      onChange={(e) => setMarketCategory(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-slate-700 font-bold focus:outline-hidden"
                    >
                      <option value="Zote">Aina Zote (All Categories)</option>
                      <option value="Seeds">Mbegu (Seeds)</option>
                      <option value="Fertilizers">Mbolea (Fertilizers)</option>
                      <option value="Equipment">Mifumo na Vifaa (Equipment)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Mkoa / Kanda:</label>
                    <select
                      value={marketRegion}
                      onChange={(e) => setMarketRegion(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-slate-700 font-bold focus:outline-hidden"
                    >
                      <option value="Zote">Mikoa Zote (All Regions)</option>
                      <option value="Arusha">Arusha</option>
                      <option value="Dar es Salaam">Dar es Salaam</option>
                      <option value="Dodoma">Dodoma</option>
                    </select>
                  </div>
                </div>

                {/* List of Suppliers */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {SUPPLIERS
                    .filter(sup => {
                      const matchCat = marketCategory === 'Zote' || sup.type === marketCategory;
                      const matchReg = marketRegion === 'Zote' || sup.region.includes(marketRegion);
                      return matchCat && matchReg;
                    })
                    .map((sup, i) => (
                      <div key={i} className="bg-slate-50 hover:bg-slate-100/50 transition border border-slate-100 rounded-2xl p-4 space-y-3 flex flex-col justify-between shadow-2xs">
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="font-mono text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                              {sup.type === 'Seeds' ? 'MBEGU' : sup.type === 'Fertilizers' ? 'MBOLEA' : 'VIFAA'}
                            </span>
                            <span className="text-slate-400 font-semibold flex items-center gap-1">
                              📍 {sup.region}
                            </span>
                          </div>
                          <h4 className="font-black text-slate-800 text-xs flex items-center gap-1">
                            <span>{sup.name}</span>
                            <span className="text-emerald-600 text-[10px]" title="TOSCI / TFRA Certified">✔</span>
                          </h4>
                          <p className="text-[11px] text-slate-500 leading-relaxed min-h-[32px]">
                            {sup.product}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/50">
                          <button
                            type="button"
                            onClick={() => triggerCallSimulation(sup.name, sup.contact)}
                            className="py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-[10px] font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Phone size={10} />
                            <span>Piga Simu</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => triggerWhatsAppSimulation(sup.name, sup.contact, sup.product)}
                            className="py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <MessageSquare size={10} />
                            <span>WhatsApp</span>
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Security Audit log block */}
      {activeSubTab === 'security' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Cryptographic Hashing and Tampering simulator */}
            <div className="lg:col-span-4 space-y-6 text-xs">
              {/* Security info card */}
              <div className="bg-slate-900 text-slate-200 rounded-3xl p-6 space-y-4 border border-slate-800 shadow-xl">
                <div className="border-b border-slate-800 pb-3">
                  <h4 className="font-extrabold text-sm text-slate-100 flex items-center gap-1.5">
                    <ShieldCheck className="text-emerald-400 shrink-0 animate-pulse" size={16} />
                    <span>Usalama wa Kumbukumbu</span>
                  </h4>
                  <p className="text-[10px] text-slate-400">Teknolojia ya Usimbaji iliyosajiliwa nchini.</p>
                </div>

                <div className="space-y-4 text-xs">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 font-mono uppercase block">SHA-256 Sahihi Kuu ya Shamba:</span>
                    <div className="bg-slate-950 font-mono text-[9px] text-emerald-400/90 p-3 rounded-xl border border-slate-800 break-all leading-normal select-all select-none">
                      ef537f25c895baf7bc01b443c7cf4c281ef546c1f01c80efbf093e62fba170a4
                    </div>
                  </div>
                  <p className="leading-relaxed text-slate-400 text-[11px]">
                    Kila muamala wa msimu, unyevu wa udongo na rekodi ya fedha za shamba unasainiwa kiusalama ili kuzuia ghiliba au mabadiliko haramu ya rekodi. Hii inamwezesha mkulima kupata mikopo kirahisi kutoka benki kwa kuwa na rekodi za kuaminika.
                  </p>
                  <div className="p-3 bg-emerald-950/40 border border-emerald-900 rounded-xl text-[10px] text-emerald-300 leading-normal">
                    🔐 <strong>Kiatu cha Uthibitishaji:</strong> Logi hii inajazwa kiotomatiki na sensa pamoja na vitendo vya binadamu shambani.
                  </div>
                </div>
              </div>

              {/* Tampering Simulator Card */}
              <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-xs space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="font-extrabold text-slate-800 flex items-center gap-2 text-sm">
                    <RefreshCw className="text-rose-500 animate-spin" style={{ animationDuration: '6s' }} size={16} />
                    <span>Kikaguzi cha Ghiliba (Anti-Tampering Simulator)</span>
                  </h3>
                  <p className="text-[10px] text-slate-400">Jaribu kubadilisha rekodi kuona jinsi mfumo unavyogundua udukuzi instantly.</p>
                </div>

                {verifyingLogId === null ? (
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-center py-6 text-slate-400 text-[11px] leading-relaxed">
                    💡 Bonyeza kitufe cha <strong>"Kagua Uadilifu"</strong> kwenye logi yoyote kulia ili kuanza uchunguzi wa hash.
                  </div>
                ) : (
                  (() => {
                    const selectedLog = auditLogs.find(l => l.id === verifyingLogId);
                    if (!selectedLog) return null;

                    const originalText = selectedLog.details;
                    const originalHash = Math.abs(selectedLog.id).toString(16).padStart(8, '0') + "9fb838e1";
                    const currentHash = Math.abs(selectedLog.id + (tamperedText === originalText ? 0 : tamperedText.length)).toString(16).padStart(8, '0') + "ea197bc8a1";
                    const isOk = tamperedText === originalText;

                    return (
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black text-slate-500 uppercase">Rekodi Iliyochaguliwa:</span>
                            <button
                              onClick={() => {
                                setVerifyingLogId(null);
                                setTamperedText('');
                              }}
                              className="text-rose-600 hover:underline font-bold text-[10px]"
                            >
                              Funga ×
                            </button>
                          </div>
                          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 font-mono text-[10px] text-slate-600">
                            {selectedLog.action} • {selectedLog.category}
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-500 uppercase block">Yaliyomo ya Logi (Edit hapa kughilibu):</label>
                          <textarea
                            value={tamperedText}
                            onChange={(e) => setTamperedText(e.target.value)}
                            rows={3}
                            className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-rose-500/10 font-mono leading-relaxed"
                          />
                        </div>

                        <div className="space-y-2 border-t border-slate-100 pt-3">
                          <div className="flex justify-between items-center text-[10px]">
                            <span>Sahihi Halisi (Original Hash):</span>
                            <span className="font-mono font-bold text-emerald-600">{originalHash}</span>
                          </div>
                          <div className="flex justify-between items-center text-[10px]">
                            <span>Sahihi ya Sasa (Current Hash):</span>
                            <span className={`font-mono font-bold ${isOk ? 'text-emerald-600' : 'text-rose-600 animate-pulse'}`}>{currentHash}</span>
                          </div>

                          <div className={`p-3 rounded-xl border flex items-start gap-2 ${
                            isOk
                              ? 'bg-emerald-50 border-emerald-100 text-emerald-950'
                              : 'bg-rose-50 border-rose-100 text-rose-950'
                          }`}>
                            <span className="text-xs">{isOk ? '🛡️' : '🚨'}</span>
                            <div className="space-y-0.5 text-[10px]">
                              <span className="font-extrabold uppercase tracking-wider">{isOk ? 'REKODI NI SALAMA' : 'ULINZI UMEVIUNJWA!'}</span>
                              <p className="leading-relaxed text-slate-500 font-sans font-medium">
                                {isOk
                                  ? 'Data haijafanyiwa ghiliba yoyote. Cryptographic hash inafanana kikamilifu na kitambulisho cha usalama.'
                                  : 'Udukuzi umegundulika! Kubadilika kwa herufi moja tu kumesababisha hash mpya kabisa inayotofautiana na sahihi kuu ya shamba.'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()
                )}
              </div>
            </div>

            {/* Right Column: Interactive Log Table */}
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-xs space-y-4">
                <div className="border-b border-slate-50 pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h3 className="font-extrabold text-slate-800 flex items-center gap-2 text-sm">
                      <Lock className="text-slate-800" size={16} />
                      <span>Logi za Usalama na Matukio ya Mfumo (Audit Trails)</span>
                    </h3>
                    <p className="text-xs text-slate-400">Orodha ya matukio yaliyorekodiwa shambani yenye muhuri mkuu wa wakati.</p>
                  </div>

                  {/* Filter tabs */}
                  <div className="flex flex-wrap gap-1 bg-slate-50 p-1 rounded-xl border border-slate-100">
                    {['ZOTE', 'SECURITY', 'IOT', 'SYSTEM', 'SMS'].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setAuditFilter(cat)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wider transition uppercase cursor-pointer ${
                          auditFilter === cat
                            ? 'bg-slate-800 text-white shadow-2xs'
                            : 'text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        {cat === 'ZOTE' ? 'ZOTE' : cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border border-slate-100 rounded-2xl overflow-hidden text-xs text-slate-600">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-100 text-[10px] uppercase tracking-wider">
                        <tr>
                          <th className="py-3 px-4">Muda / Tarehe</th>
                          <th className="py-3 px-4">Tukio</th>
                          <th className="py-3 px-4">Kipengele</th>
                          <th className="py-3 px-4">Maelezo Kamili</th>
                          <th className="py-3 px-4 text-center">Kitendo</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                        {auditLogs
                          .filter(log => auditFilter === 'ZOTE' || log.category === auditFilter)
                          .length === 0 ? (
                          <tr>
                            <td colSpan={5} className="text-center py-8 text-slate-400 text-[10px]">
                              Hakuna logi zilizopatikana kwa kichujio hiki.
                            </td>
                          </tr>
                        ) : (
                          auditLogs
                            .filter(log => auditFilter === 'ZOTE' || log.category === auditFilter)
                            .map((log) => (
                              <tr key={log.id} className="hover:bg-slate-50/50 transition">
                                <td className="py-3 px-4 text-slate-400 text-[9px] whitespace-nowrap">
                                  {new Date(log.timestamp).toLocaleString()}
                                </td>
                                <td className="py-3 px-4">
                                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                    log.category === 'SECURITY' ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                                    log.category === 'IOT' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                                    log.category === 'SMS' ? 'bg-purple-50 text-purple-700 border border-purple-100' :
                                    'bg-slate-50 text-slate-700 border border-slate-100'
                                  }`}>
                                    {log.action}
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-[9px] text-slate-500 font-bold">{log.category}</td>
                                <td className="py-3 px-4 text-slate-600 font-sans leading-relaxed text-[10px] max-w-[220px] truncate" title={log.details}>
                                  {log.details}
                                </td>
                                <td className="py-3 px-4 text-center">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setVerifyingLogId(log.id);
                                      setTamperedText(log.details);
                                    }}
                                    className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-[9px] font-bold border border-emerald-200 cursor-pointer transition whitespace-nowrap"
                                  >
                                    Kagua Hash
                                  </button>
                                </td>
                              </tr>
                            ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <span className="text-[10px] text-slate-400">Kumbukumbu salama: {auditLogs.length} zilizohifadhiwa.</span>
                  <button
                    onClick={() => {
                      if (confirm('Je, una uhakika unataka kufuta logi zote za usalama?')) {
                        setAuditLogs([]);
                        localStorage.removeItem('smart_irr_audit_logs');
                        alert('Logi zote zimefutwa!');
                      }
                    }}
                    className="text-[10px] font-bold text-rose-600 hover:underline"
                  >
                    Futa Logi Zote
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
