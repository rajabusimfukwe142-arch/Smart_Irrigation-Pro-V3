import React, { useState, useEffect } from 'react';
import { 
  Send, 
  History, Trash2, CheckCircle 
} from 'lucide-react';

interface NotificationsProps {
  language: 'SW' | 'EN';
  triggerToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

interface NotificationItem {
  id: string;
  type: 'SMS' | 'PUSH' | 'EMAIL';
  recipient: string;
  title: string;
  message: string;
  timestamp: string;
  status: 'SENT' | 'FAILED' | 'PENDING';
}

export const Notifications: React.FC<NotificationsProps> = ({
  language,
  triggerToast
}) => {
  const [activeChannel, setActiveChannel] = useState<'ALL' | 'SMS' | 'PUSH' | 'EMAIL'>('ALL');
  const [notifHistory, setNotifHistory] = useState<NotificationItem[]>([]);

  // Simulation form state
  const [recipient, setRecipient] = useState('');
  const [notifType, setNotifType] = useState<'SMS' | 'PUSH' | 'EMAIL'>('SMS');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');

  // Load notification logs on startup
  useEffect(() => {
    const saved = localStorage.getItem('kilimo_notifications_log');
    if (saved) {
      setNotifHistory(JSON.parse(saved));
    } else {
      // Seed default notification records
      const defaults: NotificationItem[] = [
        {
          id: '1',
          type: 'SMS',
          recipient: '+255794172297',
          title: 'Maji Shambani',
          message: 'Habari Rajabu, unyevu wa udongo umeshuka chini ya 35%. Tafadhali washa umwagiliaji kwa dakika 30.',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          status: 'SENT'
        },
        {
          id: '2',
          type: 'PUSH',
          recipient: 'Browser Client App',
          title: 'Tahadhari ya Mvua',
          message: 'Mvua kubwa ya 15.5mm inatarajiwa kesho Kilosa. Ratiba ya umwagiliaji imeahirishwa kiotomatiki.',
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          status: 'SENT'
        },
        {
          id: '3',
          type: 'EMAIL',
          recipient: 'rajabusimfukwe142@gmail.com',
          title: 'Ripoti ya Wiki ya Umwagiliaji',
          message: 'Ripoti yako ya umwagiliaji na matumizi ya maji kwa wiki imetayarishwa. Fungua dashi bodi kuipakua.',
          timestamp: new Date(Date.now() - 86400000).toISOString(),
          status: 'SENT'
        }
      ];
      setNotifHistory(defaults);
      localStorage.setItem('kilimo_notifications_log', JSON.stringify(defaults));
    }
  }, []);

  const saveLog = (updated: NotificationItem[]) => {
    setNotifHistory(updated);
    localStorage.setItem('kilimo_notifications_log', JSON.stringify(updated));
  };

  const handleSendNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipient || !message) {
      triggerToast(language === 'SW' ? 'Tafadhali jaza mpokeaji na ujumbe!' : 'Please fill out recipient and message!', 'error');
      return;
    }

    const newNotif: NotificationItem = {
      id: 'notif-' + Date.now(),
      type: notifType,
      recipient,
      title: title || (notifType === 'SMS' ? 'SMS Kilimo' : notifType === 'PUSH' ? 'Push Alert' : 'Kilimo Update'),
      message,
      timestamp: new Date().toISOString(),
      status: 'SENT'
    };

    const updated = [newNotif, ...notifHistory];
    saveLog(updated);
    
    triggerToast(
      language === 'SW' 
        ? `Arifa ya ${notifType} imetumwa kikamilifu kwenda kwa ${recipient}!` 
        : `${notifType} notification successfully dispatched to ${recipient}!`, 
      'success'
    );

