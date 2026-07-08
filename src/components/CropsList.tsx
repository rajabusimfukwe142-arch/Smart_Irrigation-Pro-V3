import React, { useState } from 'react';
import { Crop, Farmer } from '../types';
import { CROPS_DATA } from '../data';
import { Search, Plus, Calendar, Ruler, CheckCircle, Eye } from 'lucide-react';
import { translations } from '../translations';

interface CropsListProps {
  crops: Crop[];
  farmers: Farmer[];
  onOpenAddCrop: () => void;
  onSelectCropForGrowth: (cropName: string) => void;
  language: 'SW' | 'EN';
}

export const CropsList: React.FC<CropsListProps> = ({
  crops,
  farmers,
  onOpenAddCrop,
  onSelectCropForGrowth,
  language,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const t = translations[language];

  const getFarmerName = (farmerId: number) => {
    const farmer = farmers.find((f) => f.id === farmerId);
    return farmer ? farmer.name : 'N/A';
  };

  const getCropStats = (cropName: string, daysAfterPlanting: number) => {
    const cropConfig = CROPS_DATA[cropName.toLowerCase()];
    if (!cropConfig) return { progress: 0, maturityDays: 90, icon: '🌱', name: cropName, category: 'N/A' };

    const maturityDays = cropConfig.days_to_maturity;
    const progress = Math.min(100, Math.round((daysAfterPlanting / maturityDays) * 100));
    return {
      progress,
      maturityDays,
      icon: cropConfig.icon,
      name: language === 'SW' ? cropConfig.swahili : (cropName.charAt(0).toUpperCase() + cropName.slice(1)),
      category: cropConfig.category,
    };
  };

  const filteredCrops = crops.filter((crop) => {
    const stats = getCropStats(crop.cropName, crop.daysAfterPlanting);
    const farmerName = getFarmerName(crop.farmerId);
    const matchesSearch = `${crop.cropName} ${stats.name} ${farmerName} ${crop.variety}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory = selectedCategory === 'all' || stats.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Map English labels for crop categories
  const categoriesMap: Record<string, { SW: string; EN: string }> = {
    all: { SW: 'Aina Zote', EN: 'All Categories' },
    Chakula: { SW: 'Chakula', EN: 'Food Crop' },
    Mboga: { SW: 'Mboga', EN: 'Vegetables' },
    Matunda: { SW: 'Matunda', EN: 'Fruits' },
    Biashara: { SW: 'Biashara', EN: 'Cash Crop' },
  };

  return (
    <div className="space-y-6" id="crops-list">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">🌱 {t.cp_title}</h2>
          <p className="text-slate-500 text-sm">{t.cp_desc}</p>
        </div>
        <button
          id="btn-add-crop-open"
          onClick={onOpenAddCrop}
          className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition shadow-sm cursor-pointer"
        >
          <Plus size={18} />
          {t.cp_new_btn}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
            <Search size={18} />
          </span>
          <input
            id="search-crops"
            type="text"
            placeholder={t.cp_search_placeholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-sm transition"
          />
        </div>

        <div className="flex gap-2 flex-wrap" id="crop-categories">
          {['all', 'Chakula', 'Mboga', 'Matunda', 'Biashara'].map((category) => (
            <button
              key={category}
              id={`filter-category-${category}`}
              onClick={() => setSelectedCategory(category)}
              className={`px-3.5 py-2.5 text-xs sm:text-sm font-medium rounded-xl border transition cursor-pointer ${
                selectedCategory === category
                  ? 'bg-teal-600 border-teal-600 text-white shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {categoriesMap[category]?.[language] || category}
            </button>
          ))}
        </div>
      </div>

      {/* Crops Table/Cards */}
      {filteredCrops.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="crops-grid">
          {filteredCrops.map((crop) => {
            const stats = getCropStats(crop.cropName, crop.daysAfterPlanting);
            const farmerName = getFarmerName(crop.farmerId);

            return (
              <div
                key={crop.id}
                id={`crop-card-${crop.id}`}
                className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs flex flex-col justify-between hover:border-slate-200 transition relative overflow-hidden"
              >
                {/* Category tag */}
                <div className="absolute top-0 right-0">
                  <span className="text-[10px] uppercase tracking-wider font-semibold font-mono bg-teal-50 text-teal-800 px-3 py-1 rounded-bl-lg border-l border-b border-teal-100/50">
                    {categoriesMap[stats.category]?.[language] || stats.category || 'N/A'}
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl p-2 bg-slate-50 rounded-lg">{stats.icon}</span>
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">
                        {stats.name} <span className="text-sm font-normal text-slate-400">({crop.variety})</span>
                      </h3>
                      <p className="text-slate-500 text-xs font-medium">
                        {t.db_farmer_owner}: <span className="text-slate-700">{farmerName}</span>
                      </p>
                    </div>
                  </div>

                  {/* Growth stats */}
                  <div className="grid grid-cols-2 gap-4 mt-5 text-sm">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Calendar size={15} className="text-slate-400" />
                      <div>
                        <p className="text-xs text-slate-400">{language === 'SW' ? 'Tarehe ya Kupanda' : 'Planting Date'}</p>
                        <p className="font-semibold text-slate-700">
                          {new Date(crop.plantingDate).toLocaleDateString(language === 'SW' ? 'sw-TZ' : 'en-US')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-slate-600">
                      <Ruler size={15} className="text-slate-400" />
                      <div>
                        <p className="text-xs text-slate-400">{language === 'SW' ? 'Eneo la Shamba' : 'Farm Area Size'}</p>
                        <p className="font-semibold text-slate-700">{crop.areaHa} Heka</p>
                      </div>
                    </div>
                  </div>

                  {/* Maturity Tracker */}
                  <div className="mt-5 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400 font-medium">{language === 'SW' ? 'Hatua ya Ukomaji' : 'Maturity stage'}</span>
                      <span className="text-teal-700 font-bold font-mono">
                        {language === 'SW' ? `Siku ${crop.daysAfterPlanting} / ${stats.maturityDays} (${stats.progress}%)` : `Day ${crop.daysAfterPlanting} / ${stats.maturityDays} (${stats.progress}%)`}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-teal-500 h-2.5 rounded-full transition-all duration-500"
                        style={{ width: `${stats.progress}%` }}
                      ></div>
                    </div>
                    {stats.progress >= 100 && (
                      <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-extrabold px-3 py-1.5 rounded-lg flex items-center gap-1.5 animate-pulse mt-2.5">
                        <span>🎉</span>
                        <span>{language === 'SW' ? 'TAYARI KUVUNWA!' : 'READY FOR HARVEST!'}</span>
                      </div>
                    )}
                  </div>

                  {/* Soil Moisture Sensor Indicator */}
                  <div className="mt-4 pt-3 border-t border-slate-50 flex flex-col gap-1 text-xs">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400 font-medium font-sans">{language === 'SW' ? 'Unyevu wa Udongo:' : 'Soil Moisture:'}</span>
                        <span className={`font-mono font-bold ${
                          (crop.moisture ?? 70) < (crop.moistureThreshold || 40)
                            ? 'text-red-600 animate-pulse'
                            : (crop.moisture ?? 70) >= (crop.moistureThreshold || 40) + 20
                            ? 'text-emerald-600'
                            : 'text-amber-600'
                        }`}>
                          {crop.moisture ?? 70}%
                        </span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-sm text-[9px] font-bold font-mono uppercase tracking-wider ${
                        (crop.moisture ?? 70) < (crop.moistureThreshold || 40)
                          ? 'bg-red-50 text-red-600 border border-red-100 animate-pulse'
                          : (crop.moisture ?? 70) >= (crop.moistureThreshold || 40) + 20
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                          : 'bg-amber-50 text-amber-600 border border-amber-100'
                      }`}>
                        {(crop.moisture ?? 70) < (crop.moistureThreshold || 40) 
                          ? (language === 'SW' ? 'Kavu (Dharura)' : 'Dry (Alert)') 
                          : (crop.moisture ?? 70) >= (crop.moistureThreshold || 40) + 20 
                            ? (language === 'SW' ? 'Salama' : 'Adequate') 
                            : (language === 'SW' ? 'Wastani' : 'Moderate')}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-slate-400 mt-0.5 font-mono">
                      <span>{language === 'SW' ? 'Kiwango cha chini cha unyevu:' : 'Minimum moisture threshold:'}</span>
                      <span className="font-semibold text-slate-500">{crop.moistureThreshold || 40}%</span>
                    </div>
                  </div>
                </div>

                {/* Bottom interactive row */}
                <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      (crop.irrigationMethod.toLowerCase() === 'mvua' || crop.irrigationMethod.toLowerCase() === 'rain-fed')
                        ? 'bg-blue-400 animate-bounce'
                        : 'bg-teal-500 animate-pulse'
                    }`}></span>
                    <span className="text-xs text-slate-500 font-semibold">
                      {crop.irrigationMethod.toLowerCase() === 'mvua' || crop.irrigationMethod.toLowerCase() === 'rain-fed'
                        ? (language === 'SW' ? '🌧️ Kutegemea Mvua' : '🌧️ Rain-fed watering')
                        : (language === 'SW' 
                            ? `💧 Umwagiliaji wa ${crop.irrigationMethod.toLowerCase() === 'drip' ? 'Matone (Drip)' : crop.irrigationMethod.toLowerCase() === 'sprinkler' ? 'Mvua (Sprinkler)' : crop.irrigationMethod}`
                            : `💧 Irrigation system: ${crop.irrigationMethod}`)}
                    </span>
                  </div>

                  <button
                    id={`btn-open-growth-tracker-${crop.id}`}
                    onClick={() => onSelectCropForGrowth(crop.cropName)}
                    className="flex items-center gap-1 text-xs font-bold text-teal-600 hover:text-teal-800 transition cursor-pointer"
                  >
                    <Eye size={14} />
                    {language === 'SW' ? 'Fungua Tracker' : 'Open Tracker'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-xl p-12 text-center max-w-md mx-auto" id="no-crops-box">
          <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-800">{language === 'SW' ? 'Hakuna Mazao Yaliyopatikana' : 'No Crops Found'}</h3>
          <p className="text-slate-500 text-sm mt-1">
            {language === 'SW' ? 'Mkulima kwanza lazima asajiliwe, kisha unaweza kuongeza zao.' : 'A farmer profile must be created first before assigning new fields or crops.'}
          </p>
        </div>
      )}
    </div>
  );
};
