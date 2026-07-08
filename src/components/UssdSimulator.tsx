import React, { useState, useEffect } from 'react';
import { Phone, RefreshCw, Smartphone, HelpCircle } from 'lucide-react';

interface UssdSimulatorProps {
  language?: 'SW' | 'EN';
}

export const UssdSimulator: React.FC<UssdSimulatorProps> = ({ language = 'SW' }) => {
  const [ussdCode, setUssdCode] = useState<string>('*150*600#');
  const [screenText, setScreenText] = useState<string>('');
  const [inputVal, setInputVal] = useState<string>('');
  const [sessionActive, setSessionActive] = useState<boolean>(false);
  const [sessionInputHistory, setSessionInputHistory] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  // Initialize Nokia display on language change
  useEffect(() => {
    if (!sessionActive) {
      setScreenText(
        language === 'SW'
          ? 'Nokia 105 - Line 1 Active\nPiga *150*600# kuanza Kilimo Smart.'
          : 'Nokia 105 - Line 1 Active\nDial *150*600# to start Kilimo Smart USSD menu.'
      );
    }
  }, [language, sessionActive]);

  const startUssdSession = async (_code: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/ussd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: '0794172297', text: '' })
      });
      const text = await res.text();
      setScreenText(text.replace('CON ', '').replace('END ', ''));
      setSessionActive(true);
      setSessionInputHistory([]);
      setInputVal('');
    } catch (e) {
      setScreenText(language === 'SW' ? 'Hitilafu ya USSD!' : 'USSD connection error!');
    } finally {
      setLoading(false);
    }
  };

  const submitUssdInput = async () => {
    if (!inputVal && sessionActive) return;
    setLoading(true);

    const newHistory = [...sessionInputHistory, inputVal];
    const fullTextParam = newHistory.join('*');

    try {
      const res = await fetch('/api/ussd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: '0794172297', text: fullTextParam })
      });
      const text = await res.text();
      
      setScreenText(text.replace('CON ', '').replace('END ', ''));
      
      if (text.startsWith('END')) {
        // End of USSD session
        setSessionActive(false);
      } else {
        setSessionInputHistory(newHistory);
      }
      setInputVal('');
    } catch (e) {
      setScreenText(language === 'SW' ? 'Hitilafu ya USSD!' : 'USSD transaction error!');
      setSessionActive(false);
    } finally {
      setLoading(false);
    }
  };

  const handleDial = () => {
    if (sessionActive) {
      submitUssdInput();
    } else {
      if (ussdCode === '*150*600#') {
        startUssdSession(ussdCode);
      } else {
        setScreenText(
          language === 'SW'
            ? 'Namba haijulikani.\nPiga *150*600# kwa Kilimo Smart.'
            : 'Unknown destination MMI.\nDial *150*600# to access Kilimo Smart.'
        );
      }
    }
  };

  const handleReset = () => {
    setSessionActive(false);
    setUssdCode('*150*600#');
    setScreenText(
      language === 'SW'
        ? 'Nokia 105 - Line 1 Active\nPiga *150*600# kuanza Kilimo Smart.'
        : 'Nokia 105 - Line 1 Active\nDial *150*600# to start Kilimo Smart USSD menu.'
    );
    setInputVal('');
    setSessionInputHistory([]);
  };

  const pressKey = (key: string) => {
    if (!sessionActive) {
      if (ussdCode.startsWith('Nokia') || ussdCode.startsWith('Unknown')) {
        setUssdCode(key);
      } else {
        setUssdCode(prev => prev + key);
      }
    } else {
      setInputVal(prev => prev + key);
    }
  };

  const pressBackspace = () => {
    if (!sessionActive) {
      setUssdCode(prev => prev.slice(0, -1));
    } else {
      setInputVal(prev => prev.slice(0, -1));
    }
  };

  return (
    <div className="space-y-6 animate-fade-in" id="ussd-simulator-root">
      <div>
        <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
          📱 {language === 'SW' ? 'Kiigizaji cha USSD (*150#)' : 'USSD Mobile Simulator (*150#)'}
        </h2>
        <p className="text-slate-500 text-sm mt-1">
          {language === 'SW' 
            ? 'Wakulima wengi vijijini wanatumia simu ndogo za kitochi (feature phones). Jaribu hapa jinsi wanavyopata hali ya hewa na bei za mazao bila kuwa na intaneti!' 
            : 'Most smallholders in rural villages rely on basic keypad feature phones. Test how they fetch weather reports and crop prices offline without mobile data or internet!'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Physical phone layout column */}
        <div className="lg:col-span-5 flex justify-center">
          
          {/* Outer Retro Nokia Phone chassis */}
          <div className="w-[280px] bg-slate-800 rounded-[40px] border-4 border-slate-700 p-5 shadow-2xl space-y-4 flex flex-col items-center">
            
            {/* Speaker lines */}
            <div className="w-12 h-1.5 bg-slate-700 rounded-full"></div>
            
            {/* LCD Screen Container */}
            <div className="w-full h-[150px] bg-[#9bb08f] border-4 border-slate-950 rounded-xl p-3 flex flex-col justify-between font-mono text-xs text-slate-950 relative select-none shadow-inner">
              {loading && (
                <div className="absolute inset-0 bg-slate-900/10 flex items-center justify-center">
                  <RefreshCw size={20} className="animate-spin text-slate-950" />
                </div>
              )}
              
              {/* Screen Content */}
              {!sessionActive ? (
                <div className="flex flex-col justify-between h-full w-full font-bold">
                  {/* Retro Nokia Status Bar */}
                  <div className="flex justify-between items-center text-[9px] border-b border-slate-950/20 pb-0.5 select-none">
                    <span>📶 KILIMO_NET</span>
                    <span>🔋 100%</span>
                  </div>
                  {/* Dialing Screen Display */}
                  <div className="flex-1 flex flex-col justify-center items-center text-center py-1">
                    <div className="text-[13px] tracking-widest bg-slate-950/10 px-1.5 py-0.5 rounded font-mono text-slate-950 break-all font-black max-w-full">
                      {ussdCode || '_'}
                    </div>
                    <div className="text-[8px] text-slate-800 mt-1.5 font-sans uppercase tracking-tight">
                      {language === 'SW' ? 'Piga [PIGA] kuanza' : 'Press [DIAL] to start'}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="whitespace-pre-line leading-normal text-[11px] overflow-y-auto max-h-[110px] font-bold">
                  {screenText}
                </div>
              )}

              {/* Session interactive input line */}
              {sessionActive && (
                <div className="border-t border-slate-950 pt-1 flex items-center gap-1">
                  <span>&gt;</span>
                  <input
                    type="text"
                    disabled
                    value={inputVal}
                    className="w-full bg-transparent border-none outline-none font-mono text-xs font-bold text-slate-950"
                  />
                </div>
              )}
            </div>

            {/* Functional Menu Keys (Softkeys & Call/End) */}
            <div className="grid grid-cols-3 gap-3 w-full px-2 text-xs font-black text-slate-300">
              <button 
                type="button" 
                onClick={handleReset}
                className="py-1.5 bg-slate-700 hover:bg-slate-600 rounded-lg flex items-center justify-center border-b-2 border-slate-900 cursor-pointer text-[10px]"
              >
                {language === 'SW' ? 'FUTA' : 'CLEAR'}
              </button>
              <div className="w-4 h-4 rounded-full bg-slate-600 mx-auto self-center"></div>
              <button 
                type="button" 
                onClick={pressBackspace}
                className="py-1.5 bg-slate-700 hover:bg-slate-600 rounded-lg flex items-center justify-center border-b-2 border-slate-900 cursor-pointer text-[10px]"
              >
                {language === 'SW' ? 'NYUMA' : 'BACK'}
              </button>

              <button 
                type="button" 
                onClick={handleDial}
                className="py-2.5 bg-emerald-700 hover:bg-emerald-600 rounded-xl text-white flex items-center justify-center gap-1 shadow-xs cursor-pointer border-b-2 border-emerald-950"
              >
                <Phone size={11} className="animate-pulse" />
                <span>{sessionActive ? (language === 'SW' ? 'TUMA' : 'SEND') : (language === 'SW' ? 'PIGA' : 'DIAL')}</span>
              </button>
              <div className="w-6 h-6 rounded-full bg-slate-500 mx-auto self-center flex items-center justify-center border border-slate-600 shadow-xs cursor-pointer hover:bg-slate-400">
                <div className="w-2.5 h-2.5 rounded-full bg-slate-700"></div>
              </div>
              <button 
                type="button" 
                onClick={handleReset}
                className="py-2.5 bg-red-800 hover:bg-red-700 rounded-xl text-white flex items-center justify-center cursor-pointer border-b-2 border-red-950"
              >
                <span>{language === 'SW' ? 'KATA' : 'END'}</span>
              </button>
            </div>

            {/* Numeric Keypad Grid */}
            <div className="grid grid-cols-3 gap-3.5 w-full px-3">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => pressKey(key)}
                  className="py-3 bg-slate-700 hover:bg-slate-600 rounded-xl flex flex-col items-center justify-center text-slate-200 border-b border-slate-900 cursor-pointer active:scale-95 transition-all shadow-xs animate-none"
                >
                  <span className="font-extrabold text-sm font-sans">{key}</span>
                  <span className="text-[8px] text-slate-400 leading-none">
                    {key === '2' ? 'abc' : key === '3' ? 'def' : key === '4' ? 'ghi' : key === '5' ? 'jkl' : key === '6' ? 'mno' : key === '7' ? 'pqrs' : key === '8' ? 'tuv' : key === '9' ? 'wxyz' : ''}
                  </span>
                </button>
              ))}
            </div>

            {/* Nokia Branding */}
            <span className="text-[10px] text-slate-500 font-bold font-mono tracking-widest">KILIMO SMART 105</span>
          </div>

        </div>

        {/* Documentation panel */}
        <div className="lg:col-span-7 bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-50 pb-3">
            <h3 className="text-base font-black text-slate-800 flex items-center gap-1.5">
              <Smartphone size={16} className="text-emerald-600" />
              {language === 'SW' ? 'Mwongozo wa Majaribio ya USSD' : 'USSD Integration & Playbook'}
            </h3>
            <p className="text-slate-400 text-xs mt-1">
              {language === 'SW'
                ? 'USSD ni teknolojia muhimu sana vijijini kwani inafanya kazi kwenye mtandao wowote wa GSM bila kuhitaji bando ya intaneti (3G/4G).'
                : 'USSD technology forms the backbone of digital rural agronomy, enabling offline queries over standard 2G GSM signals without active data subscriptions.'}
            </p>
          </div>

          <div className="space-y-4 text-xs leading-relaxed text-slate-600">
            <div className="space-y-1.5">
              <h4 className="font-extrabold text-slate-700">{language === 'SW' ? 'Hatua za Kujaribu Kiigizaji:' : 'How to Test the Emulator:'}</h4>
              <ol className="list-decimal list-inside space-y-1 pl-1 font-light">
                <li>
                  {language === 'SW' 
                    ? 'Bofya kitufe cha kijani cha PIGA/CALL ili kupiga msimbo wa *150*600#.' 
                    : 'Click the green DIAL/CALL button to launch the default Kilimo Smart routing code *150*600#.'}
                </li>
                <li>
                  {language === 'SW' 
                    ? 'Soma orodha kuu inayotokea kwenye skrini (Hali ya Hewa, Ushauri, Ratiba, Bei za Mazao).' 
                    : 'Read the parsed options on the Nokia LCD screen (Weather, Watering Advice, Schedule Status, Market Crop Prices).'}
                </li>
                <li>
                  {language === 'SW' 
                    ? 'Ili kuchagua chaguo lolote, bofya namba inayolingana kwenye kitufe (e.g. 4 kwa bei za mazao) kisha ubofye CALL.' 
                    : 'To select any menu, press the numeric key on the keypad (e.g., 4 for market prices) then click the green button to SEND.'}
                </li>
                <li>
                  {language === 'SW' 
                    ? 'Bofya KATA/END kurejea au FUTA/CLEAR kusafisha dialer.' 
                    : 'Click END to close the session or CLEAR to wipe the dialpad state.'}
                </li>
              </ol>
            </div>

            <div className="bg-emerald-50/40 border border-emerald-100 rounded-xl p-4 space-y-2">
              <h4 className="font-extrabold text-emerald-900 flex items-center gap-1">
                <HelpCircle size={14} />
                {language === 'SW' ? 'Njia za kuona matokeo ya haraka:' : 'Quick testing recipes:'}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                <div className="bg-white p-2.5 rounded-lg border border-emerald-100/60">
                  <span className="font-extrabold text-slate-700 block">{language === 'SW' ? 'Kusoma Hali ya Hewa' : 'Query Live Weather'}</span>
                  <p className="font-light mt-0.5 text-slate-500">
                    {language === 'SW' 
                      ? 'Piga *150*600# → PIGA → Chagua 1 → utapata utabiri wa mikoa.' 
                      : 'Dial *150*600# → DIAL → Enter 1 → receive latest localized weather predictions.'}
                  </p>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-emerald-100/60">
                  <span className="font-extrabold text-slate-700 block">{language === 'SW' ? 'Ushauri wa Kilimo' : 'Get Maize Irrigation Advice'}</span>
                  <p className="font-light mt-0.5 text-slate-500">
                    {language === 'SW' 
                      ? 'Piga *150*600# → PIGA → Chagua 2 → Chagua 1 (Mahindi).' 
                      : 'Dial *150*600# → DIAL → Enter 2 → Enter 1 (Maize advice).'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
