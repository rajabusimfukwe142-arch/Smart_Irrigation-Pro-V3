import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Crop } from '../types';
import { CROPS_DATA, TANZANIA_SEED_VARIETIES } from '../data';
import { getGrowthStageName } from '../utils';
import { 
  Play, 
  Pause, 
  Droplet, 
  CheckSquare, 
  TrendingUp, 
  AlertTriangle, 
  Calendar, 
  DollarSign, 
  Award, 
  ChevronRight, 
  Sparkles, 
  BookOpen, 
  ShieldAlert, 
  Scale, 
  RefreshCw,
  Info,
  Activity
} from 'lucide-react';
import { translations } from '../translations';

interface GrowthTrackerProps {
  crops: Crop[];
  selectedCropName: string;
  onSelectCrop: (cropName: string) => void;
  language: 'SW' | 'EN';
}

interface AgriculturalTask {
  id: string;
  taskSW: string;
  taskEN: string;
  impact: number; // bonus yield percentage
  category: 'fertilizer' | 'weed' | 'pest' | 'general';
}

const STAGES_TASKS: Record<number, AgriculturalTask[]> = {
  0: [ // Kupanda (Initial)
    { id: 'prep_soil', taskSW: 'Kutayarisha udongo vizuri kwa kuondoa mabaki na jembe la kina', taskEN: 'Prepare soil by removing previous debris and deep tilling', impact: 8, category: 'general' },
    { id: 'basal_fert', taskSW: 'Kuweka mbolea ya kupandishia yenye Phosphate (mfano: DAP au Minjingu)', taskEN: 'Apply phosphate-rich basal fertilizer (e.g., DAP or Minjingu Phosphate)', impact: 12, category: 'fertilizer' },
    { id: 'seed_spacing', taskSW: 'Kuhakikisha nafasi sahihi na kina cha kupanda mbegu kulingana na muongozo', taskEN: 'Observe certified seed spacing and depth guidelines during planting', impact: 8, category: 'general' },
    { id: 'first_watering', taskSW: 'Kumwagilia maji ya kutosha mara tu baada ya kupanda ili kuamsha mbegu kuota', taskEN: 'Perform robust first watering to activate seed germination', impact: 10, category: 'general' },
  ],
  1: [ // Kuota (Sprouting)
    { id: 'thinning', taskSW: 'Kupunguzia miche (Thinning) kuzuia msongamano na ushindani wa virutubisho', taskEN: 'Thin young sprouts to prevent overcrowding and nutrient competition', impact: 8, category: 'general' },
    { id: 'weed_control_1', taskSW: 'Kufanya palizi nyepesi ya kwanza kuondoa magugu machanga', taskEN: 'First light weeding to eliminate young competing weeds', impact: 10, category: 'weed' },
    { id: 'pest_inspection_1', taskSW: 'Kukagua uwepo wa wadudu waharibifu wa miche ya kwanza (mfano: cutworms)', taskEN: 'Inspect seedlings for early soil pests and cutworms', impact: 10, category: 'pest' },
    { id: 'moisture_check_1', taskSW: 'Kufuatilia unyevu wa udongo ili kuhakikisha rasilimali ya mizizi inaota', taskEN: 'Monitor soil moisture carefully to support early root formation', impact: 8, category: 'general' },
  ],
  2: [ // Ukuaji (Vegetative Growth)
    { id: 'top_dressing', taskSW: 'Kuweka mbolea ya kukuzia yenye Nitrogen (mfano: UREA au CAN)', taskEN: 'Apply nitrogen-rich top dressing fertilizer (e.g., UREA or CAN)', impact: 15, category: 'fertilizer' },
    { id: 'weeding_2', taskSW: 'Palizi ya pili ili kuhakikisha shamba ni safi kabisa kabla ya kuweka maua', taskEN: 'Second deep weeding to ensure a clean farm prior to flowering', impact: 10, category: 'weed' },
    { id: 'foliar_boost', taskSW: 'Kupulizia mbolea ya majani (Foliar Booster) kwa miche yenye upungufu wa virutubisho', taskEN: 'Apply micro-nutrient foliar booster spray for rapid vegetative establishment', impact: 8, category: 'fertilizer' },
    { id: 'stem_support', taskSW: 'Kuweka minyororo au miti ya kuegemeza mmea (kama ni nyanya au mboga za kupanda)', taskEN: 'Provide staking or support structures (essential for tomatoes/vines)', impact: 6, category: 'general' },
  ],
  3: [ // Maua (Flowering/Fruiting)
    { id: 'potassium_fert', taskSW: 'Kuweka mbolea ya Potassium (MOP) au mbolea yenye uwiano wa K kuongeza ukubwa wa zao', taskEN: 'Apply potassium-rich fertilizer (MOP) to boost flower strength and fruit size', impact: 12, category: 'fertilizer' },
    { id: 'fungicide_spray', taskSW: 'Kupulizia dawa salama ya kuzuia ukungu/kuvu (Fungicide) kuzuia kuoza kwa maua', taskEN: 'Apply protective organic/chemical fungicide against flower drop or blossom rot', impact: 10, category: 'pest' },
    { id: 'constant_moisture', taskSW: 'Kuhakikisha umwagiliaji thabiti na mara kwa mara ili kuzuia dhoruba ya ukame', taskEN: 'Maintain highly consistent soil moisture to prevent sudden flower abortion', impact: 12, category: 'general' },
  ],
  4: [ // Kuvuna (Harvesting)
    { id: 'reduce_water', taskSW: 'Kupunguza na kusitisha umwagiliaji taratibu siku 7-10 kabla ya kuvuna zao', taskEN: 'Gradually scale down and halt irrigation 7-10 days before final harvest', impact: 8, category: 'general' },
    { id: 'dry_prep', taskSW: 'Kutayarisha turubai safi za kuanikia na mifuko maalum ya ghalani (mifuko ya hermetic kama PICS)', taskEN: 'Prepare clean drying tarpaulins and hermetic storage units (PICS bags)', impact: 10, category: 'general' },
    { id: 'harvest_timing', taskSW: 'Kuvuna kwa wakati sahihi mapema asubuhi kuzuia kupoteza unyevu au kuharibika kwa zao', taskEN: 'Time harvest perfectly in the morning to prevent sun damage or field losses', impact: 10, category: 'general' },
  ],
};