    // Reset fields
    setRecipient('');
    setTitle('');
    setMessage('');
  };

  const handleClearAll = () => {
    if (window.confirm(language === 'SW' ? 'Je, una uhakika unataka kufuta rekodi zote?' : 'Are you sure you want to clear all history?')) {
      saveLog([]);
      triggerToast(language === 'SW' ? 'Rekodi zote zimefutwa' : 'History cleared', 'success');
    }
  };

  const filteredHistory = notifHistory.filter(
    n => activeChannel === 'ALL' || n.type === activeChannel
  );

  return (
    <div className="space-y-6" id="notifications-view-root">
      {/* Header */}
      <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-2xs">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
          🔔 {language === 'SW' ? 'Kituo cha Arifa (SMS & Push)' : 'Notification Center (SMS & Push)'}
        </h2>
        <p className="text-slate-500 text-sm mt-0.5">
          {language === 'SW' ? 'Fuatilia na utume arifa za kiotomatiki za SMS, Push, na Barua Pepe (Email) kwenda kwa wakulima.' : 'Monitor and trigger automated SMS alerts, push messages, and emails sent to farmers.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Dispatch Panel */}
        <div className="lg:col-span-5 bg-white border border-slate-100 rounded-xl p-5 shadow-xs space-y-4">
          <h3 className="font-extrabold text-slate-800 text-base border-b border-slate-50 pb-2 flex items-center gap-1.5">
            <Send size={16} className="text-teal-600" />
            {language === 'SW' ? 'Tuma Arifa ya Jaribio' : 'Simulate Notification Dispatch'}
          </h3>

          <form onSubmit={handleSendNotification} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-slate-500">{language === 'SW' ? 'Njia ya Mawasiliano (Channel):' : 'Channel:'}</label>
              <div className="grid grid-cols-3 gap-2">
                {(['SMS', 'PUSH', 'EMAIL'] as const).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => {
                      setNotifType(ch);
                      if (ch === 'SMS') setRecipient('+255794172297');
                      else if (ch === 'PUSH') setRecipient('Browser Push Services');
                      else setRecipient('mteja@gmail.com');
                    }}
                    className={`py-2 px-3 rounded-xl border font-bold text-center transition cursor-pointer ${
                      notifType === ch 
                        ? 'bg-teal-600 text-white border-teal-600' 
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border-slate-100'
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-500">
                {notifType === 'SMS' ? (language === 'SW' ? 'Namba ya Simu (Mpokeaji):' : 'Recipient Phone Number:') : 
                 notifType === 'EMAIL' ? (language === 'SW' ? 'Barua Pepe (Mpokeaji):' : 'Recipient Email Address:') : 
                 (language === 'SW' ? 'Mteja wa Kivinjari (Device):' : 'Recipient Device Token:')}
              </label>
              <input
                type="text"
                required
                placeholder={notifType === 'SMS' ? 'mf: +255794172297' : notifType === 'EMAIL' ? 'mf: mkulima@gmail.com' : 'Browser Client App'}
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 text-xs focus:ring-2 focus:ring-teal-500/10 focus:outline-hidden"
              />
            </div>

            {notifType !== 'SMS' && (
              <div className="space-y-1">
                <label className="font-bold text-slate-500">{language === 'SW' ? 'Kichwa cha Habari (Title):' : 'Subject/Title:'}</label>
                <input
                  type="text"
                  placeholder={language === 'SW' ? 'mf: Tahadhari ya Hali ya Hewa' : 'e.g. Urgent Irrigation Update'}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 text-xs focus:ring-2 focus:ring-teal-500/10 focus:outline-hidden"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="font-bold text-slate-500">{language === 'SW' ? 'Ujumbe (Message):' : 'Message Body:'}</label>
              <textarea
                required
                rows={4}
                placeholder={language === 'SW' ? 'Andika ujumbe wako hapa...' : 'Type your notification message...'}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full border border-slate-200 rounded-xl p-3 text-slate-700 text-xs focus:ring-2 focus:ring-teal-500/10 focus:outline-hidden"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-extrabold py-3 rounded-xl transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send size={14} />
              {language === 'SW' ? 'Tuma Arifa Sasa' : 'Simulate Send Now'}
            </button>
          </form>
        </div>

        {/* Right Column: Historical Logs */}
        <div className="lg:col-span-7 bg-white border border-slate-100 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex justify-between items-center border-b border-slate-50 pb-2">
            <h3 className="font-extrabold text-slate-800 text-base flex items-center gap-1.5">
              <History size={16} className="text-teal-600" />
              {language === 'SW' ? 'Kumbukumbu za Arifa' : 'Notification Dispatch Logs'}
            </h3>
            
            {filteredHistory.length > 0 && (
              <button
                onClick={handleClearAll}
                className="text-red-500 hover:text-red-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Trash2 size={13} />
                {language === 'SW' ? 'Futa Zote' : 'Clear Log'}
              </button>
            )}
          </div>

          {/* Channels Filter Tabs */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {(['ALL', 'SMS', 'PUSH', 'EMAIL'] as const).map((ch) => (
              <button
                key={ch}
                onClick={() => setActiveChannel(ch)}
                className={`py-1.5 px-3 rounded-lg text-xs font-extrabold cursor-pointer transition ${
                  activeChannel === ch 
                    ? 'bg-slate-100 text-slate-800 border-slate-200' 
                    : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>

          {/* List */}
          {filteredHistory.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              <CheckCircle size={24} className="mx-auto text-slate-300 mb-2" />
              <p>{language === 'SW' ? 'Hakuna kumbukumbu kwenye kituo hiki.' : 'No notification records for this channel.'}</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
              {filteredHistory.map((item) => (
                <div
                  key={item.id}
                  id={`notif-card-${item.id}`}
                  className="p-3.5 rounded-xl border border-slate-50 bg-slate-50/40 space-y-1.5 hover:border-slate-100 transition"
                >
                  <div className="flex justify-between items-center flex-wrap gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-xs font-extrabold text-[9px] uppercase ${
                        item.type === 'SMS' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                        item.type === 'PUSH' ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                        'bg-teal-50 text-teal-700 border border-teal-100'
                      }`}>
                        {item.type === 'SMS' ? '📱 SMS' : item.type === 'PUSH' ? '🔔 PUSH' : '✉️ EMAIL'}
                      </span>
                      <span className="font-extrabold text-slate-700">{item.recipient}</span>
                    </div>

                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(item.timestamp).toLocaleString(language === 'SW' ? 'sw-TZ' : 'en-US')}
                    </span>
                  </div>

                  <p className="font-extrabold text-slate-800 text-xs">{item.title}</p>
                  <p className="text-slate-600 text-xs leading-relaxed">{item.message}</p>

                  <div className="flex justify-between items-center pt-1 border-t border-slate-100/40 text-[9px] font-mono text-emerald-600 font-bold">
                    <span className="flex items-center gap-1">
                      <CheckCircle size={10} />
                      {language === 'SW' ? 'IMEFANIKIWA (DELIVERED)' : 'DELIVERED'}
                    </span>
                    <span className="text-slate-400">ID: {item.id}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
