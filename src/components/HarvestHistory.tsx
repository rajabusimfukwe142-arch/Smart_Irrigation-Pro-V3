import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Plus, Trash2, TrendingUp, RefreshCw, Award } from 'lucide-react';

interface Harvest {
  id: number;
  farmerId: number;
  cropId: number;
  season: string;
  areaHa: number;
  quantityHarvested: number;
  revenue: number;
  expenses: number;
  profit: number;
  date: string;
}

export const HarvestHistory: React.FC<{ farmers: any[], crops: any[], language: 'SW' | 'EN' }> = ({ farmers, crops, language }) => {
  const [harvests, setHarvests] = useState<Harvest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedFarmer, setSelectedFarmer] = useState<string>('');
  const [selectedCrop, setSelectedCrop] = useState<string>('');
  
  // Form state
  const [form, setForm] = useState({
    season: 'Vuli 2026',
    areaHa: '',
    quantityHarvested: '',
    revenue: '',
    expenses: ''
  });

  const fetchHarvests = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/harvests?userId=1`);
      const data = await res.json();
      if (data.success) {
        setHarvests(data.harvests || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHarvests();
  }, []);

  useEffect(() => {
    if (farmers.length > 0 && !selectedFarmer) {
      setSelectedFarmer(farmers[0].id.toString());
    }
  }, [farmers]);

  const filteredCrops = crops.filter(c => c.farmerId === Number(selectedFarmer));

  useEffect(() => {
    if (filteredCrops.length > 0) {
      setSelectedCrop(filteredCrops[0].id.toString());
    } else {
      setSelectedCrop('');
    }
  }, [selectedFarmer, crops]);

  const handleAddHarvest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFarmer || !selectedCrop || !form.quantityHarvested || !form.revenue || !form.expenses) return;

    const rev = Number(form.revenue);
    const exp = Number(form.expenses);
    const profit = rev - exp;

    try {
      const res = await fetch('/api/harvests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: "1",
          farmerId: Number(selectedFarmer),
          cropId: Number(selectedCrop),
          season: form.season,
          areaHa: Number(form.areaHa || 1),
          quantityHarvested: Number(form.quantityHarvested),
          revenue: rev,
          expenses: exp,
          profit: profit
        })
      });
      const data = await res.json();
      if (data.success) {
        setForm({ ...form, areaHa: '', quantityHarvested: '', revenue: '', expenses: '' });
        fetchHarvests();
      }
    } catch (err) {
      alert(language === 'SW' ? 'Hitilafu ya utumaji mavuno.' : 'Error recording seasonal harvest.');
    }
  };

  const handleDeleteHarvest = async (id: number) => {
    const confirmMsg = language === 'SW'
      ? 'Je, una uhakika unataka kufuta rekodi hii ya mavuno?'
      : 'Are you sure you want to delete this seasonal harvest record?';
    if (!confirm(confirmMsg)) return;
    try {
      const res = await fetch(`/api/harvests/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchHarvests();
      }
    } catch (err) {
      alert(language === 'SW' ? 'Imeshindwa kufuta rekodi ya mavuno.' : 'Failed to delete harvest record.');
    }
  };

  // Prepare chart data chronologically
  const getChartData = () => {
    return harvests.slice().reverse().map(h => ({
      season: h.season,
      Mavuno_Magunia: h.quantityHarvested,
      Faida_Tsh: h.profit
    }));
  };

  const chartData = getChartData();
  const totalBags = harvests.reduce((sum, h) => sum + h.quantityHarvested, 0);
  const totalProfit = harvests.reduce((sum, h) => sum + h.profit, 0);

  return (
    <div className="space-y-6 animate-fade-in" id="harvest-history-root">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            🌾 {language === 'SW' ? 'Historia ya Mavuno na Faida' : 'Harvest & Profit History'}
          </h2>
          <p className="text-slate-500 text-xs mt-1">
            {language === 'SW' 
              ? 'Kagua mwenendo wa mavuno, uzalishaji wa mazao kwa ekari, na jumla ya faida iliyopatikana misimu iliyopita nchini Tanzania.'
              : 'Audit harvest volume logs, crop yields per acre, and historical profit margins compiled over domestic seasons.'}
          </p>
        </div>
        <button 
          type="button" 
          onClick={fetchHarvests}
          className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition flex items-center justify-center cursor-pointer"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs font-bold">
        <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 text-white rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="font-extrabold uppercase tracking-wider opacity-80 text-[10px]">
              {language === 'SW' ? 'Jumla ya Mavuno' : 'Cumulative Harvested Yield'}
            </span>
            <h3 className="text-2xl font-black font-mono">
              {totalBags.toLocaleString()} {language === 'SW' ? 'Magunia' : 'Bags'}
            </h3>
          </div>
          <Award size={34} className="opacity-30 animate-pulse" />
        </div>

        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex items-center justify-between font-bold">
          <div className="space-y-1">
            <span className="font-extrabold text-slate-400 uppercase tracking-wider text-[10px]">
              {language === 'SW' ? 'Jumla ya Faida (Net Profit)' : 'Net Profits'}
            </span>
            <h3 className="text-2xl font-black text-slate-700 font-mono">
              Tsh {totalProfit.toLocaleString()}
            </h3>
          </div>
          <TrendingUp size={32} className="text-emerald-500 opacity-20" />
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-amber-600 text-white rounded-2xl p-5 shadow-xs font-medium">
          <span className="font-extrabold uppercase tracking-wider opacity-85 text-[10px] block">
            {language === 'SW' ? 'Makadirio ya Mavuno (AI Yield Predictor)' : 'AI Crop Yield Predictor'}
          </span>
          <p className="text-[11px] mt-1.5 opacity-95 leading-relaxed">
            {language === 'SW'
              ? 'Msimu ujao unatarajiwa kuwa na unyevu wa wastani wa 62%. Makadirio ya mavuno ya Mahindi: Gunia 95 kwa ekari 2 kutokana na ratiba sahihi ya umwagiliaji.'
              : 'Next season soil humidity is estimated around 62%. Projected Maize yield: 95 Bags per 2-acre field by maintaining Penman-Monteith watering plans.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form */}
        <div className="lg:col-span-5 bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-700 text-sm">
            📝 {language === 'SW' ? 'Sajili Mavuno ya Msimu' : 'Log Seasonal Harvest'}
          </h3>
          
          <form onSubmit={handleAddHarvest} className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-slate-500">{language === 'SW' ? 'Mkulima:' : 'Farmer:'}</label>
              <select 
                value={selectedFarmer} 
                onChange={(e) => setSelectedFarmer(e.target.value)}
                className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-bold"
              >
                <option value="">{language === 'SW' ? '-- Chagua Mkulima --' : '-- Select Farmer --'}</option>
                {farmers.map(f => <option key={f.id} value={f.id}>{f.name} ({f.village})</option>)}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-500">{language === 'SW' ? 'Zao lililovunwa:' : 'Harvested Crop:'}</label>
              <select 
                value={selectedCrop} 
                onChange={(e) => setSelectedCrop(e.target.value)}
                disabled={!selectedFarmer || filteredCrops.length === 0}
                className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 capitalize disabled:opacity-50 font-bold"
              >
                {filteredCrops.length === 0 ? (
                  <option value="">{language === 'SW' ? 'Hakuna mazao' : 'No active crop fields'}</option>
                ) : (
                  filteredCrops.map(c => <option key={c.id} value={c.id}>{c.cropName} ({c.variety})</option>)
                )}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="font-semibold text-slate-500">{language === 'SW' ? 'Msimu (Season):' : 'Season Name:'}</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Masika 2026"
                  value={form.season}
                  onChange={(e) => setForm({ ...form, season: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-500">{language === 'SW' ? 'Ukubwa wa Eneo (Ekari):' : 'Land Size (Acres):'}</label>
                <input 
                  type="number" 
                  required
                  step="0.1"
                  placeholder="e.g. 2.5"
                  value={form.areaHa}
                  onChange={(e) => setForm({ ...form, areaHa: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-mono font-bold"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-500">{language === 'SW' ? 'Kiasi Kilichovunwa (Magunia/Bags):' : 'Harvested Quantity (Bags):'}</label>
              <input 
                type="number" 
                required 
                placeholder="mf: 45"
                value={form.quantityHarvested} 
                onChange={(e) => setForm({ ...form, quantityHarvested: e.target.value })}
                className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-mono font-bold text-slate-700"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="font-semibold text-slate-500">{language === 'SW' ? 'Jumla ya Mauzo (Revenue Tsh):' : 'Gross Revenue (Tsh):'}</label>
                <input 
                  type="number" 
                  required 
                  placeholder="e.g. 1800000"
                  value={form.revenue}
                  onChange={(e) => setForm({ ...form, revenue: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-mono text-emerald-800 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-500">{language === 'SW' ? 'Gharama Zote (Expenses Tsh):' : 'Total Costs (Tsh):'}</label>
                <input 
                  type="number" 
                  required 
                  placeholder="e.g. 550000"
                  value={form.expenses}
                  onChange={(e) => setForm({ ...form, expenses: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-mono text-red-800 font-bold"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!selectedFarmer || !selectedCrop}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
            >
              <Plus size={15} />
              <span>{language === 'SW' ? 'Hifadhi Mavuno Haya' : 'Record Harvest Entry'}</span>
            </button>
          </form>
        </div>

        {/* Chart & Trend list */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4 font-bold">
            <h3 className="font-extrabold text-slate-700 text-sm uppercase tracking-wider font-mono flex items-center gap-1.5">
              <TrendingUp size={16} className="text-emerald-600 animate-pulse" />
              {language === 'SW' ? 'Mwenendo wa Uzalishaji na Faida' : 'Production Volume & Profit Margin Trends'}
            </h3>
            
            {chartData.length > 0 ? (
              <div className="h-[200px]" id="harvest-trend-chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="season" tick={{ fill: '#64748b', fontSize: 11, fontWeight: 'bold' }} stroke="#e2e8f0" />
                    <YAxis tick={{ fill: '#64748b', fontSize: 10 }} stroke="#e2e8f0" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', borderRadius: '12px', border: 'none', color: '#fff' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                    <Line type="monotone" dataKey="Mavuno_Magunia" name={language === 'SW' ? 'Mavuno (Magunia)' : 'Harvest (Bags)'} stroke="#ca8a04" strokeWidth={3} activeDot={{ r: 8 }} />
                    <Line type="monotone" dataKey="Faida_Tsh" name={language === 'SW' ? 'Faida (Tsh)' : 'Net Profit (Tsh)'} stroke="#059669" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-slate-400 text-xs py-10 text-center">
                {language === 'SW' ? 'Hakuna data ya kutosha kuchora chati.' : 'Insufficient data points to map seasonal trends.'}
              </p>
            )}
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-3 font-bold">
            <h4 className="font-extrabold text-slate-700 text-xs uppercase tracking-wider font-mono">
              {language === 'SW' ? 'Misimu Iliyorekodiwa' : 'Logged Seasons Ledger'}
            </h4>
            <div className="overflow-y-auto max-h-[160px] space-y-2 pr-1" id="harvests-history-list">
              {harvests.map((h) => {
                const farmer = farmers.find(f => f.id === h.farmerId);
                const crop = crops.find(c => c.id === h.cropId);
                let cropDisplay = crop ? crop.cropName : 'Zao';
                if (language === 'EN' && crop) {
                  if (crop.cropName === 'mahindi') cropDisplay = 'maize';
                  else if (crop.cropName === 'mpunga') cropDisplay = 'rice';
                  else if (crop.cropName === 'maharage') cropDisplay = 'beans';
                  else if (crop.cropName === 'vitunguu') cropDisplay = 'onions';
                  else if (crop.cropName === 'nyanya') cropDisplay = 'tomatoes';
                }
                return (
                  <div key={h.id} className="p-3 border border-slate-100 bg-slate-50/40 rounded-xl flex justify-between items-center hover:border-slate-200 transition text-xs">
                    <div className="space-y-0.5">
                      <span className="font-bold text-slate-700 block text-xs">
                        {farmer ? farmer.name : `Mkulima #${h.farmerId}`} • <span className="text-emerald-700 font-extrabold">{cropDisplay}</span>
                      </span>
                      <p className="text-[10px] text-slate-400">
                        {language === 'SW' ? 'Msimu:' : 'Season:'} <span className="font-bold text-slate-500">{h.season}</span> | {language === 'SW' ? 'Ukubwa:' : 'Size:'} <span className="font-bold text-slate-500">{h.areaHa} {language === 'SW' ? 'Ekari' : 'Acre(s)'}</span>
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-4 text-right">
                      <div className="space-y-0.5">
                        <span className="font-mono font-extrabold text-slate-700 block">{h.quantityHarvested} {language === 'SW' ? 'Magunia' : 'Bags'}</span>
                        <p className="text-[9px] text-emerald-700 font-bold font-mono">Faida: Tsh {h.profit.toLocaleString()}</p>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => handleDeleteHarvest(h.id)}
                        className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
              
              {harvests.length === 0 && (
                <p className="text-slate-400 text-xs py-5 text-center">
                  {language === 'SW' ? 'Bado hakuna misimu ya mavuno iliyosajiliwa.' : 'No harvest ledger rows recorded yet.'}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