interface StageThreat {
  nameSW: string;
  nameEN: string;
  symptomsSW: string;
  symptomsEN: string;
  controlSW: string;
  controlEN: string;
}

const STAGE_THREATS: Record<number, StageThreat[]> = {
  0: [
    {
      nameSW: 'Minyoo ya Ardhini & Kata miche (Cutworms)',
      nameEN: 'Cutworms & Soil Nematodes',
      symptomsSW: 'Miche michanga inakatwa shina lake karibu kabisa na ardhi wakati wa usiku.',
      symptomsEN: 'Young seedling stems chewed off near the soil surface overnight.',
      controlSW: 'Nyunyiza majivu ya jikoni kando ya mashina, au tumia dawa ya Lambda-Cyhalothrin kupulizia.',
      controlEN: 'Spread kitchen wood ash around seedling bases, or spray Lambda-Cyhalothrin.'
    }
  ],
  1: [
    {
      nameSW: 'Funza Katili wa Mahindi / Kiwavi Jeshi (Fall Armyworm)',
      nameEN: 'Fall Armyworm Infestation',
      symptomsSW: 'Majani madogo yanakuwa na mashimo yasiyo na mpangilio na unga wa kahawia katikati.',
      symptomsEN: 'Irregular holes on young leaves with sawdust-like waste inside the whorls.',
      controlSW: 'Nyunyiza maji ya dondoo ya majani ya Muarobaini (Neem), au dawa zilizosajiliwa kama Belt au Duduthrin.',
      controlEN: 'Apply organic Neem oil extract, or spray approved biocides like Belt or Duduthrin.'
    }
  ],
  2: [
    {
      nameSW: 'Mnyofoo wa Majani na Koga (Foliar Blight & Rust)',
      nameEN: 'Foliar Blight & Rust Diseases',
      symptomsSW: 'Madoa ya njano au ya kijivu yanatokea na kutanuka kwenye majani hadi yanakauka mapema.',
      symptomsEN: 'Grayish-brown elongated lesions on leaves, leading to premature leaf drying and browning.',
      controlSW: 'Kupogoa majani ya chini ili kupitisha hewa. Kupulizia Copper Fungicides mapema asubuhi.',
      controlEN: 'Prune congested lower leaves for air circulation. Spray Copper-based fungicides.'
    }
  ],
  3: [
    {
      nameSW: 'Uozo wa Kitako cha Tunda (Blossom End Rot / Borers)',
      nameEN: 'Blossom End Rot & Pod Borers',
      symptomsSW: 'Kitako cha chini cha matunda kinakuwa cheusi, laini na kinaanza kuoza; au tunda lina tobo la funza.',
      symptomsEN: 'Black sunken leathery spot at the fruit bottom; or tiny worm holes on developing pods.',
      controlSW: 'Weka mbolea ya Calcium Nitrate, hakikisha umwagiliaji ni thabiti kabisa na usiache ardhi ikauke.',
      controlEN: 'Apply Calcium Nitrate fertilizer, avoid soil water stress, and spray organic extracts.'
    }
  ],
  4: [
    {
      nameSW: 'Kuvu Hatari ya Aflatoxin & Vidudu vya Ghalani (Weevils)',
      nameEN: 'Aflatoxin Contamination & Storage Weevils',
      symptomsSW: 'Kuvu ya kijivu shambani au nafaka kuliwa na kuacha vumbi jepesi ndani ya gunia.',
      symptomsEN: 'Gray powdery mold on harvested cobs/pods, and tiny boreholes in stored grains.',
      controlSW: 'Anika mazao juu ya turubai safi, hifadhi zikiwa zimekauka vizuri kwenye mifuko ya hermetic (PICS).',
      controlEN: 'Dry grains thoroughly on clean tarpaulins, and store in airtight hermetic PICS bags.'
    }
  ]
};

interface CropEconomicData {
  unitSW: string;
  unitEN: string;
  pricePerUnit: number; // in TZS
  avgYieldPerAcre: number; // typical quantity per acre with standard farming
}

