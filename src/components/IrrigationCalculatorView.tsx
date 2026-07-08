import React, { useState } from 'react';
import { Crop, WeatherData, Farmer } from '../types';
import { calculateIrrigationRequirement } from '../utils';
import { CROPS_DATA } from '../data';
import { 
  RefreshCw, 
  Compass, 
  Waves, 
  Info, 
  DollarSign, 
  ChevronDown, 
  ChevronUp, 
  Sun, 
  Zap, 
  Fuel 
} from 'lucide-react';
import { translations } from '../translations';

interface CropRoiCalculatorProps {
  crop: Crop;
  grossIrrigationLiters: number;
  language: 'SW' | 'EN';
}

const CropRoiCalculator: React.FC<CropRoiCalculatorProps> = ({ crop, grossIrrigationLiters, language }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [pumpType, setPumpType] = useState<'solar' | 'electric' | 'diesel'>('solar');
  const [sellingPrice, setSellingPrice] = useState<number>(85000); // TZS per bag
  const [expectedYieldPerAcre, setExpectedYieldPerAcre] = useState<number>(20); // bags
  const otherExpenses = 300000; // TZS per acre (fertilizer, labor, etc)

  // Pump operational cost per 1,000 Liters
  const pumpCostMultiplier = {
    solar: 0,
    electric: 350, // 350 TZS per 1000L
    diesel: 1200 // 1200 TZS per 1000L (fuel price and wear)
  };

  const area = crop.areaHa || 1.0;
  
  // Total projected water for 1 month of irrigation phase (liters)
  const monthlyWaterNeeded = grossIrrigationLiters * 30; 
  const pumpingCost = (monthlyWaterNeeded / 1000) * pumpCostMultiplier[pumpType];
  
  const totalYieldBags = Math.round(expectedYieldPerAcre * area);
  const grossIncome = totalYieldBags * sellingPrice;
  const otherExpensesTotal = otherExpenses * area;
  const totalExpenses = pumpingCost + otherExpensesTotal;
  const netProfit = grossIncome - totalExpenses;
  const roiPercent = totalExpenses > 0 ? Math.round((netProfit / totalExpenses) * 100) : 100;

  return (
    <div className="border border-slate-100 rounded-xl bg-slate-50/50 overflow-hidden transition-all">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center px-4 py-3 bg-slate-100/80 hover:bg-slate-200/80 transition cursor-pointer text-left"
      >
        <span className="text-xs font-black text-slate-700 flex items-center gap-1.5 uppercase tracking-wider">
          <DollarSign className="text-emerald-700" size={14} /> 
          {language === 'SW' ? 'Kikokotoo cha Gharama & Faida ya Mavuno (ROI Estimator)' : 'Cost & Yield Profit Estimator (ROI)'}
        </span>
        {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      {isOpen && (
        <div className="p-4 space-y-4 bg-white border-t border-slate-100 animate-fade-in text-slate-700">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Pump type selector */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">{language === 'SW' ? 'Aina ya Pampu ya Maji:' : 'Water Pump Type:'}</label>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => setPumpType('solar')}
                  className={`py-1.5 rounded-lg text-[10px] font-bold flex flex-col items-center gap-0.5 border cursor-pointer ${
                    pumpType === 'solar'
                      ? 'bg-amber-50 border-amber-400 text-amber-800 font-extrabold'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-500'
                  }`}
                >
                  <Sun size={12} /> Solar (0)
                </button>
                <button
                  type="button"
                  onClick={() => setPumpType('electric')}
                  className={`py-1.5 rounded-lg text-[10px] font-bold flex flex-col items-center gap-0.5 border cursor-pointer ${
                    pumpType === 'electric'
                      ? 'bg-blue-50 border-blue-400 text-blue-800 font-extrabold'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-500'
                  }`}
                >
                  <Zap size={12} /> Grid (350)
                </button>
                <button
                  type="button"
                  onClick={() => setPumpType('diesel')}
                  className={`py-1.5 rounded-lg text-[10px] font-bold flex flex-col items-center gap-0.5 border cursor-pointer ${
                    pumpType === 'diesel'
                      ? 'bg-red-50 border-red-400 text-red-800 font-extrabold'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-500'
                  }`}
                >
                  <Fuel size={12} /> Diesel (1.2k)
                </button>
              </div>
            </div>

            {/* Price slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-slate-500">
                <span>{language === 'SW' ? 'Bei ya Soko kwa Gunia:' : 'Wholesale Price per Bag:'}</span>
                <span className="text-emerald-700 font-extrabold">{sellingPrice.toLocaleString()} TZS</span>
              </div>
              <input
                type="range"
                min="40000"
                max="180000"
                step="5000"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            {/* Yield slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-slate-500">
                <span>{language === 'SW' ? 'Mavuno kwa Heka (Magunia):' : 'Bags Harvested per Heka:'}</span>
                <span className="text-emerald-700 font-extrabold">{expectedYieldPerAcre} {language === 'SW' ? 'Magunia' : 'Bags'}</span>
              </div>
              <input
                type="range"
                min="5"
                max="45"
                step="1"
                value={expectedYieldPerAcre}
                onChange={(e) => setExpectedYieldPerAcre(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Interactive calculation metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
            <div className="space-y-0.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase">{language === 'SW' ? 'Gharama ya Maji (Pampu)' : 'Pumping Cost (Water)'}</span>
              <p className="text-sm font-black font-mono text-slate-700">{pumpingCost.toLocaleString()} TZS</p>
              <span className="text-[8px] text-slate-400">{language === 'SW' ? `Kwa mwezi mmoja (Lita ${Math.round(monthlyWaterNeeded).toLocaleString()})` : `Monthly estimate (${Math.round(monthlyWaterNeeded).toLocaleString()} Liters)`}</span>
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase">{language === 'SW' ? 'Pembejeo Nyingine' : 'Other Inputs'}</span>
              <p className="text-sm font-black font-mono text-slate-700">{otherExpensesTotal.toLocaleString()} TZS</p>
              <span className="text-[8px] text-slate-400">{language === 'SW' ? 'Mbolea, mbegu, vibarua n.k.' : 'Fertilizers, seeds, labor, etc.'}</span>
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase">{language === 'SW' ? 'Mapato Ghafi (Gross)' : 'Gross Revenue'}</span>
              <p className="text-sm font-black font-mono text-slate-700">{grossIncome.toLocaleString()} TZS</p>
              <span className="text-[8px] text-slate-400">
                {language === 'SW' 
                  ? `Magunia ${totalYieldBags} ya Shamba la ${area} Heka` 
                  : `${totalYieldBags} Bags for ${area} Heka Plot`}
              </span>
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] text-indigo-500 font-bold uppercase">{language === 'SW' ? 'Faida Safi na ROI' : 'Net Profits & ROI'}</span>
              <p className={`text-base font-black font-mono ${netProfit > 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                {netProfit.toLocaleString()} TZS
              </p>
              <span className={`text-[9px] font-bold px-1 rounded-sm ${netProfit > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                {roiPercent > 0 ? `+${roiPercent}% ROI` : `${roiPercent}%`}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface IrrigationCalculatorViewProps {
  crops: Crop[];
  farmers: Farmer[];
  weather: WeatherData;
  onRefreshCalculations: () => void;
  language: 'SW' | 'EN';
}

export const IrrigationCalculatorView: React.FC<IrrigationCalculatorViewProps> = ({
  crops,
  farmers,
  weather,
  onRefreshCalculations,
  language,
}) => {
  const getFarmerName = (farmerId: number) => {
    const farmer = farmers.find((f) => f.id === farmerId);
    return farmer ? farmer.name : 'N/A';
  };
  const t = translations[language];

  return (
    <div className="space-y-6" id="irrigation-calculator-view">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">💧 {language === 'SW' ? 'Mahitaji ya Maji na Mahesabu' : 'Crop Water Calculations'}</h2>
          <p className="text-slate-500 text-sm">{t.ic_desc}</p>
        </div>
        <button
          id="btn-refresh-calculations"
          onClick={onRefreshCalculations}
          className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition shadow-sm cursor-pointer"
        >
          <RefreshCw size={16} />
          {t.ic_refresh}
        </button>
      </div>

      {crops.length > 0 ? (
        <div className="space-y-6" id="crops-calculations-container">
          {crops.map((crop) => {
            const farmerName = getFarmerName(crop.farmerId);
            const cropConfig = CROPS_DATA[crop.cropName.toLowerCase()];
            const isRainFed = crop.irrigationMethod?.toLowerCase() === 'mvua' || crop.irrigationMethod?.toLowerCase() === 'rain-fed';
            const calculations = calculateIrrigationRequirement(
              crop.cropName,
              crop.areaHa,
              weather,
              crop.daysAfterPlanting,
              crop.irrigationMethod
            );

            const cropSwahiliName = cropConfig?.swahili || crop.cropName;
            const cropDisplayName = language === 'SW' ? cropSwahiliName : (crop.cropName.charAt(0).toUpperCase() + crop.cropName.slice(1));

            return (
              <div
                key={crop.id}
                id={`crop-calc-card-${crop.id}`}
                className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-6 hover:border-slate-200 transition"
              >
                {/* Crop ID, Name, and owner banner */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-50 pb-4 gap-2">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl p-1 bg-slate-50 rounded-xl">{cropConfig?.icon || '🌱'}</span>
                    <div>
                      <h3 className="text-lg font-black text-slate-800">
                        {cropDisplayName} ({crop.variety})
                      </h3>
                      <p className="text-xs text-slate-400 font-medium">
                        {language === 'SW' 
                          ? `Shamba la: ${farmerName} | Eneo: ${crop.areaHa} Heka` 
                          : `Farmer: ${farmerName} | Plot size: ${crop.areaHa} Heka`}
                      </p>
                    </div>
                  </div>

                  <span className="self-start sm:self-center bg-emerald-50 text-emerald-800 text-xs font-mono font-bold px-3 py-1 rounded-full">
                    {language === 'SW' ? `Siku ya ${crop.daysAfterPlanting} ya mzunguko` : `Day ${crop.daysAfterPlanting} of cultivation cycle`}
                  </span>
                </div>

                {/* Main results cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Reference ETo */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-slate-400 text-xs font-semibold">{t.ic_eto}</span>
                    <p className="text-2xl font-black text-slate-800 font-mono">
                      {calculations.eto.toFixed(2)} <span className="text-xs font-medium text-slate-400">mm/{language === 'SW' ? 'siku' : 'day'}</span>
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {language === 'SW' ? 'Kiwango cha uvukizaji wa udongo wa mfano' : 'Reference evapotranspiration (FAO grass)'}
                    </p>
                  </div>

                  {/* Crop Kc */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-slate-400 text-xs font-semibold">{t.ic_kc}</span>
                    <p className="text-2xl font-black text-slate-800 font-mono">{calculations.kc.toFixed(2)}</p>
                    <p className="text-[10px] text-slate-400">
                      {language === 'SW' ? 'Mgawo wa zao katika hatua hii ya ukuaji' : 'Crop multiplier for the current vegetative stage'}
                    </p>
                  </div>

                  {/* Crop ETc */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-slate-400 text-xs font-semibold">{t.ic_etc}</span>
                    <p className="text-2xl font-black text-emerald-700 font-mono">
                      {calculations.etc.toFixed(2)} <span className="text-xs font-medium text-emerald-600">mm/{language === 'SW' ? 'siku' : 'day'}</span>
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {language === 'SW' ? 'Uvukizaji halisi wa zao hili kwa siku' : 'Actual daily water loss through transpiration'}
                    </p>
                  </div>

                  {/* Net Irrigation Needs */}
                  <div className={`p-4 rounded-xl text-white space-y-1 shadow-xs ${isRainFed ? 'bg-blue-800' : 'bg-emerald-800'}`}>
                    <span className={`text-xs font-semibold ${isRainFed ? 'text-blue-200' : 'text-emerald-200'}`}>
                      {isRainFed ? (language === 'SW' ? 'Mfumo wa Kilimo' : 'Watering Strategy') : t.ic_net}
                    </span>
                    <p className="text-xl font-black">
                      {isRainFed ? (language === 'SW' ? '🌧️ Mvua Pekee' : '🌧️ Rainfed Only') : `${calculations.netIrrigation.toLocaleString()} ${language === 'SW' ? 'Lita' : 'Liters'}`}
                    </p>
                    <p className={`text-[10px] ${isRainFed ? 'text-blue-100' : 'text-emerald-100'} font-medium`}>
                      {isRainFed 
                        ? (language === 'SW' ? 'Haitumii mifumo ya umwagiliaji' : 'Dependent on natural weather') 
                        : (language === 'SW' ? 'Baada ya kurekebisha na mvua ya leo' : 'Corrected based on real satellite rainfall')}
                    </p>
                  </div>
                </div>

                {/* Efficiency calculation banner */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {/* Gross demand */}
                  <div className="border border-slate-100 rounded-xl p-4 flex items-center justify-between text-slate-600">
                    <div className="flex items-center gap-2.5">
                      <Waves className="text-blue-500 shrink-0" size={18} />
                      <div className="text-left">
                        <p className="text-xs text-slate-400 font-medium">{t.ic_gross}</p>
                        <p className="font-bold text-slate-800 font-mono">
                          {calculations.grossIrrigation.toLocaleString()} {language === 'SW' ? 'Lita' : 'Liters'}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-bold bg-slate-100 px-2 py-0.5 rounded-sm">
                      {language === 'SW' ? 'Ufanisi: 80%' : 'Efficiency: 80%'}
                    </span>
                  </div>

                  {/* Rain Adjustment summary */}
                  <div className="border border-emerald-100 bg-emerald-50/50 rounded-xl p-4 flex items-center gap-3 text-emerald-800">
                    <Compass size={20} className="text-emerald-600 shrink-0" />
                    <div>
                      <p className="text-xs text-emerald-950 font-bold">
                        {language === 'SW' ? `Hali ya Mvua: ${calculations.rainAction} (${weather.rainfall} mm)` : `Satellite Rainfall: ${calculations.rainAction} (${weather.rainfall} mm)`}
                      </p>
                      <p className="text-xs text-emerald-700 leading-relaxed mt-0.5">
                        {calculations.rainMessage} ({language === 'SW' ? 'Mzidisho wa maji: x' : 'Water multiplier: x'}{calculations.rainMultiplier})
                      </p>
                    </div>
                  </div>
                </div>

                {/* ROI and Water Cost Estimator Section */}
                <div className="pt-2">
                  <CropRoiCalculator crop={crop} grossIrrigationLiters={calculations.grossIrrigation} language={language} />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-xl p-12 text-center max-w-md mx-auto" id="no-calculations-box">
          <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <Info size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-800">{language === 'SW' ? 'Hakuna Mazao kwa Sasa' : 'No Crops Currently Tracked'}</h3>
          <p className="text-slate-500 text-sm mt-1">
            {language === 'SW' ? 'Mara baada ya kusajili mkulima na zao, mfumo utakokotoa kiwango sahihi cha maji moja kwa moja.' : 'Once a farmer and crop profile is registered, Penman-Monteith water balances compute here.'}
          </p>
        </div>
      )}
    </div>
  );
};
