import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { RefreshCw, Plus, TrendingUp, TrendingDown, AlertCircle, MapPin, Coins, Info, Search, Building, ArrowRightLeft, Layers } from 'lucide-react';

const cropInfo: Record<string, { sw: string, en: string, emoji: string }> = {
  mahindi: { sw: 'Mahindi', en: 'Maize', emoji: '🌽' },
  mpunga: { sw: 'Mpunga', en: 'Rice', emoji: '🌾' },
  maharage: { sw: 'Maharage', en: 'Beans', emoji: '🌱' },
  vitunguu: { sw: 'Vitunguu', en: 'Onions', emoji: '🧅' },
  nyanya: { sw: 'Nyanya', en: 'Tomatoes', emoji: '🍅' },
  korosho: { sw: 'Korosho', en: 'Cashews', emoji: '🥥' },
  kahawa: { sw: 'Kahawa', en: 'Coffee', emoji: '☕' },
  chai: { sw: 'Chai', en: 'Tea', emoji: '🍵' },
  pamba: { sw: 'Pamba', en: 'Cotton', emoji: '☁️' },
  viazi: { sw: 'Viazi', en: 'Potatoes', emoji: '🥔' },
  mihogo: { sw: 'Mihogo', en: 'Cassava', emoji: '🍠' },
  ndizi: { sw: 'Ndizi', en: 'Bananas', emoji: '🍌' },
  alizeti: { sw: 'Alizeti', en: 'Sunflower', emoji: '🌻' },
  ufuta: { sw: 'Ufuta', en: 'Sesame', emoji: '🌾' },
  karanga: { sw: 'Karanga', en: 'Groundnuts', emoji: '🥜' },
  mtama: { sw: 'Mtama', en: 'Sorghum', emoji: '🌾' },
  ngano: { sw: 'Ngano', en: 'Wheat', emoji: '🌾' }
};

interface MarketPrice {
  id: number;
  cropName: string;
  marketName: string;
  pricePerKg: number;
  updatedAt: string;
}