const CROP_ECONOMICS: Record<string, CropEconomicData> = {
  'mahindi': { unitSW: 'Magunia (90kg)', unitEN: 'Bags (90kg)', pricePerUnit: 65000, avgYieldPerAcre: 22 },
  'mpunga': { unitSW: 'Magunia (100kg)', unitEN: 'Bags (100kg)', pricePerUnit: 145000, avgYieldPerAcre: 28 },
  'nyanya': { unitSW: 'Matenga (Crates)', unitEN: 'Crates', pricePerUnit: 48000, avgYieldPerAcre: 220 },
  'vitunguu': { unitSW: 'Magunia ya Wavu', unitEN: 'Net Bags', pricePerUnit: 135000, avgYieldPerAcre: 80 },
  'parachichi': { unitSW: 'Kilo (kg)', unitEN: 'Kilograms (kg)', pricePerUnit: 3500, avgYieldPerAcre: 4500 },
  'alizeti': { unitSW: 'Magunia (70kg)', unitEN: 'Bags (70kg)', pricePerUnit: 58000, avgYieldPerAcre: 14 },
  'viazi_mviringo': { unitSW: 'Magunia ya Lumbesa', unitEN: 'Bags', pricePerUnit: 75000, avgYieldPerAcre: 65 },
  'maharage': { unitSW: 'Magunia (100kg)', unitEN: 'Bags (100kg)', pricePerUnit: 240000, avgYieldPerAcre: 11 },
  'muhogo': { unitSW: 'Tani', unitEN: 'Tons', pricePerUnit: 320000, avgYieldPerAcre: 8 },
};

const DEFAULT_ECONOMIC_DATA: CropEconomicData = {
  unitSW: 'Kilo (kg)',
  unitEN: 'Kilograms (kg)',
  pricePerUnit: 3500,
  avgYieldPerAcre: 2000
};

