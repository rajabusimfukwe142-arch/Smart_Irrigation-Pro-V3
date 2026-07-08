import React, { useState, useEffect } from 'react';
import { Crop, Farmer, Schedule } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  Legend, ResponsiveContainer, PieChart, Pie, Cell 
} from 'recharts';
import { 
  Users, Landmark, Sprout, AlertOctagon, BrainCircuit, 
  CloudSun, Thermometer, Droplets, MapPin, CheckCircle,
  Inbox, Mail, Phone, Trash2, Calendar, RefreshCw
} from 'lucide-react';

interface AdminDashboardProps {
  farmers: Farmer[];
  crops: Crop[];
  schedules: Schedule[];
  language: 'SW' | 'EN';
}

interface ContactMessage {
  id: number;
  name: string;
  phone: string;
  email: string;
  message: string;
  date: string;
  status: string;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  farmers,
  crops,
  schedules: _schedules,
  language
}) => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState<boolean>(false);

  const fetchMessages = async () => {
    setLoadingMessages(true);
    try {
      const res = await fetch('/api/contact');
      const data = await res.json();
      if (data.success) {
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error("Error fetching contact messages:", err);
    } finally {
      setLoadingMessages(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleDeleteMessage = async (id: number) => {
    if (window.confirm(language === 'SW' ? 'Je, una uhakika unataka kufuta ujumbe huu?' : 'Are you sure you want to delete this message?')) {
      try {
        const res = await fetch(`/api/contact/${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.success) {
          setMessages(messages.filter(m => m.id !== id));
        }
      } catch (err) {
        console.error("Error deleting message:", err);
      }
    }
  };

  // 1. Calculate general administrative statistics
  const totalFarmers = farmers.length;
  const totalFarms = crops.length; // Each crop record belongs to a distinct farm plot
  
  // Count distinct crop types
  const cropTypes = Array.from(new Set(crops.map(c => c.cropName.toLowerCase())));
  const totalCropsCount = cropTypes.length;

  // Drought areas are those with moisture < 40
  const droughtAreasCount = crops.filter(c => (c.moisture ?? 60) < (c.moistureThreshold || 40)).length;

  // Estimated AI advisory sent count
  const aiAdvicesCount = totalFarms * 3 + 5; // Static tracking + simulated base

  // 2. Regional weather reports
  const regionsSummary = [
    { region: 'Morogoro', temp: '29.5°C', humidity: '72%', status: 'Mvua Kidogo', alert: 'Hakuna' },
    { region: 'Dodoma', temp: '33.1°C', humidity: '42%', status: 'Jua Kali', alert: '🟡 Ukame Mundemu' },
    { region: 'Mbeya', temp: '24.2°C', humidity: '65%', status: 'Unyevunyevu', alert: 'Hakuna' },
    { region: 'Arusha', temp: '22.8°C', humidity: '58%', status: 'Baridi', alert: 'Hakuna' },
    { region: 'Sumbawanga', temp: '25.0°C', humidity: '60%', status: 'Mawingu', alert: 'Hakuna' },
    { region: 'Iringa', temp: '23.5°C', humidity: '52%', status: 'Mvua', alert: '🔴 Mvua Kubwa' }
  ];

  // 3. Prepare Chart Data - Crop Breakdown
  const cropCountData = crops.reduce((acc: any[], crop) => {
    const existing = acc.find(item => item.name.toLowerCase() === crop.cropName.toLowerCase());
    const displayLabel = language === 'SW' 
      ? (crop.cropName === 'mahindi' ? 'Mahindi' : crop.cropName === 'nyanya' ? 'Nyanya' : crop.cropName === 'mpunga' ? 'Mpunga' : crop.cropName)
      : crop.cropName.charAt(0).toUpperCase() + crop.cropName.slice(1);

    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: displayLabel, value: 1 });
    }
    return acc;
  }, []);

  // 4. Prepare Chart Data - Irrigation Method Water Use efficiency
  // Simulated average liters saved by method
  const efficiencyData = [
    { name: language === 'SW' ? 'Matone (Drip)' : 'Drip', efficiency: 95, consumption: 25 },
    { name: language === 'SW' ? 'Mizunguko (Sprinkler)' : 'Sprinkler', efficiency: 75, consumption: 48 },
    { name: language === 'SW' ? 'Mifereji (Flood)' : 'Flood Irrigation', efficiency: 40, consumption: 90 },
    { name: language === 'SW' ? 'Kutegemea Mvua' : 'Rain-fed', efficiency: 100, consumption: 0 }
  ];

  const COLORS = ['#0d9488', '#0ea5e9', '#f59e0b', '#10b981', '#ec4899', '#8b5cf6'];

  return (
    <div className="space-y-6" id="admin-dashboard-root">
      {/* Top Banner */}
      <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-2xs">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
          ⚙️ {language === 'SW' ? 'Dashibodi ya Msimamizi' : 'Administrator Dashboard'}
        </h2>
        <p className="text-slate-500 text-sm mt-0.5">
          {language === 'SW' ? 'Tathmini na udhibiti wa takwimu nzima za mfumo wa umwagiliaji nchini Tanzania.' : 'Review and manage nationwide statistics, regional weather warnings, and crop health indexes.'}
        </p>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {/* Total Farmers */}
        <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-2xs flex items-center gap-3">
          <div className="p-3 bg-teal-50 rounded-lg text-teal-600 shrink-0">
            <Users size={20} />
          </div>
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">{language === 'SW' ? 'Wakulima' : 'Farmers'}</span>
            <span className="text-xl font-extrabold text-slate-800 font-mono block">{totalFarmers}</span>
          </div>
        </div>

        {/* Registered Farms */}
        <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-2xs flex items-center gap-3">
          <div className="p-3 bg-blue-50 rounded-lg text-blue-600 shrink-0">
            <Landmark size={20} />
          </div>
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">{language === 'SW' ? 'Mashamba' : 'Farms'}</span>
            <span className="text-xl font-extrabold text-slate-800 font-mono block">{totalFarms}</span>
          </div>
        </div>

        {/* Crops count */}
        <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-2xs flex items-center gap-3">
          <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600 shrink-0">
            <Sprout size={20} />
          </div>
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">{language === 'SW' ? 'Mazao' : 'Crops'}</span>
            <span className="text-xl font-extrabold text-slate-800 font-mono block">{totalCropsCount}</span>
          </div>
        </div>

        {/* Drought areas */}
        <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-2xs flex items-center gap-3">
          <div className="p-3 bg-amber-50 rounded-lg text-amber-600 shrink-0">
            <AlertOctagon size={20} className={droughtAreasCount > 0 ? 'animate-bounce' : ''} />
          </div>
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">{language === 'SW' ? 'Wastani Ukame' : 'Drought Alerts'}</span>
            <span className={`text-xl font-extrabold font-mono block ${droughtAreasCount > 0 ? 'text-amber-600' : 'text-slate-850'}`}>{droughtAreasCount}</span>
          </div>
        </div>

        {/* AI Recommendations */}
        <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-2xs flex items-center gap-3">
          <div className="p-3 bg-purple-50 rounded-lg text-purple-600 shrink-0">
            <BrainCircuit size={20} />
          </div>
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">{language === 'SW' ? 'Ushauri AI' : 'AI Advice Sent'}</span>
            <span className="text-xl font-extrabold text-slate-800 font-mono block">{aiAdvicesCount}</span>
          </div>
        </div>
      </div>

      {/* Visual Analytics Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Crop Variety Breakdown (Pie Chart) */}
        <div className="lg:col-span-5 bg-white border border-slate-100 rounded-xl p-5 shadow-xs space-y-4">
          <h3 className="font-extrabold text-slate-800 text-sm border-b border-slate-50 pb-2">
            🌱 {language === 'SW' ? 'Mgawanyo wa Mazao Mapya' : 'Crop Diversity Profile'}
          </h3>

          <div className="h-64 flex justify-center items-center">
            {cropCountData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={cropCountData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {cropCountData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} ${language === 'SW' ? 'Shamba' : 'Plots'}`, 'Idadi']} />
                  <Legend verticalAlign="bottom" height={36} iconSize={10} iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-slate-400 text-xs text-center">{language === 'SW' ? 'Hakuna data ya mazao' : 'No crop data available'}</div>
            )}
          </div>
        </div>

        {/* Irrigation Efficiency (Bar Chart) */}
        <div className="lg:col-span-7 bg-white border border-slate-100 rounded-xl p-5 shadow-xs space-y-4">
          <h3 className="font-extrabold text-slate-800 text-sm border-b border-slate-50 pb-2">
            💧 {language === 'SW' ? 'Ufanisi wa Mifumo ya Umwagiliaji' : 'Irrigation Water Usage and Efficiency'}
          </h3>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={efficiencyData}
                margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip />
                <Legend iconSize={10} wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                <Bar dataKey="efficiency" name={language === 'SW' ? 'Ufanisi (%)' : 'Efficiency Index (%)'} fill="#0d9488" radius={[4, 4, 0, 0]} />
                <Bar dataKey="consumption" name={language === 'SW' ? 'Uharibifu Maji (L/m)' : 'Water Loss Index'} fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Regional Weather and Drought Alerts Panel */}
      <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs space-y-4">
        <h3 className="font-extrabold text-slate-800 text-sm border-b border-slate-50 pb-2 flex items-center gap-1.5">
          <CloudSun size={16} className="text-amber-500 animate-pulse" />
          {language === 'SW' ? 'Hali ya Hewa na Tahadhari za Ukame Mikoani' : 'Regional Climate Summary & Drought Warning Monitor'}
        </h3>

        <div className="overflow-x-auto border border-slate-50 rounded-xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 text-slate-500 border-b border-slate-150 font-bold">
                <th className="p-3.5"><MapPin size={13} className="inline mr-1" />{language === 'SW' ? 'Mkoa' : 'Region'}</th>
                <th className="p-3.5"><Thermometer size={13} className="inline mr-1" />{language === 'SW' ? 'Joto la Kati' : 'Mean Temperature'}</th>
                <th className="p-3.5"><Droplets size={13} className="inline mr-1" />{language === 'SW' ? 'Unyevu wa Hewa' : 'Relative Humidity'}</th>
                <th className="p-3.5">{language === 'SW' ? 'Hali Halisi' : 'Conditions'}</th>
                <th className="p-3.5">{language === 'SW' ? 'Arifa / Hali ya Hatari' : 'Alert / Disaster Index'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {regionsSummary.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 transition font-medium text-slate-700">
                  <td className="p-3.5 font-extrabold text-slate-800">{item.region}</td>
                  <td className="p-3.5 font-mono">{item.temp}</td>
                  <td className="p-3.5 font-mono">{item.humidity}</td>
                  <td className="p-3.5">
                    <span className="px-2 py-1 bg-slate-50 rounded-md font-bold text-slate-600 text-[10px]">
                      {item.status}
                    </span>
                  </td>
                  <td className="p-3.5">
                    {item.alert === 'Hakuna' ? (
                      <span className="text-emerald-600 font-bold text-[10px] bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-sm flex items-center gap-1 w-max">
                        <CheckCircle size={10} />
                        {language === 'SW' ? 'Salama (Green)' : 'Safe (Normal)'}
                      </span>
                    ) : (
                      <span className="text-amber-700 font-extrabold text-[10px] bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-sm flex items-center gap-1 w-max animate-pulse">
                        <AlertOctagon size={10} />
                        {item.alert}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Website Inquiries Section */}
      <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex justify-between items-center border-b border-slate-50 pb-2">
          <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
            <Inbox size={16} className="text-emerald-600" />
            {language === 'SW' ? '📩 Sanduku la Ujumbe wa Tovuti (Landing Page)' : '📩 Website Inquiries Inbox'}
          </h3>
          <button 
            onClick={fetchMessages}
            disabled={loadingMessages}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl text-xs font-bold transition disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw size={12} className={loadingMessages ? "animate-spin text-emerald-600" : "text-slate-500"} />
            <span>{language === 'SW' ? 'Pakia upya' : 'Refresh'}</span>
          </button>
        </div>

        {loadingMessages && messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 gap-2">
            <RefreshCw size={24} className="animate-spin text-emerald-600" />
            <p className="text-xs text-slate-400 font-bold">
              {language === 'SW' ? 'Inapakia ujumbe wa wateja...' : 'Loading contact messages...'}
            </p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-450">
              <Inbox size={20} />
            </div>
            <div>
              <p className="text-slate-700 font-bold text-xs">
                {language === 'SW' ? 'Sanduku la Ujumbe liko tupu' : 'No inquiry messages found'}
              </p>
              <p className="text-slate-400 text-[11px] mt-0.5">
                {language === 'SW' ? 'Ujumbe wowote utakaoandikwa kwenye Landing Page utatokea hapa!' : 'Incoming inquiries from the landing page will appear here.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {messages.map((msg) => (
              <div key={msg.id} className="border border-slate-100 rounded-xl p-4 hover:shadow-xs transition relative group bg-slate-50/50">
                <button 
                  onClick={() => handleDeleteMessage(msg.id)}
                  className="absolute top-3 right-3 p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                  title={language === 'SW' ? 'Futa ujumbe' : 'Delete message'}
                >
                  <Trash2 size={14} />
                </button>
                <div className="space-y-2 text-xs">
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-700 font-bold flex items-center justify-center text-sm uppercase">
                      {msg.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-800 text-sm leading-tight">{msg.name}</h4>
                      <p className="text-[10px] text-slate-400 font-bold flex items-center gap-1 mt-0.5">
                        <Calendar size={10} />
                        {new Date(msg.date).toLocaleString(language === 'SW' ? 'sw-TZ' : 'en-US')}
                      </p>
                    </div>
                  </div>
                  
                  <div className="border-t border-slate-100/80 pt-2 space-y-1.5">
                    {msg.phone && (
                      <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                        <Phone size={11} className="text-slate-400" />
                        <a href={`tel:${msg.phone}`} className="hover:underline hover:text-emerald-700 font-mono text-[11px]">
                          {msg.phone}
                        </a>
                      </div>
                    )}
                    {msg.email && (
                      <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                        <Mail size={11} className="text-slate-400" />
                        <a href={`mailto:${msg.email}`} className="hover:underline hover:text-emerald-700">
                          {msg.email}
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="bg-white border border-slate-100 p-3 rounded-lg text-slate-700 leading-relaxed font-medium mt-1 whitespace-pre-line">
                    {msg.message}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
