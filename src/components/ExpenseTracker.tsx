import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Wallet, 
  Sprout, 
  TrendingUp, 
  TrendingDown, 
  RefreshCw,
  Search,
  Download,
  PieChart as PieIcon,
  BarChart3,
  Coins,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ArrowUpDown,
  SlidersHorizontal,
  Calendar,
  Layers,
  HeartHandshake
} from 'lucide-react';
import { 
  ResponsiveContainer, 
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

interface Expense {
  id: number;
  farmerId: number;
  cropId?: number;
  category: string;
  amount: number;
  description: string;
  date: string;
}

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

export const ExpenseTracker: React.FC<{ farmers: any[], crops: any[], language: 'SW' | 'EN' }> = ({ farmers, crops, language }) => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [harvests, setHarvests] = useState<Harvest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  
  // Custom interactive state
  const [activeSubTab, setActiveSubTab] = useState<'ledger' | 'charts' | 'roi'>('ledger');
  const [selectedFarmer, setSelectedFarmer] = useState<string>('');
  const [selectedCrop, setSelectedCrop] = useState<string>('');
  
  // Filtering and Searching
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterFarmer, setFilterFarmer] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'highest' | 'lowest'>('newest');

  // Form state
  const [form, setForm] = useState({
    category: 'Mbolea (Fertilizers)',
    amount: '',
    description: ''
  });

  const fetchExpensesAndHarvests = async () => {
    setLoading(true);
    try {
      const [expRes, harvRes] = await Promise.all([
        fetch(`/api/expenses?userId=1`),
        fetch(`/api/harvests?userId=1`)
      ]);
      
      const expData = await expRes.json();
      const harvData = await harvRes.json();
      
      if (expData.success) {
        setExpenses(expData.expenses || []);
      }
      if (harvData.success) {
        setHarvests(harvData.harvests || []);
      }
    } catch (e) {
      console.error("Error fetching financial records:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpensesAndHarvests();
  }, []);

  useEffect(() => {
    if (farmers.length > 0 && !selectedFarmer) {
      setSelectedFarmer(farmers[0].id.toString());
    }
  }, [farmers]);

  const filteredCropsForForm = crops.filter(c => c.farmerId === Number(selectedFarmer));

  useEffect(() => {
    if (filteredCropsForForm.length > 0) {
      setSelectedCrop(filteredCropsForForm[0].id.toString());
    } else {
      setSelectedCrop('');
    }
  }, [selectedFarmer, crops]);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFarmer || !form.amount) return;

    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: "1",
          farmerId: Number(selectedFarmer),
          cropId: selectedCrop ? Number(selectedCrop) : null,
          category: form.category,
          amount: Number(form.amount),
          description: form.description
        })
      });
      const data = await res.json();
      if (data.success) {
        setForm({ ...form, amount: '', description: '' });
        fetchExpensesAndHarvests();
      }
    } catch (err) {
      alert(language === 'SW' ? 'Imeshindwa kusajili matumizi.' : 'Failed to record expense entry.');
    }
  };

  const handleDeleteExpense = async (id: number) => {
    const confirmationMsg = language === 'SW' 
      ? 'Je, una uhakika unataka kufuta rekodi hii ya matumizi?' 
      : 'Are you sure you want to delete this expense record?';
    if (!confirm(confirmationMsg)) return;
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchExpensesAndHarvests();
      }
    } catch (err) {
      alert(language === 'SW' ? 'Imeshindwa kufuta rekodi.' : 'Failed to delete record.');
    }
  };

  // Calculations
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalRevenue = harvests.reduce((sum, h) => sum + (h.revenue || 0), 0);
  const netProfit = totalRevenue - totalExpenses;
  const roiPercentage = totalExpenses > 0 ? Math.round((netProfit / totalExpenses) * 100) : 0;

  // Category aggregations for PieChart
  const getExpensesByCategory = () => {
    const categories: Record<string, number> = {};
    expenses.forEach((e) => {
      let catLabel = e.category;
      if (language === 'EN') {
        if (e.category.includes('Mbolea')) catLabel = 'Fertilizers';
        else if (e.category.includes('Mbegu')) catLabel = 'Seeds';
        else if (e.category.includes('Viuatilifu')) catLabel = 'Pesticides';
        else if (e.category.includes('Kazi')) catLabel = 'Labor';
        else if (e.category.includes('Mafuta')) catLabel = 'Fuel & Machine';
        else if (e.category.includes('Usafiri')) catLabel = 'Transport';
      } else {
        catLabel = e.category.replace(/\s*\(.*\)/, ''); // Remove English suffix for clean Swahili view
      }
      categories[catLabel] = (categories[catLabel] || 0) + e.amount;
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  };

  const pieData = getExpensesByCategory();
  const COLORS = ['#10b981', '#3b82f6', '#f43f5e', '#eab308', '#8b5cf6', '#06b6d4'];

  // Farmer-wise comparisons (Expenses vs Revenues) for BarChart
  const getFarmerComparisons = () => {
    const dataMap: Record<string, { name: string, gharama: number, mapato: number }> = {};
    
    farmers.forEach((f) => {
      dataMap[f.id] = { name: f.name.split(' ')[0], gharama: 0, mapato: 0 };
    });

    expenses.forEach((e) => {
      if (dataMap[e.farmerId]) {
        dataMap[e.farmerId].gharama += e.amount;
      }
    });

    harvests.forEach((h) => {
      if (dataMap[h.farmerId]) {
        dataMap[h.farmerId].mapato += h.revenue || 0;
      }
    });

    return Object.values(dataMap).filter(item => item.gharama > 0 || item.mapato > 0);
  };

  const barData = getFarmerComparisons();

  // Multi-criteria filters
  const getFilteredExpenses = () => {
    let list = [...expenses];

    if (filterCategory !== 'all') {
      list = list.filter(e => e.category === filterCategory);
    }

    if (filterFarmer !== 'all') {
      list = list.filter(e => e.farmerId === Number(filterFarmer));
    }

    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase();
      list = list.filter(e => {
        const farmer = farmers.find(f => f.id === e.farmerId);
        const crop = crops.find(c => c.id === e.cropId);
        return (
          e.description.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          (farmer && farmer.name.toLowerCase().includes(q)) ||
          (crop && crop.cropName.toLowerCase().includes(q))
        );
      });
    }

    // Sort order
    if (sortOrder === 'newest') {
      list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    } else if (sortOrder === 'oldest') {
      list.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    } else if (sortOrder === 'highest') {
      list.sort((a, b) => b.amount - a.amount);
    } else if (sortOrder === 'lowest') {
      list.sort((a, b) => a.amount - b.amount);
    }

    return list;
  };

  const filteredExpenses = getFilteredExpenses();

  // Export Ledger Function
  const exportLedger = () => {
    const header = language === 'SW' 
      ? "Mhasibu wa Matumizi - Daftari la Fedha za Kilimo\n==========================================\n"
      : "Expense Tracker Ledger - Farm Financial Statement\n================================================\n";
    
    let content = header;
    content += `${language === 'SW' ? 'Tarehe' : 'Date'} | ${language === 'SW' ? 'Mkulima' : 'Farmer'} | ${language === 'SW' ? 'Kundi la Matumizi' : 'Category'} | ${language === 'SW' ? 'Kiasi (Tsh)' : 'Amount (Tsh)'} | ${language === 'SW' ? 'Maelezo' : 'Description'}\n`;
    content += "---------------------------------------------------------------------------------------------------------\n";
    
    filteredExpenses.forEach(e => {
      const farmer = farmers.find(f => f.id === e.farmerId);
      const fName = farmer ? farmer.name : `ID: ${e.farmerId}`;
      content += `${e.date} | ${fName} | ${e.category} | ${e.amount.toLocaleString()} | ${e.description || '-'}\n`;
    });

    content += "\n==========================================\n";
    content += `${language === 'SW' ? 'Jumla ya Gharama kwenye Daftari' : 'Total General Ledger Expenses'}: Tsh ${filteredExpenses.reduce((s, x) => s + x.amount, 0).toLocaleString()}\n`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Daftari_la_Matumizi_${new Date().toISOString().split('T')[0]}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Farmer specific ROI breakdown for advice
  const getMhasibuAdvice = () => {
    const adviceList: { type: 'success' | 'warning' | 'info', sw: string, en: string }[] = [];

    const laborCost = expenses.filter(e => e.category.includes('Kazi')).reduce((sum, e) => sum + e.amount, 0);
    const fertilizerCost = expenses.filter(e => e.category.includes('Mbolea')).reduce((sum, e) => sum + e.amount, 0);

    const laborRatio = totalExpenses > 0 ? (laborCost / totalExpenses) : 0;
    const fertilizerRatio = totalExpenses > 0 ? (fertilizerCost / totalExpenses) : 0;

    if (netProfit > 0 && roiPercentage >= 40) {
      adviceList.push({
        type: 'success',
        sw: `🎉 Hongera sana! Faida halisi ya Tsh ${netProfit.toLocaleString()} inawakilisha Tija kubwa ya ROI ya ${roiPercentage}%. Kilimo cha msimu huu kina tija kubwa kifedha.`,
        en: `🎉 Excellent! Your net profit of Tsh ${netProfit.toLocaleString()} reflects a remarkable ROI of ${roiPercentage}%. Your operations are highly profitable.`
      });
    } else if (netProfit < 0) {
      adviceList.push({
        type: 'warning',
        sw: `⚠️ Tahadhari ya Kifedha: Matumizi yako ya jumla (Tsh ${totalExpenses.toLocaleString()}) yanazidi mapato ya mavuno (Tsh ${totalRevenue.toLocaleString()}). Una hasara ya Tsh ${Math.abs(netProfit).toLocaleString()}. Unahitaji kubana matumizi.`,
        en: `⚠️ Financial Warning: Your total expenditures (Tsh ${totalExpenses.toLocaleString()}) exceed harvest revenues (Tsh ${totalRevenue.toLocaleString()}). You face a loss of Tsh ${Math.abs(netProfit).toLocaleString()}. Cost rationalization is recommended.`
      });
    }

    if (laborRatio > 0.45) {
      adviceList.push({
        type: 'warning',
        sw: `👨‍🌾 Gharama za vibarua ziko juu sana (${Math.round(laborRatio * 100)}% ya bajeti yote). Fikiria mbinu za mseto au mitambo ya pamoja kupunguza kazi za mikono zilizozidi.`,
        en: `👨‍🌾 Labor & wages are exceptionally high (${Math.round(laborRatio * 100)}% of total budget). Consider collective farm mechanization or streamlined task scheduling.`
      });
    }

    if (fertilizerRatio > 0.35) {
      adviceList.push({
        type: 'info',
        sw: `🧪 Mbolea na pembejeo zinachukua ${Math.round(fertilizerRatio * 100)}% ya matumizi. Ushauri: Hakikisha unafanya Soil Test ili utumie kiasi sahihi kisayansi kuzuia upotevu wa mbolea.`,
        en: `🧪 Fertilizer and chemical inputs constitute ${Math.round(fertilizerRatio * 100)}% of expenditures. Tip: Acquire a soil analysis report to ensure optimal and precise fertilization.`
      });
    }

    if (expenses.length > 0 && harvests.length === 0) {
      adviceList.push({
        type: 'info',
        sw: `📈 Bado hakuna taarifa za mauzo ya mavuno zilizosajiliwa. Hakikisha unasajili mavuno na mauzo yake kwenye sehemu ya mavuno ili kulinganisha faida na gharama.`,
        en: `📈 No harvest revenue reports recorded yet. Make sure to input harvest sales within the harvest system to view direct cashflows and comparative profits.`
      });
    }

    return adviceList;
  };

  const mhasibuAdvice = getMhasibuAdvice();

  return (
    <div className="space-y-6" id="expense-tracker-root">
      {/* HEADER SECTION */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            💸 {language === 'SW' ? 'Mhasibu wa Matumizi & Tija' : 'Agri-Accounting & Financial Tracker'}
          </h2>
          <p className="text-slate-500 text-xs mt-1 leading-relaxed">
            {language === 'SW' 
              ? 'Msaidizi wako wa fedha anayesimamia daftari la gharama za kilimo, mapato ya mavuno, na uchambuzi wa ROI kwa kila mkulima.'
              : 'Your dedicated financial steward managing agricultural cost ledgers, harvest receipts, and precise ROI matrices.'}
          </p>
        </div>
        <button 
          type="button" 
          onClick={fetchExpensesAndHarvests}
          className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition flex items-center justify-center cursor-pointer shadow-xs border border-slate-200/50"
          title={language === 'SW' ? 'Sasisha Daftari' : 'Sync Ledger'}
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* FINANCIAL OVERVIEW GRID */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 text-xs font-bold">
        {/* CARD 1: TOTAL COSTS */}
        <div className="bg-gradient-to-br from-slate-700 to-slate-900 text-white rounded-2xl p-5 shadow-sm flex items-center justify-between border border-slate-800">
          <div className="space-y-1">
            <span className="font-extrabold uppercase tracking-wider opacity-80 text-[9px]">
              {language === 'SW' ? '📉 Jumla ya Gharama' : '📉 Total Expenses'}
            </span>
            <h3 className="text-2xl font-black font-mono">Tsh {totalExpenses.toLocaleString()}</h3>
            <p className="text-[10px] text-slate-400 font-normal">
              {language === 'SW' ? `${expenses.length} Rekodi za matumizi` : `${expenses.length} Expense records`}
            </p>
          </div>
          <Wallet size={34} className="opacity-20" />
        </div>

        {/* CARD 2: TOTAL REVENUE */}
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="font-extrabold uppercase tracking-wider opacity-80 text-[9px]">
              {language === 'SW' ? '📈 Jumla ya Mapato' : '📈 Total Sales Revenue'}
            </span>
            <h3 className="text-2xl font-black font-mono">Tsh {totalRevenue.toLocaleString()}</h3>
            <p className="text-[10px] text-emerald-100/80 font-normal">
              {language === 'SW' ? `${harvests.length} Mauzo ya mazao` : `${harvests.length} Recorded harvests`}
            </p>
          </div>
          <Coins size={34} className="opacity-20" />
        </div>

        {/* CARD 3: NET PROFIT */}
        <div className={`rounded-2xl p-5 shadow-sm flex items-center justify-between border ${
          netProfit >= 0 
            ? 'bg-blue-50 border-blue-100 text-blue-900' 
            : 'bg-rose-50 border-rose-100 text-rose-900'
        }`}>
          <div className="space-y-1">
            <span className="font-extrabold uppercase tracking-wider text-[9px] text-slate-400">
              {language === 'SW' ? '⚖️ Faida Halisi' : '⚖️ Net Profit/Loss'}
            </span>
            <h3 className={`text-2xl font-black font-mono ${netProfit >= 0 ? 'text-blue-700' : 'text-rose-700'}`}>
              {netProfit < 0 ? '-' : ''}Tsh {Math.abs(netProfit).toLocaleString()}
            </h3>
            <p className="text-[10px] text-slate-500 font-normal">
              {language === 'SW' ? 'Mapato kutoa gharama' : 'Revenue less expenses'}
            </p>
          </div>
          <TrendingUp size={34} className="opacity-15 text-blue-600" />
        </div>

        {/* CARD 4: ROI */}
        <div className={`rounded-2xl p-5 shadow-sm flex items-center justify-between border ${
          roiPercentage >= 0 
            ? 'bg-emerald-50 border-emerald-100 text-emerald-900' 
            : 'bg-rose-50 border-rose-100 text-rose-900'
        }`}>
          <div className="space-y-1">
            <span className="font-extrabold uppercase tracking-wider text-[9px] text-slate-400">
              {language === 'SW' ? '🎯 Kurudi kwa Uwekezaji' : '🎯 Return on Investment'}
            </span>
            <h3 className={`text-2xl font-black font-mono ${roiPercentage >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
              {roiPercentage}%
            </h3>
            <p className="text-[10px] text-slate-500 font-normal">
              {language === 'SW' ? 'Kiwango cha tija (ROI)' : 'Capital yield percentage'}
            </p>
          </div>
          {roiPercentage >= 0 ? (
            <TrendingUp size={34} className="opacity-20 text-emerald-600" />
          ) : (
            <TrendingDown size={34} className="opacity-20 text-rose-600" />
          )}
        </div>
      </div>

      {/* SUB-TABS NAVIGATION */}
      <div className="flex border-b border-slate-100 gap-1 overflow-x-auto pb-px">
        <button
          onClick={() => setActiveSubTab('ledger')}
          className={`px-5 py-3 text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap transition-all border-b-2 cursor-pointer ${
            activeSubTab === 'ledger' 
              ? 'border-emerald-600 text-emerald-600 bg-emerald-50/40 rounded-t-xl' 
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-t-xl'
          }`}
        >
          <FileText size={14} />
          {language === 'SW' ? 'Sajili na Daftari Kuu' : 'Ledger & Entry Form'}
        </button>
        <button
          onClick={() => setActiveSubTab('charts')}
          className={`px-5 py-3 text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap transition-all border-b-2 cursor-pointer ${
            activeSubTab === 'charts' 
              ? 'border-emerald-600 text-emerald-600 bg-emerald-50/40 rounded-t-xl' 
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-t-xl'
          }`}
        >
          <BarChart3 size={14} />
          {language === 'SW' ? 'Uchambuzi wa Chati' : 'Visual Analytics'}
        </button>
        <button
          onClick={() => setActiveSubTab('roi')}
          className={`px-5 py-3 text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap transition-all border-b-2 cursor-pointer ${
            activeSubTab === 'roi' 
              ? 'border-emerald-600 text-emerald-600 bg-emerald-50/40 rounded-t-xl' 
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-t-xl'
          }`}
        >
          <HeartHandshake size={14} />
          {language === 'SW' ? 'Ushauri & Tija (ROI)' : 'Mhasibu Advisory & ROI'}
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 text-xs animate-pulse">
          {language === 'SW' ? 'Tunapakia hifadhidata ya fedha za masoko...' : 'Syncing central farm accounting repository...'}
        </div>
      ) : (
        <>
          {/* TAB 1: LEDGER AND ENTRY FORM */}
          {activeSubTab === 'ledger' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
              
              {/* FORM ON THE LEFT */}
              <div className="lg:col-span-5 bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
                <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5 text-emerald-700">
                  <Plus size={16} />
                  {language === 'SW' ? 'Sajili Gharama Mpya' : 'Record New Expenditure'}
                </h3>
                
                <form onSubmit={handleAddExpense} className="space-y-3 text-xs">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500">{language === 'SW' ? 'Chagua Mkulima:' : 'Select Farmer:'}</label>
                    <select 
                      value={selectedFarmer} 
                      onChange={(e) => setSelectedFarmer(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-bold focus:outline-none focus:border-emerald-500 cursor-pointer"
                    >
                      <option value="">{language === 'SW' ? '-- Chagua Mkulima --' : '-- Choose Farmer --'}</option>
                      {farmers.map(f => <option key={f.id} value={f.id}>{f.name} ({f.village})</option>)}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500">{language === 'SW' ? 'Zao Litakalohusishwa:' : 'Associated Field Crop:'}</label>
                    <select 
                      value={selectedCrop} 
                      onChange={(e) => setSelectedCrop(e.target.value)}
                      disabled={!selectedFarmer || filteredCropsForForm.length === 0}
                      className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 capitalize disabled:opacity-50 font-bold focus:outline-none focus:border-emerald-500 cursor-pointer"
                    >
                      {filteredCropsForForm.length === 0 ? (
                        <option value="">{language === 'SW' ? 'Hakuna mazao yaliyosajiliwa' : 'No active crop fields'}</option>
                      ) : (
                        filteredCropsForForm.map(c => <option key={c.id} value={c.id}>{c.cropName} ({c.variety})</option>)
                      )}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500">
                      {language === 'SW' ? 'Kundi la Matumizi:' : 'Expense Category:'}
                    </label>
                    <select 
                      value={form.category} 
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-bold focus:outline-none focus:border-emerald-500 cursor-pointer"
                    >
                      <option value="Mbolea (Fertilizers)">🧪 {language === 'SW' ? 'Mbolea (Fertilizers)' : 'Mbolea (Fertilizers)'}</option>
                      <option value="Mbegu (Seeds)">🌽 {language === 'SW' ? 'Mbegu (Seeds)' : 'Mbegu (Seeds)'}</option>
                      <option value="Viuatilifu (Pesticides)">🐛 {language === 'SW' ? 'Viuatilifu (Pesticides)' : 'Viuatilifu (Pesticides)'}</option>
                      <option value="Kazi/Vibarua (Labor)">👨‍🌾 {language === 'SW' ? 'Kazi/Vibarua (Labor)' : 'Kazi/Vibarua (Labor)'}</option>
                      <option value="Mafuta/Mashine (Fuel)">⛽ {language === 'SW' ? 'Mafuta/Mashine (Fuel)' : 'Mafuta/Mashine (Fuel)'}</option>
                      <option value="Usafiri (Transport)">🚚 {language === 'SW' ? 'Usafiri (Transport)' : 'Usafiri (Transport)'}</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500">{language === 'SW' ? 'Kiasi cha Fedha (Tsh):' : 'Amount (Tsh):'}</label>
                    <input 
                      type="number" 
                      required 
                      placeholder="mf: 75000"
                      value={form.amount} 
                      onChange={(e) => setForm({ ...form, amount: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-mono font-extrabold text-emerald-800 text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-500">{language === 'SW' ? 'Maelezo ya Matumizi:' : 'Description details:'}</label>
                    <textarea 
                      placeholder={language === 'SW' ? "mf: Kununua mifuko 2 ya mbolea ya Minjingu..." : "e.g., Purchased 2 bags of Minjingu..."}
                      value={form.description} 
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 h-20 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!selectedFarmer}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    <Plus size={15} />
                    <span>{language === 'SW' ? 'Sajili Gharama Hii' : 'Commit Ledger Entry'}</span>
                  </button>
                </form>
              </div>

              {/* SEARCHABLE LEDGER ON THE RIGHT */}
              <div className="lg:col-span-7 bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
                
                {/* Advanced search controls */}
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <h3 className="font-extrabold text-slate-700 text-xs uppercase tracking-wider font-mono">
                      {language === 'SW' ? 'Daftari Kuu la Matumizi' : 'General Ledger Account Book'}
                    </h3>
                    
                    <button
                      onClick={exportLedger}
                      disabled={filteredExpenses.length === 0}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold rounded-lg transition flex items-center gap-1 cursor-pointer border border-slate-200/50 disabled:opacity-50"
                    >
                      <Download size={12} />
                      {language === 'SW' ? 'Pakua Daftari (TXT)' : 'Export Ledger'}
                    </button>
                  </div>

                  {/* Multi-Criteria Filters Layout */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                    {/* Search box */}
                    <div className="flex items-center gap-1.5 border border-slate-100 rounded-lg px-2 py-1.5 bg-slate-50">
                      <Search size={13} className="text-slate-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={language === 'SW' ? 'Tafuta maelezo...' : 'Search ledger...'}
                        className="bg-transparent w-full focus:outline-none text-[11px] text-slate-700 font-medium"
                      />
                    </div>

                    {/* Filter Category */}
                    <select
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="border border-slate-100 rounded-lg px-2 py-1.5 bg-slate-50 font-semibold text-slate-600 focus:outline-none"
                    >
                      <option value="all">{language === 'SW' ? 'Makundi Yote' : 'All Categories'}</option>
                      <option value="Mbolea (Fertilizers)">🧪 {language === 'SW' ? 'Mbolea' : 'Fertilizers'}</option>
                      <option value="Mbegu (Seeds)">🌽 {language === 'SW' ? 'Mbegu' : 'Seeds'}</option>
                      <option value="Viuatilifu (Pesticides)">🐛 {language === 'SW' ? 'Viuatilifu' : 'Pesticides'}</option>
                      <option value="Kazi/Vibarua (Labor)">👨‍🌾 {language === 'SW' ? 'Vibarua' : 'Labor'}</option>
                      <option value="Mafuta/Mashine (Fuel)">⛽ {language === 'SW' ? 'Mashine/Mafuta' : 'Fuel'}</option>
                      <option value="Usafiri (Transport)">🚚 {language === 'SW' ? 'Usafiri' : 'Transport'}</option>
                    </select>

                    {/* Sort Order */}
                    <select
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value as any)}
                      className="border border-slate-100 rounded-lg px-2 py-1.5 bg-slate-50 font-semibold text-slate-600 focus:outline-none"
                    >
                      <option value="newest">{language === 'SW' ? 'Mpya Kwanza' : 'Newest First'}</option>
                      <option value="oldest">{language === 'SW' ? 'Zamani Kwanza' : 'Oldest First'}</option>
                      <option value="highest">{language === 'SW' ? 'Gharama ya Juu' : 'Highest Cost'}</option>
                      <option value="lowest">{language === 'SW' ? 'Gharama ya Chini' : 'Lowest Cost'}</option>
                    </select>
                  </div>
                </div>

                {/* LEDGER LIST */}
                <div className="overflow-y-auto max-h-[320px] space-y-2 pr-1" id="expenses-ledger-list">
                  {filteredExpenses.map((e) => {
                    const farmer = farmers.find(f => f.id === e.farmerId);
                    const crop = crops.find(c => c.id === e.cropId);
                    
                    let categoryDisplay = e.category;
                    if (language === 'EN') {
                      if (e.category.includes('Mbolea')) categoryDisplay = '🧪 Fertilizers';
                      else if (e.category.includes('Mbegu')) categoryDisplay = '🌽 Seeds';
                      else if (e.category.includes('Viuatilifu')) categoryDisplay = '🐛 Pesticides';
                      else if (e.category.includes('Kazi')) categoryDisplay = '👨‍🌾 Labor & Wages';
                      else if (e.category.includes('Mafuta')) categoryDisplay = '⛽ Fuel & Machine';
                      else if (e.category.includes('Usafiri')) categoryDisplay = '🚚 Transport';
                    } else {
                      categoryDisplay = e.category.replace(/\s*\(.*\)/, '');
                    }

                    return (
                      <div key={e.id} className="p-3 border border-slate-100 bg-slate-50/50 rounded-xl flex justify-between items-center hover:border-slate-200 transition text-xs">
                        <div className="space-y-1 pr-3">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 font-extrabold rounded-md text-[9px] uppercase tracking-wider">
                              {categoryDisplay}
                            </span>
                            <span className="font-extrabold text-slate-700 text-xs">
                              {farmer ? farmer.name : `Farmer #${e.farmerId}`}
                            </span>
                            {crop && (
                              <span className="text-[10px] text-slate-400 font-bold bg-slate-100 px-1.5 py-0.5 rounded-sm">
                                🌾 {crop.cropName}
                              </span>
                            )}
                          </div>
                          {e.description && <p className="text-slate-500 text-[10px] italic">"{e.description}"</p>}
                          
                          <div className="flex items-center gap-1 text-[9px] text-slate-400">
                            <Calendar size={10} />
                            <span className="font-mono font-medium">{e.date}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-mono font-extrabold text-slate-800 text-xs">
                            Tsh {e.amount.toLocaleString()}
                          </span>
                          <button 
                            type="button" 
                            onClick={() => handleDeleteExpense(e.id)}
                            className="p-1.5 hover:bg-rose-50 text-rose-500 rounded-lg transition cursor-pointer"
                            title={language === 'SW' ? 'Futa' : 'Delete'}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  
                  {filteredExpenses.length === 0 && (
                    <div className="text-center text-slate-400 py-20 text-xs flex flex-col items-center justify-center gap-2">
                      <SlidersHorizontal size={28} className="text-slate-300" />
                      <span>
                        {language === 'SW' ? 'Hakuna kumbukumbu za matumizi zinazolingana na vichujio vyako.' : 'No expense logs matching selected filters.'}
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-[11px] font-mono text-slate-500 font-bold">
                  <span>{language === 'SW' ? 'Matokeo Yaliyoonekana:' : 'Records Displayed:'}</span>
                  <span className="text-slate-700">{filteredExpenses.length} / {expenses.length}</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: VISUAL CHARTS */}
          {activeSubTab === 'charts' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
              {/* Category Expense Breakdown - PieChart */}
              <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <h3 className="font-extrabold text-slate-700 text-xs uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <PieIcon size={16} className="text-emerald-600" />
                    {language === 'SW' ? 'Mgawanyo wa Matumizi kwa Makundi' : 'Expenditure Breakdown by Category'}
                  </h3>
                </div>

                {pieData.length > 0 ? (
                  <div className="h-[280px] flex flex-col sm:flex-row items-center gap-4">
                    <div className="w-full sm:w-1/2 h-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={90}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value: number) => `Tsh ${value.toLocaleString()}`} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    {/* Pie Legend custom */}
                    <div className="w-full sm:w-1/2 space-y-2 max-h-[240px] overflow-y-auto pr-1">
                      {pieData.map((entry, index) => {
                        const percent = totalExpenses > 0 ? Math.round((entry.value / totalExpenses) * 100) : 0;
                        return (
                          <div key={entry.name} className="flex items-center justify-between text-xs p-1.5 hover:bg-slate-50 rounded-lg">
                            <div className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                              <span className="font-bold text-slate-600 truncate max-w-[100px] sm:max-w-[140px]">{entry.name}</span>
                            </div>
                            <div className="text-right font-mono text-[11px]">
                              <span className="font-black text-slate-800">Tsh {entry.value.toLocaleString()}</span>
                              <span className="text-[10px] text-slate-400 font-bold block">({percent}%)</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="py-24 text-center text-slate-400 text-xs">
                    {language === 'SW' ? 'Hakuna takwimu za kuchora chati bado.' : 'No category stats available to visualize yet.'}
                  </div>
                )}
              </div>

              {/* Farmer Costs vs Revenues - BarChart */}
              <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <h3 className="font-extrabold text-slate-700 text-xs uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <BarChart3 size={16} className="text-emerald-600" />
                    {language === 'SW' ? 'Matumizi vs Mapato kwa Mkulima (Tsh)' : 'Farmer Cost vs Sales Receipt Matrix'}
                  </h3>
                </div>

                {barData.length > 0 ? (
                  <div className="h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={barData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 'bold', fill: '#64748b' }} stroke="#e2e8f0" />
                        <YAxis tick={{ fontSize: 9, fill: '#64748b' }} stroke="#e2e8f0" />
                        <Tooltip formatter={(value: number) => `Tsh ${value.toLocaleString()}`} />
                        <Legend wrapperStyle={{ fontSize: 10, fontWeight: 'bold' }} />
                        <Bar dataKey="gharama" name={language === 'SW' ? 'Gharama' : 'Expenses'} fill="#e11d48" radius={[3, 3, 0, 0]} />
                        <Bar dataKey="mapato" name={language === 'SW' ? 'Mapato' : 'Sales Revenue'} fill="#10b981" radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="py-24 text-center text-slate-400 text-xs">
                    {language === 'SW' ? 'Sajili gharama na mauzo ya mavuno kulinganisha matokeo.' : 'Log cost ledgers and harvest revenues to view comparative comparisons.'}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 3: MHASIBU ADVISORY & ROI */}
          {activeSubTab === 'roi' && (
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-6 animate-fade-in">
              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5 uppercase tracking-wider font-mono">
                  <HeartHandshake size={18} className="text-emerald-600 animate-pulse" />
                  {language === 'SW' ? 'Ushauri na Uchambuzi wa Mhasibu wa Kilimo' : 'Farm Accountant Financial Health & Audit'}
                </h3>
                <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full font-mono">
                  {language === 'SW' ? 'Uchambuzi wa Kiotomatiki' : 'Automated Review'}
                </span>
              </div>

              {/* Advice Box Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* Insights and alerts */}
                <div className="md:col-span-7 space-y-3.5">
                  <h4 className="font-extrabold text-slate-700 text-xs uppercase tracking-wider font-mono">
                    📋 {language === 'SW' ? 'Tathmini ya Mzunguko wa Fedha' : 'Cash Flow Evaluation'}
                  </h4>

                  <div className="space-y-3">
                    {mhasibuAdvice.map((adv, idx) => (
                      <div 
                        key={idx}
                        className={`p-4 rounded-xl border flex items-start gap-3 text-xs leading-relaxed ${
                          adv.type === 'success' 
                            ? 'bg-emerald-50/50 border-emerald-100 text-emerald-900' 
                            : adv.type === 'warning'
                              ? 'bg-rose-50/40 border-rose-100 text-rose-950'
                              : 'bg-blue-50/40 border-blue-100 text-blue-900'
                        }`}
                      >
                        {adv.type === 'success' && <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />}
                        {adv.type === 'warning' && <AlertTriangle size={16} className="text-rose-600 shrink-0 mt-0.5" />}
                        {adv.type === 'info' && <Layers size={16} className="text-blue-600 shrink-0 mt-0.5" />}
                        <p>{language === 'SW' ? adv.sw : adv.en}</p>
                      </div>
                    ))}

                    {mhasibuAdvice.length === 0 && (
                      <p className="text-slate-400 text-xs py-6 italic text-center">
                        {language === 'SW' ? 'Hakuna taarifa za kutosha kutoa uchambuzi kwa sasa.' : 'Insufficient financial entries to compile dynamic health statements.'}
                      </p>
                    )}
                  </div>
                </div>

                {/* Practical farm accounting education card */}
                <div className="md:col-span-5 bg-slate-50 border border-slate-100 rounded-2xl p-5 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase text-emerald-800 bg-emerald-100/60 px-2 py-0.5 rounded-md inline-block tracking-wider font-mono">
                      {language === 'SW' ? 'Elimu ya Fedha ya Kilimo' : 'Farm Financial Literacy'}
                    </span>
                    <h5 className="font-extrabold text-slate-800 text-xs mt-1">
                      {language === 'SW' ? 'Nini maana ya ROI katika kilimo?' : 'What does ROI mean for farmers?'}
                    </h5>
                    <p className="text-[11px] text-slate-500 leading-normal">
                      {language === 'SW' 
                        ? 'Return on Investment (ROI) inakusaidia kuelewa kila Shilingi 1 unayowekeza kwenye shamba (kununua mbegu au vibarua) inakurudishia faida kiasi gani. ROI ya 100% inamaanisha umerudisha mtaji wako mara mbili.'
                        : 'Return on Investment (ROI) calculates how much profit is returned for every Shilling invested in farm resources. A 100% ROI means you have doubled your input capital through successful crop yield sales.'}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center gap-2 text-[10px] text-slate-400">
                    <Coins size={12} className="text-emerald-600" />
                    <span>
                      {language === 'SW' ? 'Mhasibu wa Smart Irrigation - Tanzania' : 'Smart Irrigation Tanzania Finance Console'}
                    </span>
                  </div>
                </div>

              </div>
            </div>
          )}

        </>
      )}
    </div>
  );
};