export const GrowthTracker: React.FC<GrowthTrackerProps> = ({
  crops,
  selectedCropName,
  onSelectCrop,
  language,
}) => {
  const [simulatedDays, setSimulatedDays] = useState<number>(0);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});
  
  // Timeline preview overrides. If null, we show the stage corresponding to simulatedDays.
  const [previewStageIndex, setPreviewStageIndex] = useState<number | null>(null);

  // Extra calculator settings for farming potential ("Tija")
  const [fertilizerQuality, setFertilizerQuality] = useState<'standard' | 'premium' | 'none'>('standard');
  const [pestProtection, setPestProtection] = useState<'high' | 'basic' | 'none'>('basic');
  const [acreageOverride, setAcreageOverride] = useState<number>(0); // 0 means use crop's actual area

  const t = translations[language];

  // Sync selected crop
  const currentCrop = crops.find(
    (c) => c.cropName.toLowerCase() === selectedCropName.toLowerCase()
  ) || crops[0];

  useEffect(() => {
    if (currentCrop) {
      setSimulatedDays(currentCrop.daysAfterPlanting);
      // Reset preview override when selecting a new crop
      setPreviewStageIndex(null);
    }
  }, [currentCrop]);

  // Simulation timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSimulating && currentCrop) {
      const cropConfig = CROPS_DATA[currentCrop.cropName.toLowerCase()];
      const maxDays = cropConfig ? cropConfig.days_to_maturity : 90;

      interval = setInterval(() => {
        setSimulatedDays((prev) => {
          if (prev >= maxDays) {
            setIsSimulating(false);
            return prev;
          }
          return prev + 1;
        });
      }, 350);
    }
    return () => clearInterval(interval);
  }, [isSimulating, currentCrop]);

  if (!currentCrop) {
    return (
      <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center max-w-md mx-auto shadow-xs">
        <h3 className="text-lg font-bold text-slate-850">
          {language === 'SW' ? 'Hakuna Mazao Yaliyosajiliwa' : 'No Crops Registered'}
        </h3>
        <p className="text-slate-500 text-sm mt-2 leading-relaxed">
          {language === 'SW' ? 'Tafadhali ongeza zao kwenye kichupo cha Mazao kwanza ili kuona tracker.' : 'Please add a crop in the Crops tab first to enable growth tracking.'}
        </p>
      </div>
    );
  }

  const cropConfig = CROPS_DATA[currentCrop.cropName.toLowerCase()];
  const maxDays = cropConfig ? cropConfig.days_to_maturity : 90;
  const progressPercent = Math.min(100, Math.round((simulatedDays / maxDays) * 100));
  
  // Compute active stage based on simulatedDays
  const activeStage = getGrowthStageName(currentCrop.cropName, simulatedDays);
  
  // Currently displayed stage (either hovered/clicked preview, or active stage)
  const currentStageIndex = previewStageIndex !== null ? previewStageIndex : activeStage.index;

  // Circular progress math
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  // Stages structural config
  const STAGES_DESC = [
    { key: 0, labelSW: 'Mwanzo', labelEN: 'Initial', icon: '🌱', titleSW: '🌱 Kupanda (Siku za Kwanza)', titleEN: '🌱 Planting (Initial Phase)', rangeSW: 'Siku 1 hadi 20%', rangeEN: 'Day 1 to 20%' },
    { key: 1, labelSW: 'Kuota', labelEN: 'Sprouting', icon: '🌿', titleSW: '🌿 Chipua / Kuota', titleEN: '🌿 Sprouting (Development)', rangeSW: '20% hadi 45% ya maisha', rangeEN: '20% to 45% of lifespan' },
    { key: 2, labelSW: 'Ukuaji', labelEN: 'Vegetative', icon: '🌻', titleSW: '🌻 Ukuaji wa Shina & Majani', titleEN: '🌻 Vegetative (Mid-Season)', rangeSW: '45% hadi 65% ya maisha', rangeEN: '45% to 65% of lifespan' },
    { key: 3, labelSW: 'Maua', labelEN: 'Flowering', icon: '🌸', titleSW: '🌸 Kuweka Maua & Matunda', titleEN: '🌸 Flowering & Fruit Setting', rangeSW: '65% hadi 85% ya maisha', rangeEN: '65% to 85% of lifespan' },
    { key: 4, labelSW: 'Kuvuna', labelEN: 'Harvest', icon: '🌾', titleSW: '🌾 Uvunaji na Uhifadhi Bora', titleEN: '🌾 Harvesting & Storage', rangeSW: '85% hadi 100% ya kukomaa', rangeEN: '85% to 100% mature' },
  ];

  // Irrigation advice builder
  const getWaterAdvice = (stageIdx: number) => {
    const adviceSW = [
      'Nyunyizia Lita 20-30 kwa mita ya mraba mwezi wa kwanza. Nyunyiza asubuhi kabla ya jua kali.',
      'Lita 30-40 kwa mwezi. Mfumo wa mizizi unajijenga; epuka maji kukwama karibu na shina.',
      'Lita 40-50 kwa mwezi. Hatua muhimu sana ya majani kujitanua; umwagiliaji lazima uwe thabiti.',
      'Lita 55-65 kwa mwezi. Uhitaji wa maji upo kiwango cha juu sana. Udongo ukikauka maua yataanguka.',
      'Punguza umwagiliaji kwa 50% katika wiki mbili za mwisho kabla ya kuvuna ili zao likauke vizuri.',
    ];
    const adviceEN = [
      '20-30 Liters per square meter for the first month. Irrigate early in the morning.',
      '30-40 Liters per month. Root systems are establishing; prevent soggy soil log around stems.',
      '40-50 Liters per month. Critical foliage growth; make sure irrigation aligns with Kc factors.',
      '55-65 Liters per month. Peak water demand. High dry stress triggers flower drop and aborted pods.',
      'Reduce watering by 50% in the final two weeks prior to harvest to allow correct drying.',
    ];
    return language === 'SW' ? (adviceSW[stageIdx] || 'Mwagilia kulingana na muongozo.') : (adviceEN[stageIdx] || 'Water based on moisture telemetry.');
  };

  // Toggle task completion
  const handleToggleTask = (taskId: string) => {
    setCompletedTasks(prev => ({
      ...prev,
      [taskId]: !prev[taskId]
    }));
  };

  // PRODUCTIVE TIJA CALCULATOR: Comprehensive agronomic logic
  const calculateDynamicYield = () => {
    let yieldScore = 55; // default base starting percentage

    // 1. Water telemetry influence
    const moisture = currentCrop.moisture ?? 55;
    const threshold = currentCrop.moistureThreshold || 40;
    if (moisture < threshold) {
      const deficit = threshold - moisture;
      yieldScore -= Math.min(25, deficit * 1.5); // penalty for dry stress
    } else if (moisture > 85) {
      yieldScore -= Math.min(15, (moisture - 85) * 1.0); // penalty for overwatering/root rot
    } else {
      yieldScore += 10; // optimal moisture bonus
    }

    // 2. TOSCI certified seed booster
    const varietyLower = currentCrop.variety.toLowerCase();
    const isLocal = varietyLower.includes('kienyeji') || varietyLower.includes('local') || varietyLower.includes('kawaida');
    if (isLocal) {
      yieldScore -= 10;
    } else {
      yieldScore += 12; // certified seed bonus
    }

    // 3. User tasks checklist completed percentage
    const allStageTasks = Object.values(STAGES_TASKS).flat();
    const completedCount = allStageTasks.filter(t => completedTasks[t.id]).length;
    const taskBonus = completedCount * 3.5; // Up to ~50% bonus if all tasks completed!
    yieldScore += taskBonus;

    // 4. Inputs parameters boosters
    if (fertilizerQuality === 'premium') yieldScore += 10;
    else if (fertilizerQuality === 'none') yieldScore -= 15;

    if (pestProtection === 'high') yieldScore += 8;
    else if (pestProtection === 'none') yieldScore -= 12;

    return Math.max(10, Math.min(100, Math.round(yieldScore)));
  };

  // Convert yield percentage into estimated metric bags/kg & Swahili TZS value
  const getProductiveTijaOutput = () => {
    const cropKey = currentCrop.cropName.toLowerCase();
    const econ = CROP_ECONOMICS[cropKey] || DEFAULT_ECONOMIC_DATA;
    
    const actualAcreage = acreageOverride > 0 ? acreageOverride : (currentCrop.areaHa || 1.5);
    const scoreFraction = calculateDynamicYield() / 100;
    
    // Total potential output = (average capacity * acres) * efficiency score
    const totalOutput = Math.round((econ.avgYieldPerAcre * actualAcreage) * scoreFraction);
    const totalRevenue = totalOutput * econ.pricePerUnit;

    return {
      outputAmount: totalOutput,
      unit: language === 'SW' ? econ.unitSW : econ.unitEN,
      revenueTzs: totalRevenue,
      acreage: actualAcreage,
      pricePerUnit: econ.pricePerUnit
    };
  };

  const tijaResults = getProductiveTijaOutput();
  const currentStageDetails = STAGES_DESC[currentStageIndex];
  const currentStageTasks = STAGES_TASKS[currentStageIndex] || [];
  const currentStageThreats = STAGE_THREATS[currentStageIndex] || [];

  const cropSwahiliName = cropConfig?.swahili || currentCrop.cropName;
  const cropDisplayName = language === 'SW' ? cropSwahiliName : (currentCrop.cropName.charAt(0).toUpperCase() + currentCrop.cropName.slice(1));

  return (
    <div className="space-y-6" id="growth-tracker-section">
      
      {/* PROFESSIONAL TITLE BAR */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-black text-slate-850 tracking-tight">
              🌾 {language === 'SW' ? 'Ufuatiliaji Maendeleo ya Mazao' : 'Crop Growth & Tija Tracker'}
            </h2>
            <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full border border-emerald-200 uppercase">
              TOSCI Verified
            </span>
          </div>
          <p className="text-slate-500 text-sm mt-0.5">
            {language === 'SW' 
              ? 'Pima ukuaji wa mmea, kagua miongozo ya umwagiliaji, na ukokotoe makadirio ya fedha na mavuno shambani.' 
              : 'Track crop lifespan phases, log essential agronomic tasks, and simulate overall yield productivity.'}
          </p>
        </div>

        {/* Play/Pause active simulation banner */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsSimulating(!isSimulating)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer ${
              isSimulating
                ? 'bg-amber-500 text-white animate-pulse'
                : 'bg-slate-800 text-white hover:bg-slate-900'
            }`}
          >
            {isSimulating ? <Pause size={13} /> : <Play size={13} />}
            <span>
              {isSimulating 
                ? (language === 'SW' ? 'Simamisha Simulizi' : 'Pause Simulation') 
                : (language === 'SW' ? 'Anza Simulizi' : 'Run Simulation')}
            </span>
          </button>
          
          <button
            onClick={() => {
              setSimulatedDays(currentCrop.daysAfterPlanting);
              setIsSimulating(false);
              setPreviewStageIndex(null);
            }}
            title={language === 'SW' ? 'Rudisha Siku Halisi' : 'Reset to Actual'}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition cursor-pointer"
          >
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {/* SELECT CROP INPUT BAR */}
      <div className="flex flex-col md:flex-row items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
        <div className="flex items-center gap-2 md:w-1/4 shrink-0">
          <BookOpen size={16} className="text-emerald-600" />
          <label className="text-xs font-black text-slate-700 uppercase tracking-wider">{t.gt_select_crop}</label>
        </div>
        <select
          value={currentCrop.cropName}
          onChange={(e) => {
            onSelectCrop(e.target.value);
            setPreviewStageIndex(null);
          }}
          className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-850 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
        >
          {crops.map((c) => {
            const config = CROPS_DATA[c.cropName.toLowerCase()];
            const optName = language === 'SW' ? (config?.swahili || c.cropName) : (c.cropName.charAt(0).toUpperCase() + c.cropName.slice(1));
            return (
              <option key={c.id} value={c.cropName}>
                {optName.toUpperCase()} ({c.variety}) — {language === 'SW' ? 'Eneo:' : 'Acreage:'} {c.areaHa || 1.5} {language === 'SW' ? 'Ekari' : 'Acres'}
              </option>
            );
          })}
        </select>
      </div>

      {/* INTERACTIVE 5-STEP ROADMAP TIMELINE */}
      <div className="bg-white border border-slate-100 rounded-2xl p-4 sm:p-6 shadow-xs">
        <div className="flex justify-between items-center mb-4">
          <span className="text-xs font-black text-slate-450 uppercase tracking-widest flex items-center gap-1.5">
            <Calendar size={13} className="text-emerald-600" />
            {language === 'SW' ? 'Mstari wa Muda wa Ukuaji (Interactive Roadmap)' : 'Interactive Growth Timeline'}
          </span>
          {previewStageIndex !== null && (
            <button
              onClick={() => setPreviewStageIndex(null)}
              className="text-[10px] bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 font-bold px-2 py-0.5 rounded-full animate-bounce transition flex items-center gap-1 cursor-pointer"
            >
              <Info size={10} />
              {language === 'SW' ? 'Rudisha Siku Halisi' : 'Sync to Active Day'}
            </button>
          )}
        </div>

        {/* Step Nodes container */}
        <div className="relative grid grid-cols-5 gap-2 items-center">
          {/* Background connectors line */}
          <div className="absolute left-[10%] right-[10%] top-6 h-1 bg-slate-100 -z-10 rounded-full">
            <div 
              className="h-full bg-emerald-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>

          {STAGES_DESC.map((node) => {
            const isCompleted = activeStage.index > node.key;
            const isActiveSimulated = activeStage.index === node.key;
            const isCurrentlyInspected = currentStageIndex === node.key;
            
            return (
              <button
                key={node.key}
                onClick={() => setPreviewStageIndex(node.key)}
                className="flex flex-col items-center text-center space-y-2 cursor-pointer focus:outline-none group relative"
              >
                {/* Node Ring/Dot */}
                <div 
                  className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-black transition-all duration-300 relative border-2 ${
                    isCurrentlyInspected
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-lg scale-110 ring-4 ring-emerald-50'
                      : isActiveSimulated
                      ? 'bg-emerald-500 text-white border-emerald-400 shadow-md scale-105'
                      : isCompleted
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200'
                      : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300 hover:text-slate-700'
                  }`}
                >
                  <span>{node.icon}</span>
                  
                  {/* Status Indicator check dot */}
                  {isCompleted && (
                    <span className="absolute -top-1 -right-1 bg-emerald-500 text-white rounded-full p-0.5 text-[6px]">
                      ✔️
                    </span>
                  )}
                  {isActiveSimulated && (
                    <span className="absolute -top-1 -right-1 bg-amber-500 w-2.5 h-2.5 rounded-full animate-ping"></span>
                  )}
                </div>

                {/* Labels */}
                <span className={`text-[10px] sm:text-xs font-black block leading-none transition-colors ${
                  isCurrentlyInspected ? 'text-emerald-700 font-extrabold' : 'text-slate-600'
                }`}>
                  {language === 'SW' ? node.labelSW : node.labelEN}
                </span>

                <span className="hidden sm:block text-[8px] text-slate-400 font-mono tracking-tighter">
                  {language === 'SW' ? node.rangeSW : node.rangeEN}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* CORE CONTENT LAYOUT: TWO COLS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN (5 COLS): GAUGE AND STAGE THREATS */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* CIRCULAR GAUGE CARD */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col items-center justify-center text-center space-y-4">
            <h3 className="font-black text-xs text-slate-450 uppercase tracking-widest flex items-center gap-1.5">
              <Activity size={13} className="text-emerald-600" />
              {language === 'SW' ? 'Kukomaa na Maendeleo' : 'Lifespan Maturity Index'}
            </h3>

            <div className="relative flex items-center justify-center w-48 h-48">
              <svg className="w-full h-full -rotate-90">
                {/* Background circle */}
                <circle
                  cx="96"
                  cy="96"
                  r={radius}
                  className="stroke-slate-100 fill-none"
                  strokeWidth="10"
                />
                {/* Foreground progress circle */}
                <circle
                  cx="96"
                  cy="96"
                  r={radius}
                  className="stroke-emerald-600 fill-none transition-all duration-300"
                  strokeWidth="12"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center space-y-1">
                <span className="text-4xl filter drop-shadow-sm">{cropConfig?.icon || '🌱'}</span>
                <span className="text-2xl font-black text-slate-800 font-mono tracking-tight">{progressPercent}%</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-black">
                  {language === 'SW' ? 'Maturity' : 'Maturity'}
                </span>
              </div>
            </div>

            <div className="text-center w-full">
              <p className="text-xs font-black text-slate-500 uppercase tracking-wider">
                {language === 'SW' ? 'Siku Halisi Zilizosajiliwa:' : 'Actual Days Since Planting:'}
                <span className="font-mono text-emerald-700 ml-1 bg-emerald-50 px-2 py-0.5 rounded text-xs font-bold">
                  {language === 'SW' ? `Siku ${currentCrop.daysAfterPlanting}` : `${currentCrop.daysAfterPlanting} Days`}
                </span>
              </p>
              
              {/* Slider for quick manual overrides */}
              <div className="mt-4 bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-2">
                <div className="flex justify-between items-center text-[10px] font-mono font-bold text-slate-500">
                  <span>{language === 'SW' ? 'Simulizi ya Siku' : 'Simulate Days'}</span>
                  <span>{language === 'SW' ? `Siku ${simulatedDays} kati ya ${maxDays}` : `Day ${simulatedDays} / ${maxDays}`}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={maxDays}
                  value={simulatedDays}
                  onChange={(e) => {
                    setSimulatedDays(parseInt(e.target.value));
                    setIsSimulating(false);
                  }}
                  className="w-full accent-emerald-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* DISEASES AND PESTS ALERTS FOR THIS STAGE */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-4">
            <h3 className="font-black text-xs text-slate-450 uppercase tracking-widest flex items-center gap-1.5">
              <ShieldAlert size={14} className="text-amber-500" />
              {language === 'SW' ? `Magonjwa & Wadudu: Hatua ya ${STAGES_DESC[currentStageIndex].labelSW}` : `Diseases & Threats: ${STAGES_DESC[currentStageIndex].labelEN}`}
            </h3>

            {currentStageThreats.length === 0 ? (
              <p className="text-xs text-slate-400">
                {language === 'SW' ? 'Hakuna tishio kuu linalofahamika katika hatua hii.' : 'No major known biological threats for this phase.'}
              </p>
            ) : (
              <div className="space-y-4">
                {currentStageThreats.map((threat, index) => (
                  <div key={index} className="bg-red-50/50 border border-red-100 rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle size={15} className="text-red-500 shrink-0" />
                      <h4 className="text-xs font-black text-red-950 uppercase tracking-tight">
                        {language === 'SW' ? threat.nameSW : threat.nameEN}
                      </h4>
                    </div>

                    <div className="text-xs text-slate-700 leading-relaxed space-y-1">
                      <p>
                        <strong className="text-slate-800">{language === 'SW' ? 'Dalili: ' : 'Symptoms: '}</strong>
                        {language === 'SW' ? threat.symptomsSW : threat.symptomsEN}
                      </p>
                      <p className="text-emerald-950 bg-emerald-50/70 p-2.5 rounded-lg border border-emerald-100/30 mt-1">
                        <strong className="text-emerald-900 font-bold">{language === 'SW' ? '🛡️ Udhibiti na Tiba: ' : '🛡️ Organic & Biocide Solutions: '}</strong>
                        {language === 'SW' ? threat.controlSW : threat.controlEN}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN (7 COLS): ACTIVE CHECKLIST AND "MKOMBOZI" FORECASTER */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* PREVIEW CONTAINER HEADER */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-5">
            <div className="flex justify-between items-center border-b border-slate-50 pb-3">
              <div className="space-y-0.5">
                <span className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded font-extrabold uppercase font-mono">
                  {previewStageIndex !== null ? (language === 'SW' ? 'Maelezo ya Kupitia' : 'Preview Inspection') : (language === 'SW' ? 'Hatua Halisi' : 'Live Stage Info')}
                </span>
                <h3 className="text-base font-black text-slate-850">
                  {language === 'SW' ? currentStageDetails.titleSW : currentStageDetails.titleEN}
                </h3>
              </div>

              {/* Dynamic Coefficient Kc visualization */}
              <div className="text-right">
                <span className="text-[10px] text-slate-400 font-bold block uppercase">{language === 'SW' ? 'Unyevu/Maji Kc' : 'Kc Coefficient'}</span>
                <span className="text-sm font-black text-emerald-700 font-mono">
                  Kc = {simulatedDays < 0.2 * maxDays
                    ? cropConfig?.kc.mwanzo
                    : simulatedDays < 0.7 * maxDays
                    ? cropConfig?.kc.katikati
                    : cropConfig?.kc.mwisho}
                </span>
              </div>
            </div>

            {/* Stage description text */}
            <div className="bg-emerald-50/50 border border-emerald-100/30 rounded-xl p-4 flex gap-3 items-start">
              <div className="p-2 bg-emerald-100/50 text-emerald-800 rounded-lg shrink-0 mt-0.5">
                <Droplet size={16} />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-black text-emerald-950 uppercase tracking-tight">
                  {language === 'SW' ? 'Miongozo ya Umwagiliaji ya Hatua Hii' : 'Daily Stage Irrigation Guidelines'}
                </h4>
                <p className="text-xs text-emerald-900 leading-relaxed">
                  {getWaterAdvice(currentStageIndex)}
                </p>
              </div>
            </div>

            {/* ACTIONABLE CHECKLISTS */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-slate-450 uppercase tracking-widest flex items-center gap-1.5">
                <CheckSquare size={14} className="text-emerald-600" />
                {language === 'SW' ? `Kazi za Kufanya (Tasks to complete - Pata Bonus ya Tija)` : `Checklist for this Stage (Complete for Yield Boost)`}
              </h4>

              <div className="grid grid-cols-1 gap-2.5">
                {currentStageTasks.map((task) => {
                  const isDone = !!completedTasks[task.id];
                  return (
                    <button
                      key={task.id}
                      onClick={() => handleToggleTask(task.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${
                        isDone
                          ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950 shadow-2xs'
                          : 'bg-white hover:bg-slate-50 border-slate-150 text-slate-700'
                      }`}
                    >
                      {/* Checkbox circle */}
                      <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 transition-all border ${
                        isDone 
                          ? 'bg-emerald-600 border-emerald-500 text-white' 
                          : 'border-slate-300 bg-white'
                      }`}>
                        {isDone && <span className="text-[10px] font-black">✓</span>}
                      </div>

                      <div className="flex-1 space-y-1">
                        <p className={`text-xs font-bold leading-relaxed ${isDone ? 'line-through text-slate-500' : 'text-slate-800'}`}>
                          {language === 'SW' ? task.taskSW : task.taskEN}
                        </p>
                        
                        <div className="flex items-center gap-2">
                          <span className="text-[8px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 font-mono">
                            {task.category}
                          </span>
                          <span className="text-[8px] font-extrabold text-emerald-600 font-mono">
                            +{task.impact}% {language === 'SW' ? 'Tija' : 'Yield Potential'}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {/* "MKOMBOZI" YIELD FORECASTER & ECONOMIC TIJA CARD */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 rounded-2xl p-6 text-white shadow-lg border border-slate-800 space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3 opacity-15">
              <Scale size={140} className="text-emerald-400" />
            </div>

            <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <span className="px-2 py-0.5 bg-emerald-500 text-slate-900 text-[9px] font-black uppercase rounded">
                  📈 Mkombozi Analytics
                </span>
                <h3 className="text-lg font-black tracking-tight mt-1">
                  {language === 'SW' ? 'Kadiria Tija ya Shamba Lako' : 'Interactive Farm Yield & Revenue Calculator'}
                </h3>
              </div>
              
              {/* Score badge */}
              <div className="text-right">
                <span className="text-[10px] text-slate-400 font-bold block uppercase">{language === 'SW' ? 'Ufanisi wa Shamba' : 'Yield Score'}</span>
                <span className={`text-xl font-black font-mono ${
                  calculateDynamicYield() > 80 ? 'text-emerald-400' : calculateDynamicYield() > 50 ? 'text-amber-400' : 'text-red-400'
                }`}>
                  {calculateDynamicYield()}%
                </span>
              </div>
            </div>

            {/* Inputs grid for simulation */}
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white/5 p-4 rounded-xl border border-white/10 text-xs">
              
              {/* Acreage override */}
              <div className="space-y-1.5">
                <label className="text-slate-400 font-bold uppercase tracking-wider block text-[9px]">
                  {language === 'SW' ? 'Ukubwa wa Eneo (Ekari)' : 'Acreage Input (Acres)'}
                </label>
                <div className="flex items-center gap-1.5">
                  <input 
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="50"
                    value={acreageOverride || currentCrop.areaHa || 1.5}
                    onChange={(e) => setAcreageOverride(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-white font-mono font-bold focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Fertilizer Choice */}
              <div className="space-y-1.5">
                <label className="text-slate-400 font-bold uppercase tracking-wider block text-[9px]">
                  {language === 'SW' ? 'Kiwango cha Mbolea' : 'Fertilizer Quality'}
                </label>
                <select
                  value={fertilizerQuality}
                  onChange={(e) => setFertilizerQuality(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-white font-semibold focus:outline-none focus:border-emerald-500"
                >
                  <option value="premium">💎 Premium (Basal+Top)</option>
                  <option value="standard">🌱 Standard (Basic Urea)</option>
                  <option value="none">❌ Hakuna (No Fertilizer)</option>
                </select>
              </div>

              {/* Pest Protection Choice */}
              <div className="space-y-1.5">
                <label className="text-slate-400 font-bold uppercase tracking-wider block text-[9px]">
                  {language === 'SW' ? 'Ulinzi wa Magonjwa' : 'Pest Protection'}
                </label>
                <select
                  value={pestProtection}
                  onChange={(e) => setPestProtection(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-white font-semibold focus:outline-none focus:border-emerald-500"
                >
                  <option value="high">🛡️ Advanced (IPM Spraying)</option>
                  <option value="basic">🐛 Basic (Manual/Neem)</option>
                  <option value="none">❌ Hakuna (No Protection)</option>
                </select>
              </div>

            </div>

            {/* RESULTS METRICS GRID */}
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              
              {/* Output metric amount */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
                <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
                  <TrendingUp size={24} />
                </div>
                <div className="space-y-0.5">
                  <span className="text-[9px] text-slate-400 uppercase tracking-widest font-black block">
                    {language === 'SW' ? 'Mavuno Yanayotarajiwa' : 'Expected Final Output'}
                  </span>
                  <span className="text-lg font-black font-mono text-emerald-400">
                    {tijaResults.outputAmount} {tijaResults.unit}
                  </span>
                  <span className="text-[10px] text-slate-500 block leading-none">
                    {language === 'SW' ? `Wastani wa Shamba hili la Ekari ${tijaResults.acreage}` : `Total for ${tijaResults.acreage} Acres`}
                  </span>
                </div>
              </div>

              {/* Estimated financial revenue in TZS */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
                <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl">
                  <DollarSign size={24} />
                </div>
                <div className="space-y-0.5">
                  <span className="text-[9px] text-slate-400 uppercase tracking-widest font-black block">
                    {language === 'SW' ? 'Makadirio ya Fedha (TZS)' : 'Estimated Market Value (TZS)'}
                  </span>
                  <span className="text-lg font-black font-mono text-amber-400">
                    {tijaResults.revenueTzs.toLocaleString('en-US')} TZS
                  </span>
                  <span className="text-[10px] text-slate-500 block leading-none">
                    {language === 'SW' ? `Bei ya soko: ~${tijaResults.pricePerUnit.toLocaleString('en-US')} / ${tijaResults.unit}` : `Market: ~${tijaResults.pricePerUnit.toLocaleString('en-US')} / unit`}
                  </span>
                </div>
              </div>

            </div>

            {/* Advice Footer */}
            <p className="relative z-10 text-[10px] text-slate-400 font-medium leading-relaxed bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
              💡 {language === 'SW' 
                ? 'Kukamilisha kazi zote kwenye jedwali la muongozo na kuweka mbolea ya Premium hukuhakikishia kufikia hadi 100% ya tija na kipato chako shambani.'
                : 'Completing all stage-specific tasks and implementing recommended premium treatments safeguards crop wellness and maximizes commercial profitability.'}
            </p>

          </div>

          {/* SEED RECOMMENDATIONS BOX */}
          {TANZANIA_SEED_VARIETIES[currentCrop.cropName.toLowerCase()] && (
            <div className="bg-slate-50 rounded-2xl p-5 space-y-3 border border-slate-100">
              <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Award size={14} className="text-amber-500" />
                {language === 'SW' ? `Mbegu Bora Zinazopendekezwa na TOSCI kwa ${cropDisplayName}:` : `Certified TOSCI Seed Varieties Recommended for ${cropDisplayName}:`}
              </h4>
              <div className="flex flex-wrap gap-2">
                {TANZANIA_SEED_VARIETIES[currentCrop.cropName.toLowerCase()].map((seed) => {
                  const isUsed = currentCrop.variety.toLowerCase().trim() === seed.toLowerCase().trim();
                  return (
                    <span
                      key={seed}
                      className={`text-xs px-2.5 py-1 rounded-xl font-bold border transition ${
                        isUsed
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {seed} {isUsed && '⭐'}
                    </span>
                  );
                })}
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                {language === 'SW' 
                  ? '*Kutumia mbegu zilizothibitishwa na TOSCI inakuhakikishia mmea thabiti unaostahimili magonjwa na kutoa tija bora ya ziada ya 15-20%.'
                  : '*Using official TOSCI certified varieties provides strong plant vigor, disease resistance, and guarantees a 15-20% boost in overall yield potential.'}
              </p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