export const MarketPrices: React.FC<{ language: 'SW' | 'EN' }> = ({ language }) => {
  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState<boolean>(false);
  const [form, setForm] = useState({ cropName: 'mahindi', marketName: 'Kariakoo (DSM)', pricePerKg: '' });
  
  // Custom interactive state
  const [activeTab, setActiveTab] = useState<'crop' | 'market' | 'chart'>('crop');
  const [selectedCrop, setSelectedCrop] = useState<string>('mahindi');
  const [selectedMarket, setSelectedMarket] = useState<string>('Kariakoo (DSM)');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const fetchPrices = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/market-prices');
      const data = await res.json();
      if (data.success) {
        setPrices(data.prices);
      } else {
        setError(language === 'SW' ? 'Imeshindwa kupakia bei za soko.' : 'Failed to retrieve market prices.');
      }
    } catch (e) {
      setError(language === 'SW' ? 'Mawasiliano ya seva yamefeli.' : 'Server connection lost.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrices();
  }, []);

  const handleAddPrice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.pricePerKg) return;

    try {
      const res = await fetch('/api/market-prices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (data.success) {
        setForm({ ...form, pricePerKg: '' });
        setAdding(false);
        fetchPrices();
      }
    } catch (err) {
      alert(language === 'SW' ? 'Hitilafu ya utumaji bei.' : 'Error dispatching market price.');
    }
  };

  // Group prices for Recharts comparison
  const getChartData = () => {
    const cropsMap: Record<string, any> = {};
    prices.forEach((p) => {
      const nameLower = p.cropName.toLowerCase();
      const info = cropInfo[nameLower] || { sw: p.cropName, en: p.cropName };
      const cropLabel = (language === 'EN' ? info.en : info.sw).toUpperCase();
      
      if (!cropsMap[cropLabel]) {
        cropsMap[cropLabel] = { name: cropLabel };
      }
      cropsMap[cropLabel][p.marketName.replace(/\s*\(.*\)/, '')] = p.pricePerKg;
    });
    return Object.values(cropsMap);
  };

  const chartData = getChartData();
  const marketsInDb = Array.from(new Set(prices.map(p => p.marketName))) as string[];
  const marketsInDbShort = Array.from(new Set(prices.map(p => p.marketName.replace(/\s*\(.*\)/, '')))) as string[];
  const colors = ['#10b981', '#3b82f6', '#f43f5e', '#eab308', '#8b5cf6', '#06b6d4', '#f97316'];

  // Calculations for Crop-wise Tab
  const getCropAnalysis = (crop: string) => {
    const cropPrices = prices.filter(p => p.cropName.toLowerCase() === crop.toLowerCase());
    if (cropPrices.length === 0) return null;

    const sorted = [...cropPrices].sort((a, b) => a.pricePerKg - b.pricePerKg);
    const minPrice = sorted[0];
    const maxPrice = sorted[sorted.length - 1];
    const sum = cropPrices.reduce((acc, p) => acc + p.pricePerKg, 0);
    const avg = sum / cropPrices.length;

    return {
      min: minPrice,
      max: maxPrice,
      avg: Math.round(avg),
      spread: maxPrice.pricePerKg - minPrice.pricePerKg,
      list: sorted.reverse() // Highest to lowest price
    };
  };

  const cropAnalysis = getCropAnalysis(selectedCrop);

  // Calculations for Market-wise Tab
  const getMarketAnalysis = (market: string) => {
    const marketPrices = prices.filter(p => p.marketName.toLowerCase() === market.toLowerCase());
    const sum = marketPrices.reduce((acc, p) => acc + p.pricePerKg, 0);
    const avg = marketPrices.length > 0 ? Math.round(sum / marketPrices.length) : 0;

    return {
      avg,
      count: marketPrices.length,
      list: marketPrices.sort((a, b) => b.pricePerKg - a.pricePerKg) // Highest price first
    };
  };

  const marketAnalysis = getMarketAnalysis(selectedMarket);

  return (
    <div className="space-y-6" id="market-prices-root">
      {/* HEADER SECTION */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            📊 {language === 'SW' ? 'Uchambuzi wa Bei za Mazao' : 'Crop Market Price Intelligence'}
          </h2>
          <p className="text-slate-500 text-xs mt-1 leading-relaxed">
            {language === 'SW' 
              ? 'Chunguza na ulinganishe bei za mazao katika masoko makuu ya Tanzania. Chagua zao au soko kupata taarifa za kina.'
              : 'Analyze and compare dynamic commodity prices across principal markets in Tanzania. Opt for crop or market insights.'}
          </p>
        </div>
        
        <div className="flex gap-2">
          <button 
            type="button" 
            onClick={fetchPrices}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition flex items-center justify-center cursor-pointer"
            title={language === 'SW' ? 'Sasisha Bei' : 'Sync Prices'}
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            type="button"
            onClick={() => setAdding(!adding)}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus size={15} />
            <span>{language === 'SW' ? 'Sajili Bei' : 'Register Price'}</span>
          </button>
        </div>
      </div>

      {/* FORM TO ADD PRICE */}
      {adding && (
        <form onSubmit={handleAddPrice} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4 max-w-xl animate-fade-in">
          <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5 text-emerald-700">
            <Coins size={16} />
            {language === 'SW' ? 'Hifadhi Bei Mpya ya Zao' : 'Add New Market Price Point'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-slate-500">{language === 'SW' ? 'Zao:' : 'Crop:'}</label>
              <select 
                value={form.cropName} 
                onChange={(e) => setForm({ ...form, cropName: e.target.value })}
                className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-bold capitalize text-xs cursor-pointer focus:border-emerald-500 focus:outline-none"
              >
                {Object.entries(cropInfo).map(([key, value]) => (
                  <option key={key} value={key}>
                    {value.emoji} {language === 'SW' ? value.sw : value.en}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-500">{language === 'SW' ? 'Soko la Tanzania:' : 'Tanzanian Market:'}</label>
              <select 
                value={form.marketName} 
                onChange={(e) => setForm({ ...form, marketName: e.target.value })}
                className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-bold text-xs cursor-pointer focus:border-emerald-500 focus:outline-none"
              >
                <option value="Kariakoo (DSM)">Kariakoo (DSM)</option>
                <option value="Tandale (DSM)">Tandale (DSM)</option>
                <option value="Mwanjelwa (Mbeya)">Mwanjelwa (Mbeya)</option>
                <option value="Soko Kuu Dodoma">Soko Kuu Dodoma</option>
                <option value="Soko la Arusha">Soko la Arusha</option>
                <option value="Soko Kuu Morogoro">Soko Kuu Morogoro</option>
                <option value="Soko Kuu Shinyanga">Soko Kuu Shinyanga</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-500">{language === 'SW' ? 'Bei kwa Kilo (Tsh):' : 'Price per Kg (Tsh):'}</label>
              <input 
                type="number" 
                required 
                placeholder="mf: 1200"
                value={form.pricePerKg} 
                onChange={(e) => setForm({ ...form, pricePerKg: e.target.value })}
                className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-mono font-bold text-emerald-800 text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="flex gap-2 justify-end text-xs pt-2">
            <button 
              type="button" 
              onClick={() => setAdding(false)} 
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl cursor-pointer"
            >
              {language === 'SW' ? 'Ghairi' : 'Cancel'}
            </button>
            <button 
              type="submit" 
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs cursor-pointer"
            >
              {language === 'SW' ? 'Hifadhi Bei' : 'Save Price'}
            </button>
          </div>
        </form>
      )}

      {/* NAVIGATION TABS */}
      <div className="flex border-b border-slate-100 gap-1 overflow-x-auto pb-px">
        <button
          onClick={() => setActiveTab('crop')}
          className={`px-5 py-3 text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap transition-all border-b-2 cursor-pointer ${
            activeTab === 'crop' 
              ? 'border-emerald-600 text-emerald-600 bg-emerald-50/40 rounded-t-xl' 
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-t-xl'
          }`}
        >
          <Layers size={14} />
          {language === 'SW' ? 'Mlinganisho wa Zao' : 'Compare by Crop'}
        </button>
        <button
          onClick={() => setActiveTab('market')}
          className={`px-5 py-3 text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap transition-all border-b-2 cursor-pointer ${
            activeTab === 'market' 
              ? 'border-emerald-600 text-emerald-600 bg-emerald-50/40 rounded-t-xl' 
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-t-xl'
          }`}
        >
          <Building size={14} />
          {language === 'SW' ? 'Uchambuzi wa Masoko' : 'Market Explorer'}
        </button>
        <button
          onClick={() => setActiveTab('chart')}
          className={`px-5 py-3 text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap transition-all border-b-2 cursor-pointer ${
            activeTab === 'chart' 
              ? 'border-emerald-600 text-emerald-600 bg-emerald-50/40 rounded-t-xl' 
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-t-xl'
          }`}
        >
          <TrendingUp size={14} />
          {language === 'SW' ? 'Chati na Mwenendo' : 'Trends & Charts'}
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 text-xs animate-pulse">
          {language === 'SW' ? 'Pakua bei kutoka kwenye hifadhidata ya Tanzania...' : 'Syncing domestic price database values...'}
        </div>
      ) : error ? (
        <div className="p-4 bg-red-50 border border-red-100 text-red-700 rounded-2xl flex items-center gap-2 text-xs">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* TAB 1: COMPARE BY CROP */}
          {activeTab === 'crop' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
              {/* Left Column: Crop Select Grid */}
              <div className="lg:col-span-4 bg-white border border-slate-100 rounded-2xl p-4 shadow-xs space-y-3">
                <div className="flex items-center gap-2 border border-slate-100 rounded-xl px-2.5 py-2 bg-slate-50">
                  <Search size={14} className="text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={language === 'SW' ? 'Tafuta zao...' : 'Search crop...'}
                    className="bg-transparent w-full focus:outline-none text-xs font-medium text-slate-700"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-2 max-h-[360px] overflow-y-auto pr-1">
                  {Object.entries(cropInfo)
                    .filter(([key, value]) => 
                      value.sw.toLowerCase().includes(searchQuery.toLowerCase()) || 
                      value.en.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                    .map(([key, value]) => (
                      <button
                        key={key}
                        onClick={() => setSelectedCrop(key)}
                        className={`p-3 rounded-xl border text-left transition flex flex-col justify-between h-[85px] cursor-pointer ${
                          selectedCrop.toLowerCase() === key.toLowerCase()
                            ? 'bg-emerald-500 border-emerald-500 text-white shadow-xs'
                            : 'bg-slate-50/50 hover:bg-slate-50 border-slate-100 text-slate-700'
                        }`}
                      >
                        <span className="text-xl">{value.emoji}</span>
                        <span className="text-xs font-black truncate capitalize mt-1">
                          {language === 'SW' ? value.sw : value.en}
                        </span>
                      </button>
                    ))}
                </div>
              </div>

              {/* Right Column: Comparative Analytical Data */}
              <div className="lg:col-span-8 space-y-6">
                {cropAnalysis ? (
                  <>
                    {/* Insights Mini Dashboard */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* High Paying */}
                      <div className="bg-emerald-50/70 border border-emerald-100/80 rounded-2xl p-4 flex flex-col justify-between">
                        <span className="text-[10px] font-black uppercase text-emerald-800 tracking-wider">
                          {language === 'SW' ? '🏆 Soko la Juu Zaidi' : '🏆 Peak Value Market'}
                        </span>
                        <div className="mt-2">
                          <span className="block font-black text-slate-800 text-base leading-tight">
                            {cropAnalysis.max.marketName}
                          </span>
                          <span className="text-emerald-700 font-mono font-black text-lg block mt-0.5">
                            Tsh {cropAnalysis.max.pricePerKg.toLocaleString()}/Kg
                          </span>
                        </div>
                      </div>

                      {/* Low Paying */}
                      <div className="bg-amber-50/70 border border-amber-100/80 rounded-2xl p-4 flex flex-col justify-between">
                        <span className="text-[10px] font-black uppercase text-amber-800 tracking-wider">
                          {language === 'SW' ? '📉 Soko la Chini Zaidi' : '📉 Lowest Market Price'}
                        </span>
                        <div className="mt-2">
                          <span className="block font-black text-slate-800 text-base leading-tight">
                            {cropAnalysis.min.marketName}
                          </span>
                          <span className="text-amber-700 font-mono font-black text-lg block mt-0.5">
                            Tsh {cropAnalysis.min.pricePerKg.toLocaleString()}/Kg
                          </span>
                        </div>
                      </div>

                      {/* Spread Gap */}
                      <div className="bg-blue-50/70 border border-blue-100/80 rounded-2xl p-4 flex flex-col justify-between">
                        <span className="text-[10px] font-black uppercase text-blue-800 tracking-wider">
                          {language === 'SW' ? '↔️ Tofauti ya Bei (Spread)' : '↔️ Maximum Price Spread'}
                        </span>
                        <div className="mt-2">
                          <span className="block font-bold text-slate-800 text-xs">
                            {language === 'SW' ? 'Fursa ya Faida kwa Kilo' : 'Margin per Kg Opportunity'}
                          </span>
                          <span className="text-blue-700 font-mono font-black text-lg block mt-0.5">
                            Tsh {cropAnalysis.spread.toLocaleString()}/Kg
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Table View */}
                    <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs">
                      <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-4">
                        <h4 className="font-extrabold text-slate-700 text-sm flex items-center gap-1.5 uppercase tracking-wider font-mono">
                          <ArrowRightLeft size={16} className="text-emerald-600" />
                          {language === 'SW' 
                            ? `Bei za ${cropInfo[selectedCrop.toLowerCase()]?.sw || selectedCrop} Kila Soko`
                            : `Comparative values for ${cropInfo[selectedCrop.toLowerCase()]?.en || selectedCrop}`}
                        </h4>
                        <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full font-mono">
                          {language === 'SW' ? `Wastani: Tsh ${cropAnalysis.avg}/Kg` : `Avg: Tsh ${cropAnalysis.avg}/Kg`}
                        </span>
                      </div>

                      <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                        {cropAnalysis.list.map((p, index) => {
                          const isHighest = p.id === cropAnalysis.max.id;
                          const isLowest = p.id === cropAnalysis.min.id;
                          return (
                            <div 
                              key={p.id} 
                              className={`p-3 border rounded-xl flex flex-wrap justify-between items-center gap-3 transition-all ${
                                isHighest 
                                  ? 'bg-emerald-50/40 border-emerald-200/60' 
                                  : isLowest 
                                    ? 'bg-amber-50/20 border-amber-100/50' 
                                    : 'bg-slate-50/50 border-slate-100/70 hover:border-slate-200'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <span className="font-mono font-bold text-slate-400 text-xs w-4">
                                  {index + 1}.
                                </span>
                                <div>
                                  <span className="font-black text-slate-700 flex items-center gap-1 text-xs">
                                    <MapPin size={13} className="text-slate-400" />
                                    {p.marketName}
                                  </span>
                                  <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                                    {language === 'SW' ? 'Zao la' : 'Crop:'} <span className="font-bold text-slate-500 capitalize">{cropInfo[p.cropName.toLowerCase()]?.sw || p.cropName}</span>
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-5">
                                {/* Estimation per Bag (Tanzanian custom 100Kg standard) */}
                                <div className="text-right hidden sm:block">
                                  <span className="text-[10px] font-extrabold text-slate-400 block">
                                    {language === 'SW' ? 'Kadirio la Gunia (100Kg)' : 'Est. 100Kg Bag Value'}
                                  </span>
                                  <span className="text-[11px] font-mono font-bold text-slate-500">
                                    Tsh {(p.pricePerKg * 100).toLocaleString()}
                                  </span>
                                </div>

                                <div className="text-right">
                                  <span className={`font-mono font-extrabold text-sm block ${
                                    isHighest ? 'text-emerald-700' : isLowest ? 'text-amber-700' : 'text-slate-700'
                                  }`}>
                                    Tsh {p.pricePerKg.toLocaleString()}/Kg
                                  </span>
                                  {isHighest && (
                                    <span className="inline-block text-[9px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-px rounded-md mt-0.5 font-mono">
                                      {language === 'SW' ? 'INAlIPA ZAIDI' : 'PEAK PRICE'}
                                    </span>
                                  )}
                                  {isLowest && (
                                    <span className="inline-block text-[9px] font-bold text-amber-800 bg-amber-100 px-1.5 py-px rounded-md mt-0.5 font-mono">
                                      {language === 'SW' ? 'BEI YA CHINI' : 'LOWEST PRICE'}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100/50 flex items-start gap-2 text-[11px] text-slate-500 leading-normal">
                        <Info size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                        <p>
                          {language === 'SW'
                            ? 'Ushauri wa Soko: Ili kupata faida kubwa zaidi, wakulima wanaweza kushirikiana kusafirisha mazao yao kuelekea masoko yaliyowekewa alama ya "Inalipa Zaidi". Makadirio ya bei ya gunia yanategemea uzani wa wastani wa kilo 100.'
                            : 'Market Tip: To maximize profit, farmers can combine transport logistics to ship harvests to markets marked "Peak Price". Bag estimations are predicated on Tanzanian standard 100Kg bags.'}
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="bg-white border border-slate-100 rounded-2xl p-10 text-center text-slate-400 text-xs">
                    {language === 'SW' ? 'Hakuna bei za zao hili zilizorekodiwa.' : 'No pricing records found for this crop.'}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: EXPLORE BY MARKET */}
          {activeTab === 'market' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
              {/* Left Column: Market Selection List */}
              <div className="lg:col-span-4 bg-white border border-slate-100 rounded-2xl p-4 shadow-xs space-y-2">
                <h4 className="font-extrabold text-slate-700 text-[11px] uppercase tracking-wider font-mono px-1">
                  {language === 'SW' ? 'Chagua Soko la Tanzania' : 'Select Tanzanian Market'}
                </h4>
                <div className="space-y-1.5">
                  {marketsInDb.map((m) => {
                    const analysis = getMarketAnalysis(m);
                    const isSelected = selectedMarket.toLowerCase() === m.toLowerCase();
                    return (
                      <button
                        key={m}
                        onClick={() => setSelectedMarket(m)}
                        className={`w-full p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-slate-50/50 hover:bg-slate-50 border-slate-100 text-slate-600'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <span className="font-extrabold text-xs block text-slate-700">{m}</span>
                          <span className="text-[10px] text-slate-400 block font-medium">
                            {language === 'SW' ? `${analysis.count} Mazao yamesajiliwa` : `${analysis.count} Crops tracked`}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="font-mono text-xs font-black block text-emerald-700">
                            ~Tsh {analysis.avg.toLocaleString()}/Kg
                          </span>
                          <span className="text-[8px] text-slate-400 block font-mono">
                            {language === 'SW' ? 'Wastani' : 'Average'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                  {marketsInDb.length === 0 && (
                    <p className="text-slate-400 text-xs py-10 text-center">
                      {language === 'SW' ? 'Hakuna masoko yaliyorekodiwa.' : 'No markets found in database.'}
                    </p>
                  )}
                </div>
              </div>

              {/* Right Column: Market Crop Prices Table */}
              <div className="lg:col-span-8 bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                  <h4 className="font-extrabold text-slate-700 text-sm flex items-center gap-1.5 uppercase tracking-wider font-mono">
                    <Building size={16} className="text-emerald-600 animate-pulse" />
                    {language === 'SW' ? `Bei Zote Sokoni: ${selectedMarket}` : `All Registered Prices inside: ${selectedMarket}`}
                  </h4>
                  <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full font-mono">
                    {language === 'SW' ? `Jumla ya Mazao: ${marketAnalysis.count}` : `Total Crops: ${marketAnalysis.count}`}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[360px] overflow-y-auto pr-1">
                  {marketAnalysis.list.map((p) => {
                    const nameLower = p.cropName.toLowerCase();
                    const info = cropInfo[nameLower] || { sw: p.cropName, en: p.cropName, emoji: '🌱' };
                    const cropDisplay = language === 'EN' ? info.en : info.sw;
                    
                    return (
                      <div key={p.id} className="p-3 border border-slate-100 bg-slate-50/50 rounded-xl flex justify-between items-center hover:border-slate-200 transition text-xs">
                        <div className="space-y-0.5">
                          <span className="font-black text-slate-700 capitalize flex items-center gap-1">
                            <span className="text-base">{info.emoji}</span>
                            {cropDisplay}
                          </span>
                          <p className="text-[9px] text-slate-400 font-medium font-mono">
                            {language === 'SW' ? 'Bei ya Gunia: Tsh' : '100Kg Bag Value: Tsh'} <span className="font-bold text-slate-500">{(p.pricePerKg * 100).toLocaleString()}</span>
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-extrabold text-sm text-emerald-700 block">Tsh {p.pricePerKg.toLocaleString()}/Kg</span>
                          <span className="text-[8px] text-slate-400 font-mono block mt-0.5">{p.updatedAt}</span>
                        </div>
                      </div>
                    );
                  })}
                  {marketAnalysis.list.length === 0 && (
                    <div className="col-span-2 text-center text-slate-400 text-xs py-14">
                      {language === 'SW' ? 'Hakuna bei zilizosajiliwa kwenye soko hili bado.' : 'No crop pricing rows for this market registered.'}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CHARTS & COMPARISONS */}
          {activeTab === 'chart' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
              {/* Comparison chart */}
              <div className="lg:col-span-8 bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                  <h3 className="font-extrabold text-slate-700 text-sm flex items-center gap-1.5 uppercase tracking-wider font-mono">
                    <TrendingUp size={16} className="text-emerald-600 animate-pulse" />
                    {language === 'SW' ? 'Mlinganisho wa Bei Masokoni (Tsh / Kg)' : 'Price Comparison Across Markets (Tsh/Kg)'}
                  </h3>
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full font-mono">
                    {language === 'SW' ? 'Visual Chart' : 'Visual Chart'}
                  </span>
                </div>
                <div className="h-[300px]" id="market-prices-chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }} stroke="#e2e8f0" />
                      <YAxis tick={{ fill: '#64748b', fontSize: 10 }} stroke="#e2e8f0" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1e293b', borderRadius: '12px', border: 'none', color: '#fff' }}
                        labelStyle={{ fontWeight: 'black', color: '#10b981', marginBottom: '4px' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                      {marketsInDbShort.map((m, idx) => (
                        <Bar key={m} dataKey={m} fill={colors[idx % colors.length]} radius={[4, 4, 0, 0]} />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Quick Summary list */}
              <div className="lg:col-span-4 bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-3 flex flex-col justify-between">
                <div className="space-y-3">
                  <h3 className="font-extrabold text-slate-700 text-xs uppercase tracking-wider font-mono pb-2 border-b border-slate-100">
                    {language === 'SW' ? 'Takwimu za Soko la Leo' : 'Today\'s Market Stats'}
                  </h3>
                  
                  <div className="space-y-2.5">
                    <div className="p-3 bg-slate-50/50 rounded-xl flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-500">{language === 'SW' ? 'Mazao Yanayofuatiliwa:' : 'Crops Tracked:'}</span>
                      <span className="font-mono font-extrabold text-xs text-slate-800">{Object.keys(cropInfo).length}</span>
                    </div>
                    
                    <div className="p-3 bg-slate-50/50 rounded-xl flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-500">{language === 'SW' ? 'Vituo vya Bei (Data Points):' : 'Price Data Points:'}</span>
                      <span className="font-mono font-extrabold text-xs text-slate-800">{prices.length}</span>
                    </div>

                    <div className="p-3 bg-slate-50/50 rounded-xl flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-500">{language === 'SW' ? 'Mkoa wenye Bei ya Juu:' : 'Peak Average Market:'}</span>
                      <span className="font-extrabold text-xs text-emerald-700">Kariakoo (DSM)</span>
                    </div>
                  </div>
                </div>

                <div className="bg-emerald-50/40 border border-emerald-100/50 p-3.5 rounded-xl text-[11px] text-slate-600 leading-normal mt-4">
                  <p className="font-black text-emerald-800 mb-1 flex items-center gap-1">
                    <TrendingUp size={13} />
                    {language === 'SW' ? 'Ufuatiliaji wa Bei' : 'Price Tracking'}
                  </p>
                  <p>
                    {language === 'SW'
                      ? 'Tunaunganisha taarifa za bei moja kwa moja kutoka katika hifadhidata ya soko ya Tanzania ili kuhakikisha unauza mazao yako kwa bei inayolipa zaidi bila kupitia mawakala walanguzi.'
                      : 'We aggregate pricing matrices from key domestic agricultural databases, assisting you in cutting middleman markups and securing ideal value for your hard work.'}
                  </p>
                </div>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

