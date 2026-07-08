import React, { useState, useEffect } from 'react';
import { Users, Plus, UserPlus, Send, MessageSquare, Trash2, RefreshCw } from 'lucide-react';

interface Group {
  id: number;
  groupName: string;
  description: string;
  village: string;
  memberCount: number;
  members?: any[];
}

export const FarmerGroups: React.FC<{ farmers: any[], language: 'SW' | 'EN' }> = ({ farmers, language }) => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeGroup, setActiveGroup] = useState<Group | null>(null);
  
  // Modals / forms
  const [creating, setCreating] = useState<boolean>(false);
  const [addingMember, setAddingMember] = useState<boolean>(false);
  const [sendingSms, setSendingSms] = useState<boolean>(false);
  
  const [newGroupForm, setNewGroupForm] = useState({ name: '', description: '', village: '' });
  const [selectedFarmer, setSelectedFarmer] = useState<string>('');
  const [bulkSmsMessage, setBulkSmsMessage] = useState<string>('');

  // Set default bulk sms message on language load
  useEffect(() => {
    setBulkSmsMessage(
      language === 'SW'
        ? 'Ndugu Mwanakikundi, mkutano wa dharura wa umwagiliaji utafanyika kesho saa 9 alasiri kwenye ofisi ya kijiji. - Kilimo Smart'
        : 'Dear Cooperative Member, an emergency smart irrigation briefing will hold tomorrow at 3:00 PM at the village assembly hall. - Kilimo Smart'
    );
  }, [language]);

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/farmer-groups?userId=1`);
      const data = await res.json();
      if (data.success) {
        setGroups(data.groups || []);
        if (data.groups && data.groups.length > 0) {
          const currentActive = activeGroup 
            ? data.groups.find((g: any) => g.id === activeGroup.id) 
            : null;
          setActiveGroup(currentActive || data.groups[0]);
        } else {
          setActiveGroup(null);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupForm.name || !newGroupForm.village) return;

    try {
      const res = await fetch('/api/farmer-groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: "1",
          groupName: newGroupForm.name,
          description: newGroupForm.description,
          village: newGroupForm.village
        })
      });
      const data = await res.json();
      if (data.success) {
        setNewGroupForm({ name: '', description: '', village: '' });
        setCreating(false);
        fetchGroups();
      }
    } catch (err) {
      alert(language === 'SW' ? 'Imeshindwa kuunda kikundi.' : 'Failed to register cooperative group.');
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGroup || !selectedFarmer) return;

    try {
      const res = await fetch('/api/farmer-groups/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          groupId: activeGroup.id,
          farmerId: Number(selectedFarmer)
        })
      });
      const data = await res.json();
      if (data.success) {
        setAddingMember(false);
        fetchGroups();
      } else {
        alert(data.error || (language === 'SW' ? 'Hitilafu ya kuongeza mwanachama.' : 'Error adding group member.'));
      }
    } catch (err) {
      alert(language === 'SW' ? 'Imeshindwa kuongeza mwanachama.' : 'Failed to register group member.');
    }
  };

  const handleDeleteGroup = async (id: number) => {
    const confirmMsg = language === 'SW'
      ? 'Je, una uhakika unataka kufuta kikundi hiki cha ushirika?'
      : 'Are you sure you want to delete this cooperative association?';
    if (!confirm(confirmMsg)) return;
    try {
      const res = await fetch(`/api/farmer-groups/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchGroups();
      }
    } catch (err) {
      alert(language === 'SW' ? 'Futa kikundi imeshindwa.' : 'Failed to delete cooperative group.');
    }
  };

  const handleSendBulkSms = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGroup || !activeGroup.members || activeGroup.members.length === 0 || !bulkSmsMessage) return;

    setSendingSms(true);
    let successCount = 0;

    for (const member of activeGroup.members) {
      try {
        const res = await fetch('/api/send-sms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: member.phone,
            message: bulkSmsMessage
          })
        });
        const data = await res.json();
        if (data.success) {
          successCount++;
        }
      } catch (err) {
        console.error("Bulk SMS error for:", member.name);
      }
    }

    setSendingSms(false);
    const successMsg = language === 'SW'
      ? `Bulk SMS imekamilika! SMS zimetumwa kwa wanachama ${successCount} kati ya ${activeGroup.members.length}.`
      : `Bulk SMS completed! Successfully dispatched text messages to ${successCount} out of ${activeGroup.members.length} members.`;
    alert(successMsg);
    setBulkSmsMessage(
      language === 'SW'
        ? 'Ndugu Mwanakikundi, mkutano wa dharura wa umwagiliaji utafanyika kesho saa 9 alasiri kwenye ofisi ya kijiji. - Kilimo Smart'
        : 'Dear Cooperative Member, an emergency smart irrigation briefing will hold tomorrow at 3:00 PM at the village assembly hall. - Kilimo Smart'
    );
  };

  return (
    <div className="space-y-6 animate-fade-in" id="farmer-groups-root">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            👥 {language === 'SW' ? 'Vikundi vya Wakulima (Cooperative Groups)' : 'Farmer Cooperatives'}
          </h2>
          <p className="text-slate-500 text-xs mt-1">
            {language === 'SW' 
              ? 'Unda vyama vya ushirika vya kijiji, kagua wanachama, na tuma ujumbe wa SMS kwa pamoja kwa dharura na mafunzo.' 
              : 'Establish village grower cooperatives, oversee member registers, and broadcast emergency alerts or learning resources via SMS.'}
          </p>
        </div>
        
        <div className="flex gap-2 text-xs font-bold font-mono">
          <button 
            type="button" 
            onClick={fetchGroups}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition flex items-center justify-center cursor-pointer"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            type="button"
            onClick={() => setCreating(!creating)}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus size={15} />
            <span>{language === 'SW' ? 'Kikundi Mpya' : 'New Group'}</span>
          </button>
        </div>
      </div>

      {creating && (
        <form onSubmit={handleCreateGroup} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4 max-w-xl animate-fade-in text-xs font-bold">
          <h3 className="font-extrabold text-slate-700 text-sm">🌾 {language === 'SW' ? 'Sajili Kikundi Mpya cha Ushirika' : 'Register New Cooperative Group'}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-500">{language === 'SW' ? 'Jina la Kikundi (e.g. Umoja wa Wakulima Mhenda):' : 'Cooperative Name (e.g., Umoja wa Wakulima Mhenda):'}</label>
              <input 
                type="text" 
                required 
                placeholder={language === 'SW' ? "mf: Chama cha Mboga" : "e.g., Mhenda Growers Club"}
                value={newGroupForm.name} 
                onChange={(e) => setNewGroupForm({ ...newGroupForm, name: e.target.value })}
                className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-500">{language === 'SW' ? 'Kijiji (Village):' : 'Village Name:'}</label>
              <input 
                type="text" 
                required 
                placeholder={language === 'SW' ? "mf: Nyanguge" : "e.g., Nyanguge"}
                value={newGroupForm.village} 
                onChange={(e) => setNewGroupForm({ ...newGroupForm, village: e.target.value })}
                className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="font-semibold text-slate-500">{language === 'SW' ? 'Malengo / Maelezo:' : 'Objectives & Description:'}</label>
            <textarea 
              placeholder={language === 'SW' ? "mf: Kikundi kwa ajili ya ununuzi wa mbolea ya ruzuku..." : "e.g., Purchasing group fertilizers and sharing smart watering tools..."}
              value={newGroupForm.description} 
              onChange={(e) => setNewGroupForm({ ...newGroupForm, description: e.target.value })}
              className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 h-20"
            />
          </div>
          <div className="flex gap-2 justify-end pt-1">
            <button 
              type="button" 
              onClick={() => setCreating(false)} 
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl cursor-pointer"
            >
              {language === 'SW' ? 'Ghairi' : 'Cancel'}
            </button>
            <button 
              type="submit" 
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs cursor-pointer"
            >
              {language === 'SW' ? 'Unda Kikundi' : 'Register Group'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="py-20 text-center text-slate-400 text-xs animate-pulse">
          {language === 'SW' ? 'Inapakia vikundi vya ushirika...' : 'Syncing domestic cooperative registers...'}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Groups list */}
          <div className="lg:col-span-4 bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-3 font-bold">
            <h3 className="font-extrabold text-slate-700 text-xs uppercase tracking-wider font-mono">
              {language === 'SW' ? 'Vyama vya Ushirika' : 'Cooperatives Index'}
            </h3>
            <div className="space-y-2 overflow-y-auto max-h-[360px]" id="groups-list">
              {groups.map((g) => (
                <div 
                  key={g.id}
                  onClick={() => setActiveGroup(g)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition text-xs flex justify-between items-center ${
                    activeGroup?.id === g.id 
                      ? 'border-emerald-600 bg-emerald-50/20' 
                      : 'border-slate-100 hover:border-slate-200 bg-slate-50/30'
                  }`}
                >
                  <div className="space-y-1 text-left">
                    <span className="font-black text-slate-700 block">{g.groupName}</span>
                    <p className="text-[10px] text-slate-400">
                      {language === 'SW' ? 'Kijiji:' : 'Village:'} <span className="font-bold text-slate-500">{g.village}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 font-black rounded-lg text-[10px]">
                      {g.memberCount} M
                    </span>
                    <button 
                      type="button" 
                      onClick={(e) => { e.stopPropagation(); handleDeleteGroup(g.id); }}
                      className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
              
              {groups.length === 0 && (
                <p className="text-slate-400 text-xs py-10 text-center font-normal">
                  {language === 'SW' ? 'Hakuna vikundi vilivyosajiliwa bado.' : 'No cooperatives registered yet.'}
                </p>
              )}
            </div>
          </div>

          {/* Active Group Details */}
          <div className="lg:col-span-8">
            {activeGroup ? (
              <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-6 text-left font-bold">
                <div className="border-b border-slate-50 pb-4 flex justify-between items-start flex-wrap gap-4">
                  <div className="space-y-1">
                    <h3 className="text-xl font-black text-slate-800 tracking-tight">{activeGroup.groupName}</h3>
                    <p className="text-slate-400 text-xs italic font-medium">"{activeGroup.description || (language === 'SW' ? 'Hakuna maelezo.' : 'No description provided.')}"</p>
                    <p className="text-[10px] text-slate-400 font-bold">
                      {language === 'SW' ? 'Kijiji:' : 'Village:'} <span className="text-slate-600">{activeGroup.village}</span>
                    </p>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setAddingMember(!addingMember)}
                      className="px-3.5 py-2 bg-emerald-50 text-emerald-800 border border-emerald-150 hover:bg-emerald-100 text-xs font-bold rounded-xl transition flex items-center gap-1 cursor-pointer"
                    >
                      <UserPlus size={14} />
                      <span>{language === 'SW' ? 'Ongeza Mwanachama' : 'Add Member'}</span>
                    </button>
                  </div>
                </div>

                {addingMember && (
                  <form onSubmit={handleAddMember} className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex gap-3 items-end flex-wrap animate-fade-in text-xs">
                    <div className="space-y-1 grow min-w-[200px]">
                      <label className="font-semibold text-slate-500">{language === 'SW' ? 'Chagua Mkulima wa Kuongeza:' : 'Select Farmer to Add:'}</label>
                      <select 
                        required
                        value={selectedFarmer} 
                        onChange={(e) => setSelectedFarmer(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl p-2.5 bg-white font-bold"
                      >
                        <option value="">{language === 'SW' ? '-- Chagua Mkulima --' : '-- Choose Farmer --'}</option>
                        {farmers.map(f => <option key={f.id} value={f.id}>{f.name} ({f.phone})</option>)}
                      </select>
                    </div>
                    <div className="flex gap-1.5 pt-1.5 font-bold font-mono">
                      <button 
                        type="button" 
                        onClick={() => setAddingMember(false)} 
                        className="px-3 py-2.5 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl cursor-pointer"
                      >
                        {language === 'SW' ? 'Ghairi' : 'Cancel'}
                      </button>
                      <button 
                        type="submit" 
                        className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs cursor-pointer"
                      >
                        {language === 'SW' ? 'Sajili' : 'Add Now'}
                      </button>
                    </div>
                  </form>
                )}

                {/* Bulk SMS panel */}
                <div className="bg-slate-50/50 border border-slate-100 rounded-xl p-5 space-y-3 font-bold">
                  <h4 className="font-extrabold text-slate-700 text-xs uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <MessageSquare size={14} className="text-emerald-600" />
                    {language === 'SW' ? 'Ujumbe wa Kundi (Bulk Swahili SMS Broadcast)' : 'Cooperative Bulk Text Broadcast'}
                  </h4>
                  
                  <form onSubmit={handleSendBulkSms} className="space-y-2.5 text-xs">
                    <textarea
                      required
                      placeholder={language === 'SW' ? "Ujumbe utakaotumwa kwa wanachama wote..." : "Type text message to dispatch to all cooperative members..."}
                      value={bulkSmsMessage}
                      onChange={(e) => setBulkSmsMessage(e.target.value)}
                      className="w-full border border-slate-200 bg-white rounded-xl p-3 h-20 leading-relaxed font-semibold text-slate-600"
                    />
                    <div className="flex justify-between items-center flex-wrap gap-2">
                      <span className="text-[10px] text-slate-400 font-medium font-mono">
                        {language === 'SW' 
                          ? `SMS itatumwa kwa wanachama wote ${activeGroup.members?.length || 0} kwa dharura.` 
                          : `Alert will broadcast to all ${activeGroup.members?.length || 0} members immediately.`}
                      </span>
                      <button
                        type="submit"
                        disabled={sendingSms || !activeGroup.members || activeGroup.members.length === 0}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50 font-mono"
                      >
                        <Send size={13} />
                        <span>{sendingSms ? (language === 'SW' ? 'Inatuma...' : 'Sending...') : (language === 'SW' ? 'Tuma SMS kwa Wote' : 'Broadcast SMS')}</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* Group Members detail list */}
                <div className="space-y-3 font-bold">
                  <h4 className="font-extrabold text-slate-700 text-xs uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <Users size={14} className="text-emerald-600" />
                    {language === 'SW' ? `Orodha ya Wanachama (${activeGroup.members?.length || 0})` : `Registered Members (${activeGroup.members?.length || 0})`}
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs" id="active-group-members font-bold">
                    {activeGroup.members?.map((m) => (
                      <div key={m.id} className="p-3 border border-slate-100 bg-slate-50/20 rounded-xl flex justify-between items-center">
                        <div className="space-y-0.5 text-left">
                          <span className="font-black text-slate-700 block">{m.name}</span>
                          <p className="text-[10px] text-slate-400 font-mono">Simu: {m.phone}</p>
                        </div>
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded-lg text-[9px] font-black uppercase tracking-wider font-mono">
                          {language === 'SW' ? 'Mwanachama' : 'MEMBER'}
                        </span>
                      </div>
                    ))}
                    
                    {(!activeGroup.members || activeGroup.members.length === 0) && (
                      <p className="text-slate-400 text-xs py-5 text-center col-span-2 font-normal">
                        {language === 'SW' ? 'Hakuna wanachama kwenye kikundi hiki bado.' : 'No members registered in this cooperative.'}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-10 text-center flex flex-col items-center justify-center h-full">
                <Users size={28} className="text-slate-400 mb-2" />
                <p className="text-slate-600 text-xs font-bold">{language === 'SW' ? 'Inasubiri Uchaguzi wa Kikundi' : 'Select a Cooperative Association'}</p>
                <p className="text-slate-400 text-[10px] mt-0.5">{language === 'SW' ? 'Unda au chagua chama cha ushirika kushoto kufuatilia maendeleo.' : 'Choose an active cooperative from the sidebar or register a new one.'}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
