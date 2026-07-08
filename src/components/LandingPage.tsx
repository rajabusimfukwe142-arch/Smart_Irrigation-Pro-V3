import React, { useState } from 'react';
import { 
  Sprout, 
  Droplets, 
  Smartphone, 
  Cpu, 
  Users, 
  ArrowRight, 
  Phone, 
  Mail, 
  MapPin, 
  CheckCircle, 
  KeyRound, 
  Eye, 
  EyeOff, 
  Activity, 
  CloudSun,
  ShieldCheck,
  TrendingUp,
  Coins,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Sun,
  Thermometer,
  Award,
  Star
} from 'lucide-react';
import { CROPS_DATA } from '../data';

interface LandingPageProps {
  language: 'SW' | 'EN';
  onLanguageToggle: () => void;
  onLogin: (e?: React.FormEvent, username?: string, password?: string) => Promise<void>;
  usernameInput: string;
  setUsernameInput: (val: string) => void;
  passwordInput: string;
  setPasswordInput: (val: string) => void;
  passwordError: string;
  showPassword: boolean;
  setShowPassword: (val: boolean) => void;
  triggerToast: (text: string, type?: 'success' | 'info' | 'error') => void;
}

export function LandingPage({
  language,
  onLanguageToggle,
  onLogin,
  usernameInput,
  setUsernameInput,
  passwordInput,
  setPasswordInput,
  passwordError,
  showPassword,
  setShowPassword,
  triggerToast
}: LandingPageProps) {
  const [activeSection, setActiveSection] = useState<'home' | 'calculator' | 'about' | 'contact'>('home');
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [loginType, setLoginType] = useState<'mimi' | 'msaidizi'>('mimi');
  const [contactForm, setContactForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [isSubmittingContact, setIsSubmittingContact] = useState<boolean>(false);

  // Live Simulator States
  const [simCrop, setSimCrop] = useState<string>('mahindi');
  const [simMoisture, setSimMoisture] = useState<number>(35);
  const [simIrrMethod, setSimIrrMethod] = useState<string>('Drip');
  const [simArea, setSimArea] = useState<number>(1.0);

  // Kilimo Kwanza Advanced ROI Planner States
  const [calcRegion, setCalcRegion] = useState<string>('Morogoro');
  const [calcCrop, setCalcCrop] = useState<string>('mpunga');
  const [calcArea, setCalcArea] = useState<number>(2.5);
  const [calcEnergy, setCalcEnergy] = useState<'diesel' | 'solar' | 'grid'>('diesel');

  // FAQ Accordion States
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Telemetry Station States
  const [activeStation, setActiveStation] = useState<'kilosa' | 'bahi' | 'mbarali'>('kilosa');

  // Content dictionary
  const content = {
    SW: {
      heroTitle: "Teknolojia ya Kisasa ya Umwagiliaji Tanzania",
      heroSubtitle: "Mfumo mahiri unaotumia sensa za IoT na telemetry ya satelaiti kuokoa hadi 40% ya maji ya mashambani huku ukiongeza uzalishaji wa mazao nchini.",
      ctaStart: "Anza Sasa Bure",
      ctaLogin: "Ingia Kwenye Mfumo",
      featureTitle: "Huduma na Sifa za Mfumo",
      featureSub: "Tunawezesha kilimo chenye tija kupitia sayansi ya hali ya juu na mifumo ya IoT.",
      iotTitle: "Sensa za Unyevu (IoT)",
      iotDesc: "Kufuatilia unyevu wa udongo kila sekunde na kutambua mapema ukavu au unyevu uliopitiliza shambani.",
      satTitle: "Utabiri wa Satelaiti",
      satDesc: "Kuunganisha data kutoka Open-Meteo ili kurekebisha umwagiliaji kulingana na mvua zinazotarajiwa.",
      smsTitle: "SMS za Kiotomatiki (Twilio / Africa's Talking)",
      smsDesc: "Kutuma ujumbe wa tahadhari kwa mkulima kiotomatiki pindi sensa zinapoona ukavu wa udongo.",
      calcTitle: "Kikokotoo cha Maji",
      calcDesc: "Kutumia fomula maarufu ya Penman-Monteith ili kukadiria kiasi sahihi cha maji kwa kila zao na heka.",
      aboutTitle: "Kuhusu Sisi & Lengo Letu",
      aboutDesc1: "Smart Irrigation Tanzania Pro ni jukwaa la kitaifa linalounganisha teknolojia ya IoT, data za hali ya hewa za kisatelaiti, na mfumo wa ujumbe mfupi (SMS) kupitia gateway ya Twilio au Africa's Talking, ili kuwasaidia wahandisi na wakulima wa Tanzania kusimamia rasilimali za maji kwa ufanisi mkubwa.",
      aboutDesc2: "Mfumo huu umesanifiwa kusaidia maeneo yenye changamoto za maji kama Kilosa (Morogoro), Bahi (Dodoma), na Mbarali (Mbeya). Kwa kutumia hesabu za mahitaji ya maji ya mazao (Crop Coefficient - Kc) na Uvukizaji wa Rejeo (ETo), tunahakikisha kila zao linapata kiwango sahihi cha maji kwa wakati muafaka.",
      simTitle: "Jaribu Mfumo Wetu (Interactive Simulator)",
      simSub: "Sogeza upau wa kiwango cha unyevu wa udongo hapa chini kuona jinsi mfumo wetu unavyokokotoa mahitaji ya maji na kutuma tahadhari kwa mkulima pindi unyevu ukishuka chini ya 40%!",
      simLabelCrop: "Chagua Zao:",
      simLabelMoisture: "Kiwango cha Unyevu wa Udongo (Moisture %):",
      simLabelArea: "Eneo la Shamba (Heka):",
      simLabelMethod: "Njia ya Umwagiliaji:",
      simCalcResult: "Matokeo ya Hesabu za Umwagiliaji",
      simNeedWater: "Maji yanayohitajika leo:",
      simAlertText: "Hali ya Shamba:",
      simStatusDry: "⚠️ Ukame! SMS ya tahadhari itatumwa kwa mkulima.",
      simStatusWet: "✅ Udongo una unyevu wa kutosha. Hakuna haja ya kumwagilia.",
      simSmsPreview: "Muonekano wa SMS inayotumwa kwa mkulima:",
      simSmsButton: "Onyesha Muonekano wa SMS",
      contactTitle: "Wasiliana Nasi",
      contactSub: "Je, una swali au ungependa kufunga mfumo huu wa kisasa kwenye shamba lako? Tutumie ujumbe leo!",
      contactName: "Jina Lako Kamili:",
      contactPhone: "Namba ya Simu:",
      contactEmail: "Barua Pepe (Email):",
      contactMsg: "Ujumbe Wako:",
      contactSend: "Tuma Ujumbe",
      footerRights: "© 2026 Smart Irrigation Tanzania. Haki zote zimehifadhiwa.",
      loginTitle: "Ingia Kwenye Dashboard",
      loginSub: "Ingiza barua pepe yako au jina la mtumiaji na nywila ili kuingia kwenye mfumo.",
      loginQuick: "🔑 Akaunti za Kuingia Haraka (Demo)",
      loginAdmin: "Msimamizi Mkuu (Admin)",
      loginEngineer: "Mhandisi Mkuu"
    },
    EN: {
      heroTitle: "Modern Irrigation Technology in Tanzania",
      heroSubtitle: "A smart platform combining IoT soil sensors and satellite telemetry to save up to 40% water while maximizing crop yields across Tanzania.",
      ctaStart: "Get Started Free",
      ctaLogin: "Login to Dashboard",
      featureTitle: "Our Features & Services",
      featureSub: "Empowering productive agriculture through advanced science and IoT integration.",
      iotTitle: "Soil Moisture Sensors (IoT)",
      iotDesc: "Monitor soil moisture every second and detect drought or flooding conditions instantly.",
      satTitle: "Satellite Weather integration",
      satDesc: "Connecting real-time satellite data from Open-Meteo to adjust watering based on rain forecast.",
      smsTitle: "Automated SMS alerts (Twilio / Africa's Talking)",
      smsDesc: "Automatically send warnings to farmers' mobile phones when sensors detect dry soil.",
      calcTitle: "Water Irrigation Calculator",
      calcDesc: "Utilizing the renowned Penman-Monteith equation to estimate exact water needs per crop and heka.",
      aboutTitle: "About Us & Our Vision",
      aboutDesc1: "Smart Irrigation Tanzania Pro is a national initiative combining IoT telemetry, satellite meteorology, and automated SMS notifications through the Twilio / Africa's Talking gateway, helping Tanzanian engineers and farmers manage water resources with high efficiency.",
      aboutDesc2: "This application is customized for regions facing water challenges such as Kilosa (Morogoro), Bahi (Dodoma), and Mbarali (Mbeya). By computing crop-specific coefficients (Kc) and reference evapotranspiration (ETo), we ensure optimal watering times and volumes.",
      simTitle: "Interactive System Simulator",
      simSub: "Slide the soil moisture controller below to see how our algorithm calculates irrigation volume and triggers SMS warnings to the farmer when moisture levels drop below 40%!",
      simLabelCrop: "Select Crop:",
      simLabelMoisture: "Soil Moisture Level (%):",
      simLabelArea: "Farm Area (Heka):",
      simLabelMethod: "Irrigation Method:",
      simCalcResult: "Irrigation Calculation Results",
      simNeedWater: "Water needed today:",
      simAlertText: "Soil Status:",
      simStatusDry: "⚠️ Drought alert! SMS warning will be sent to the farmer.",
      simStatusWet: "✅ Soil is well-saturated. No irrigation needed.",
      simSmsPreview: "SMS preview sent to the farmer:",
      simSmsButton: "Preview SMS Alert",
      contactTitle: "Contact Us",
      contactSub: "Have a question or want to install our smart sensor system on your farm? Send us a message today!",
      contactName: "Your Full Name:",
      contactPhone: "Phone Number:",
      contactEmail: "Email Address:",
      contactMsg: "Your Message:",
      contactSend: "Send Message",
      footerRights: "© 2026 Smart Irrigation Tanzania. All rights reserved.",
      loginTitle: "Log In to Dashboard",
      loginSub: "Enter your email or username to unlock the administrative dashboard.",
      loginQuick: "🔑 Quick Access Demo Accounts",
      loginAdmin: "Super Admin",
      loginEngineer: "Chief Engineer"
    }
  };

  const t = content[language];

  // Dummy calculated water requirements for simulator
  const getSimWaterRequirement = () => {
    let baseKc = 0.8;
    if (simCrop === 'nyanya') baseKc = 0.7;
    if (simCrop === 'mpunga') baseKc = 1.15;
    
    const eto = 4.5; // reference ET
    const etc = eto * baseKc;
    const efficiency = simIrrMethod === 'Drip' ? 0.9 : simIrrMethod === 'Sprinkler' ? 0.75 : 0.6;
    
    // moisture factor
    const deficitFactor = Math.max(0, (65 - simMoisture) / 100);
    const mmNeeded = etc * deficitFactor;
    
    if (simMoisture >= 60) return 0;
    
    // Liters = area in Heka * 4,000 * mmNeeded / efficiency
    const liters = Math.round((simArea * 4000 * mmNeeded) / efficiency);
    return liters;
  };

  const simulatedWater = getSimWaterRequirement();

  // Kilimo Kwanza Yield & ROI Calculator Calculations
  const calculateROI = () => {
    // Crop pricing per kg (TZS)
    const cropMeta: Record<string, { price: number, nameSw: string, nameEn: string, traditionalYieldBags: number, smartYieldBags: number, unit: string }> = {
      mpunga: { price: 1300, nameSw: 'Mpunga (Paddy)', nameEn: 'Paddy Rice', traditionalYieldBags: 14, smartYieldBags: 24, unit: 'Bags' },
      mahindi: { price: 850, nameSw: 'Mahindi (Maize)', nameEn: 'Maize', traditionalYieldBags: 10, smartYieldBags: 18, unit: 'Bags' },
      nyanya: { price: 2200, nameSw: 'Nyanya (Tomato)', nameEn: 'Tomatoes', traditionalYieldBags: 45, smartYieldBags: 80, unit: 'Crates' },
      vitunguu: { price: 1800, nameSw: 'Vitunguu (Onions)', nameEn: 'Onions', traditionalYieldBags: 32, smartYieldBags: 55, unit: 'Bags' },
      viazi: { price: 1400, nameSw: 'Viazi (Potatoes)', nameEn: 'Potatoes', traditionalYieldBags: 35, smartYieldBags: 62, unit: 'Bags' },
    };

    const currentCrop = cropMeta[calcCrop] || cropMeta['mahindi'];
    const bagWeight = calcCrop === 'nyanya' ? 40 : 100; // 40kg crates vs 100kg bags

    const traditionalTotalKg = currentCrop.traditionalYieldBags * bagWeight * calcArea;
    const smartTotalKg = currentCrop.smartYieldBags * bagWeight * calcArea;

    const traditionalRevenue = traditionalTotalKg * currentCrop.price;
    const smartRevenue = smartTotalKg * currentCrop.price;

    // Water cost parameters
    const waterUsedTraditionalM3 = calcArea * 1100; // cubic meters per season
    const waterUsedSmartM3 = calcArea * 680; // cubic meters per season

    let costPerM3 = 350; // default diesel pumping
    if (calcEnergy === 'solar') costPerM3 = 45; // solar setup maintenance is low
    if (calcEnergy === 'grid') costPerM3 = 190; // Tanesco electric

    const traditionalWaterCost = waterUsedTraditionalM3 * costPerM3;
    const smartWaterCost = waterUsedSmartM3 * costPerM3;

    const waterSavedLiters = Math.round((waterUsedTraditionalM3 - waterUsedSmartM3) * 1000);
    const energySavingsTzs = Math.round(traditionalWaterCost - smartWaterCost);
    const netRevenueIncreaseTzs = Math.round(smartRevenue - traditionalRevenue);
    
    // Traditional setup estimated input cost vs Smart input cost (fertilizer remediation efficiency is better)
    const extraCropProfit = netRevenueIncreaseTzs + energySavingsTzs;

    return {
      cropName: language === 'SW' ? currentCrop.nameSw : currentCrop.nameEn,
      traditionalYield: Math.round(currentCrop.traditionalYieldBags * calcArea),
      smartYield: Math.round(currentCrop.smartYieldBags * calcArea),
      unit: currentCrop.unit,
      traditionalRevenue,
      smartRevenue,
      waterSavedLiters,
      energySavingsTzs,
      extraCropProfit,
    };
  };

  const roiResult = calculateROI();

  // Simulated Telemetry data for stations
  const telemetryData = {
    kilosa: {
      location: "Kilosa, Morogoro",
      village: "Mhenda Village",
      temp: "29.2°C",
      humidity: "68%",
      wind: "11 km/h",
      moisture: "42%",
      eto: "4.8 mm/day",
      statusSw: "Udongo Safi - Unyevu Unatosha",
      statusEn: "Optimal - Moisture Stable",
      health: "98%",
      battery: "94%",
      color: "emerald"
    },
    bahi: {
      location: "Bahi Swamp Basin, Dodoma",
      village: "Chigongwe Rice Plot",
      temp: "33.4°C",
      humidity: "41%",
      wind: "16 km/h",
      moisture: "28%",
      eto: "6.2 mm/day",
      statusSw: "⚠️ Kavu Sana - Umwagiliaji Unahitajika",
      statusEn: "⚠️ Critical Dry - Irrigation Triggered",
      health: "92%",
      battery: "81%",
      color: "red"
    },
    mbarali: {
      location: "Mbarali Basin, Mbeya",
      village: "Madibira Village",
      temp: "25.8°C",
      humidity: "72%",
      wind: "8 km/h",
      moisture: "39%",
      eto: "4.1 mm/day",
      statusSw: "Unyevu unakaribia kikomo",
      statusEn: "Approaching irrigation threshold",
      health: "96%",
      battery: "88%",
      color: "amber"
    }
  };

  const currentStation = telemetryData[activeStation];

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.message.trim()) {
      triggerToast(
        language === 'SW' ? "Tafadhali jaza jina na ujumbe wako!" : "Please fill out your name and message!",
        'error'
      );
      return;
    }
    
    setIsSubmittingContact(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: contactForm.name,
          phone: contactForm.phone,
          email: contactForm.email,
          message: contactForm.message,
        }),
      });
      const data = await res.json();
      if (data.success) {
        triggerToast(
          language === 'SW' 
            ? "Ujumbe wako umepokelewa na kuhifadhiwa kwenye mfumo kikamilifu! Tutawasiliana nawe hivi karibuni." 
            : "Your message has been received and saved successfully! We will reach out to you shortly.",
          'success'
        );
        setContactForm({ name: '', phone: '', email: '', message: '' });
      } else {
        triggerToast(data.error || "Itifaki imeshindwa kutuma", 'error');
      }
    } catch (err) {
      console.error(err);
      triggerToast(
        language === 'SW' ? "Mawasiliano yameshindwa, tafadhali jaribu tena." : "Failed to send message, please try again.",
        'error'
      );
    } finally {
      setIsSubmittingContact(false);
    }
  };

  // FAQs data list
  const faqs = [
    {
      qSw: "Je, mfumo huu unafanyaje kazi unyevu ukipungua chini ya 40%?",
      qEn: "How does the platform alert the farmer when soil moisture is below 40%?",
      aSw: "Pindi sensa zetu za IoT shambani zinapobaini unyevu umeshuka chini ya 40%, mfumo unakokotoa kiotomatiki kiasi sahihi cha maji kinachotakiwa kwa kutumia fomula ya Penman-Monteith na kutuma ujumbe mfupi (SMS) kwa mkulima kupitia Twilio au Beem Africa. Hili linamwezesha mkulima kuwasha pampu kabla ya mmea kunyauka.",
      aEn: "When on-field IoT sensors detect moisture falling below 40%, our backend system automatically computes precise water depth needed via Penman-Monteith algorithms and dispatches a cellular SMS alert to the farmer's phone using Twilio or Beem Africa gateway API."
    },
    {
      qSw: "Nini faida ya kutumia kikokotoo cha Kilimo Kwanza ROI?",
      qEn: "What are the benefits of the Kilimo Kwanza ROI Planner?",
      aSw: "Kikokotoo hiki kinamwezesha mkulima au mhandisi mshauri kuingiza ukubwa wa heka na zao, na kupata makadirio halisi ya mapato ya msimu kulingana na bei za sasa za masoko ya Tanzania (Dar es Salaam, Morogoro, Mbeya) na kuokoa gharama za nishati ya kusukuma maji.",
      aEn: "This planner models seasonal yields against current market rates across major Tanzania regions. It assists in projecting financial returns, quantifying water pumping volume savings, and helping verify creditworthness for bank lending."
    },
    {
      qSw: "Je, huduma hii inafanya kazi maeneo ya vijijini yasiyo na intaneti ya kasi?",
      qEn: "Does the system work in remote villages without broadband internet?",
      aSw: "Ndiyo kabisa! Sensa zetu hutumia teknolojia ya GSM ya kawaida inayopatikana kila mahali nchini Tanzania (Airtel, Vodacom, Tigo, Halotel). Hata kama mkulima hana simu janja (Smartphone), bado atapokea tahadhari zote kwa njia ya SMS ya kawaida kwenye simu yoyote (kitochi).",
      aEn: "Absolutely! Our physical sensor nodes communicate over standard cellular GPRS bands which are ubiquitous in rural Tanzania. Alerts are dispatched via standard SMS, meaning farmers do not require smartphones—it operates flawlessly even on low-end basic phones (vitochi)."
    },
    {
      qSw: "Je, mhandisi anawezaje kusimamia mashamba mengi ya wakulima kwa pamoja?",
      qEn: "How does a regional engineer manage multiple cooperative farms?",
      aSw: "Kwa kuingia kwenye mfumo kupitia akaunti ya Msimamizi au Mhandisi, utafungua dashibodi yenye uwezo wa kusimamia vikundi vyote vya AMCOS, kusajili sensor mpya za IoT, kurekodi hali ya magonjwa, na kupakua ripoti rasmi kwa ajili ya kupata mikopo ya benki za CRDB au NMB.",
      aEn: "Upon logging into the system as an Administrator or Chief Engineer, you gain access to global control panels. You can manage multiple cooperative AMCOS groups, provision active IoT sensor nodes, record localized crop disease occurrences, and generate formal bankable PDF reports."
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans relative overflow-x-hidden">
      {/* Background aesthetic blobs */}
      <div className="absolute top-20 right-[-10%] w-[500px] h-[500px] bg-emerald-100/30 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-40 left-[-10%] w-[600px] h-[600px] bg-sky-100/40 rounded-full blur-3xl pointer-events-none"></div>

      {/* NAVIGATION HEADER */}
      <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex items-center gap-3 cursor-pointer animate-fadeIn" onClick={() => setActiveSection('home')}>
              <div className="w-12 h-12 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-2xl flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
                <Sprout size={24} />
              </div>
              <div>
                <span className="font-black text-slate-900 text-lg sm:text-xl tracking-tight block">Smart Irrigation</span>
                <span className="text-[10px] text-emerald-600 font-extrabold font-mono tracking-wider block uppercase leading-none">Tanzania Pro</span>
              </div>
            </div>

            {/* Desktop Navbar Links */}
            <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1.5 rounded-full border border-slate-200/50">
              <button 
                onClick={() => setActiveSection('home')} 
                className={`px-5 py-2 rounded-full text-xs font-black transition cursor-pointer ${activeSection === 'home' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                {language === 'SW' ? '🏠 Nyumbani & Simuleta' : '🏠 Home & Simulator'}
              </button>
              <button 
                onClick={() => setActiveSection('calculator')} 
                className={`px-5 py-2 rounded-full text-xs font-black transition cursor-pointer ${activeSection === 'calculator' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                {language === 'SW' ? '📈 Kilimo Kwanza ROI' : '📈 Kilimo Kwanza ROI'}
              </button>
              <button 
                onClick={() => setActiveSection('about')} 
                className={`px-5 py-2 rounded-full text-xs font-black transition cursor-pointer ${activeSection === 'about' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                {language === 'SW' ? '📖 Kuhusu Sisi' : '📖 About Us'}
              </button>
              <button 
                onClick={() => setActiveSection('contact')} 
                className={`px-5 py-2 rounded-full text-xs font-black transition cursor-pointer ${activeSection === 'contact' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                {language === 'SW' ? '📞 Mawasiliano' : '📞 Contact'}
              </button>
            </nav>

            {/* Language & Login Controls */}
            <div className="flex items-center gap-3">
              <button 
                type="button" 
                onClick={onLanguageToggle} 
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 border border-slate-200/60 hover:bg-slate-200/80 text-xs text-slate-700 font-extrabold transition cursor-pointer"
              >
                <span>🌐</span>
                <span className="hidden sm:inline">{language === 'SW' ? 'English' : 'Kiswahili'}</span>
                <span className="sm:hidden">{language === 'SW' ? 'EN' : 'SW'}</span>
              </button>

              <button 
                onClick={() => setShowLoginModal(true)} 
                className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md shadow-emerald-500/10 hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                <KeyRound size={14} />
                <span>{t.ctaLogin}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      {activeSection === 'home' && (
        <>
          <section className="relative py-10 md:py-16 px-4">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Texts */}
              <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 border border-emerald-200 rounded-full text-xs font-black text-emerald-800">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  <span>{language === 'SW' ? 'Teknolojia Yetu, Chakula Chetu' : 'Tanzania National Smart Irrigation Platform v3.0'}</span>
                </div>
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-900 leading-tight tracking-tight">
                  {t.heroTitle}
                </h1>
                <p className="text-slate-600 text-sm sm:text-base md:text-lg leading-relaxed max-w-2xl mx-auto lg:mx-0">
                  {t.heroSubtitle}
                </p>
                
                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
                  <button 
                    onClick={() => setShowLoginModal(true)} 
                    className="w-full sm:w-auto py-4 px-8 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-sm font-black shadow-lg shadow-emerald-500/20 hover:shadow-xl hover:translate-y-[-2px] transition-all flex items-center justify-center gap-2.5 cursor-pointer animate-pulse"
                  >
                    <span>{t.ctaStart}</span>
                    <ArrowRight size={16} />
                  </button>
                  <button 
                    onClick={() => setActiveSection('calculator')} 
                    className="w-full sm:w-auto py-4 px-8 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 rounded-2xl text-sm font-bold transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <span>{language === 'SW' ? 'Kokotoa Faida & ROI' : 'Calculate ROI & Savings'}</span>
                  </button>
                </div>

                {/* Tanzanian Regions Stats Banner */}
                <div className="grid grid-cols-3 gap-4 pt-10 border-t border-slate-200/60 max-w-md mx-auto lg:mx-0">
                  <div className="p-2.5 bg-white/50 rounded-2xl border border-slate-100">
                    <span className="block text-2xl md:text-3xl font-black text-emerald-600 font-mono">100%</span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block">{language === 'SW' ? 'Kilimo Kwanza' : 'Localized'}</span>
                  </div>
                  <div className="p-2.5 bg-white/50 rounded-2xl border border-slate-100">
                    <span className="block text-2xl md:text-3xl font-black text-emerald-600 font-mono">Twilio</span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block">SMS Gateway</span>
                  </div>
                  <div className="p-2.5 bg-white/50 rounded-2xl border border-slate-100">
                    <span className="block text-2xl md:text-3xl font-black text-emerald-600 font-mono">40%</span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block">{language === 'SW' ? 'Kuokoa Maji' : 'Water Saved'}</span>
                  </div>
                </div>
              </div>

              {/* Right Widget: Live Soil Simulator Card */}
              <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/80 border border-slate-200/60 relative">
                <div className="absolute top-[-10px] right-[20px] bg-emerald-500 text-white font-extrabold text-[10px] tracking-widest uppercase px-3 py-1 rounded-full shadow-md animate-pulse">
                  {language === 'SW' ? 'Simuleta ya Moja kwa Moja' : 'Live Simulator'}
                </div>

                <div className="mb-4">
                  <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                    <Activity size={18} className="text-emerald-600" />
                    <span>{t.simTitle}</span>
                  </h3>
                  <p className="text-slate-500 text-xs mt-1 leading-normal">
                    {t.simSub}
                  </p>
                </div>

                <div className="space-y-4 pt-2 text-xs">
                  {/* Crop Selector */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">{t.simLabelCrop}</label>
                    <select 
                      value={simCrop} 
                      onChange={(e) => setSimCrop(e.target.value)} 
                      className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 text-slate-800 focus:ring-2 focus:ring-emerald-500/20 capitalize font-semibold"
                    >
                      {Object.keys(CROPS_DATA).map((key) => (
                        <option key={key} value={key}>
                          {CROPS_DATA[key].icon} {CROPS_DATA[key].swahili} ({CROPS_DATA[key].category})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Soil Moisture Slider */}
                  <div className="space-y-1 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                    <div className="flex justify-between items-center font-bold text-slate-700">
                      <span>{t.simLabelMoisture}</span>
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-black ${simMoisture < 40 ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>
                        💧 {simMoisture}%
                      </span>
                    </div>
                    <input 
                      type="range" 
                      min="15" 
                      max="85" 
                      value={simMoisture} 
                      onChange={(e) => {
                        setSimMoisture(parseInt(e.target.value));
                      }} 
                      className="w-full accent-emerald-600 cursor-pointer my-2" 
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                      <span>15% ({language === 'SW' ? 'Kavu Sana' : 'Very Dry'})</span>
                      <span>85% ({language === 'SW' ? 'Safi / Imeloa' : 'Saturated'})</span>
                    </div>
                  </div>

                  {/* Farm Area & Irrigation Method */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">{t.simLabelArea}</label>
                      <input 
                        type="number" 
                        min="0.1" 
                        max="10.0" 
                        step="0.1" 
                        value={simArea} 
                        onChange={(e) => setSimArea(parseFloat(e.target.value) || 1.0)} 
                        className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 text-slate-800 font-mono font-bold" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">{t.simLabelMethod}</label>
                      <select 
                        value={simIrrMethod} 
                        onChange={(e) => setSimIrrMethod(e.target.value)} 
                        className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 text-slate-800 font-semibold"
                      >
                        <option value="Drip">{language === 'SW' ? 'Matone (Drip)' : 'Drip'}</option>
                        <option value="Sprinkler">{language === 'SW' ? 'Unyunyiziaji (Sprinkler)' : 'Sprinkler'}</option>
                        <option value="Flood">{language === 'SW' ? 'Mifereji (Flood)' : 'Flood'}</option>
                      </select>
                    </div>
                  </div>

                  {/* Calculation Outputs */}
                  <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100 space-y-2">
                    <div className="text-[10px] font-black uppercase text-emerald-800 tracking-wider flex items-center gap-1.5">
                      <CheckCircle size={12} />
                      <span>{t.simCalcResult}</span>
                    </div>

                    <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                      <span className="font-semibold text-slate-600">{t.simNeedWater}</span>
                      <span className="font-black text-emerald-800 text-sm font-mono">
                        {simulatedWater.toLocaleString()} {language === 'SW' ? 'Lita' : 'Liters'}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <span className="font-semibold text-slate-600 block">{t.simAlertText}</span>
                      <span className={`block font-extrabold text-[11px] ${simMoisture < 40 ? 'text-red-700 animate-pulse' : 'text-emerald-700'}`}>
                        {simMoisture < 40 ? t.simStatusDry : t.simStatusWet}
                      </span>
                    </div>
                  </div>

                  {/* SMS warning simulator preview */}
                  {simMoisture < 40 && (
                    <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 mt-2 space-y-2 animate-fadeIn relative">
                      <span className="absolute top-2 right-2 text-xs">📲</span>
                      <span className="text-[10px] font-black text-sky-800 uppercase tracking-widest block border-b border-sky-100 pb-1">
                        {t.simSmsPreview}
                      </span>
                      <p className="text-[11px] text-sky-900 leading-normal italic bg-white p-2.5 rounded-xl border border-sky-100 shadow-xs font-medium">
                        {language === 'SW'
                          ? `"Habari Mkulima. Sensa ya unyevu kwenye shamba lako la ${(CROPS_DATA[simCrop]?.swahili || simCrop).toUpperCase()} inaonyesha unyevu umeshuka hadi ${simMoisture}%. Kikokotoo kimepima mahitaji ya maji kuwa Lita ${simulatedWater.toLocaleString()}. - Smart Irrigation"`
                          : `"Hello Farmer. Soil moisture sensor on your ${simCrop.toUpperCase()} field shows moisture dropped to ${simMoisture}%. Recommended irrigation volume is ${simulatedWater.toLocaleString()} Liters. - Smart Irrigation"`}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* TELEMETRY WEATHER STATIONS SECTION */}
          <section className="bg-slate-900 text-white py-12 px-4 border-t border-slate-800">
            <div className="max-w-7xl mx-auto space-y-8">
              <div className="text-center space-y-2">
                <span className="text-[9px] font-mono font-black uppercase tracking-widest bg-emerald-950 text-emerald-400 border border-emerald-900 px-3 py-1.5 rounded-full">
                  {language === 'SW' ? 'SATELLITE & IOT STATION TELEMETRY' : 'SATELLITE & IOT STATION TELEMETRY'}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-white">
                  {language === 'SW' ? '📡 Vituo vya Hali ya Hewa & IoT Moja kwa Moja' : '📡 Real-time IoT Weather Stations'}
                </h2>
                <p className="text-slate-400 text-xs sm:text-sm max-w-xl mx-auto">
                  {language === 'SW' 
                    ? 'Tazama vipimo vinavyotumwa na sensa zetu kutoka mikoa mbalimbali yenye ukame nchini Tanzania.' 
                    : 'Track active sensor measurements transmitted from regions across agricultural basins.'}
                </p>
              </div>

              {/* Station Tabs */}
              <div className="flex justify-center gap-2 max-w-md mx-auto bg-slate-950 p-1 rounded-2xl border border-slate-800">
                {(['kilosa', 'bahi', 'mbarali'] as const).map((station) => (
                  <button
                    key={station}
                    onClick={() => setActiveStation(station)}
                    className={`flex-1 py-2 px-3 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                      activeStation === station
                        ? 'bg-emerald-600 text-white shadow-md'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {station === 'kilosa' ? '📍 Kilosa' : station === 'bahi' ? '📍 Bahi' : '📍 Mbarali'}
                  </button>
                ))}
              </div>

              {/* Active Station Card Details */}
              <div className="bg-slate-950 rounded-3xl p-6 sm:p-8 border border-slate-800/80 max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-5 space-y-4">
                  <div>
                    <span className="text-[9px] font-mono text-emerald-400 uppercase tracking-widest font-black block">Active IoT Station</span>
                    <h3 className="text-xl font-black text-white">{currentStation.location}</h3>
                    <p className="text-xs text-slate-500 font-bold">{currentStation.village}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${activeStation === 'bahi' ? 'bg-rose-500 animate-ping' : 'bg-emerald-400 animate-pulse'}`} />
                    <span className="text-xs font-bold text-slate-300">
                      {language === 'SW' ? currentStation.statusSw : currentStation.statusEn}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-slate-900 pt-4">
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 uppercase block font-black">Station Health</span>
                      <span className="text-sm font-bold font-mono text-white">{currentStation.health}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 uppercase block font-black">Battery Level</span>
                      <span className="text-sm font-bold font-mono text-white">{currentStation.battery}</span>
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-7 grid grid-cols-2 gap-3">
                  <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800/40 flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-orange-950/40 text-orange-400">
                      <Thermometer size={20} />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block font-black">{language === 'SW' ? 'Joto' : 'Temperature'}</span>
                      <span className="text-base font-black font-mono text-white">{currentStation.temp}</span>
                    </div>
                  </div>

                  <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800/40 flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-sky-950/40 text-sky-400">
                      <CloudSun size={20} />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block font-black">{language === 'SW' ? 'Unyevu' : 'Humidity'}</span>
                      <span className="text-base font-black font-mono text-white">{currentStation.humidity}</span>
                    </div>
                  </div>

                  <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800/40 flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-blue-950/40 text-blue-400">
                      <Droplets size={20} />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block font-black">{language === 'SW' ? 'Maji ya Udongo' : 'Soil Moisture'}</span>
                      <span className="text-base font-black font-mono text-emerald-400">{currentStation.moisture}</span>
                    </div>
                  </div>

                  <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800/40 flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-purple-950/40 text-purple-400">
                      <Sprout size={20} />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block font-black">{language === 'SW' ? 'Kipimo cha ETo' : 'Reference ETo'}</span>
                      <span className="text-base font-black font-mono text-purple-400">{currentStation.eto}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* KILIMO KWANZA ROI PLANNER & CALCULATOR */}
      {(activeSection === 'calculator') && (
        <section className="py-12 px-4 max-w-6xl mx-auto w-full animate-fadeIn">
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <span className="text-xs font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
                {language === 'SW' ? 'KIKOKOTOO CHA MAVUNO & ROI' : 'YIELD & ROI INVESTMENT PLANNER'}
              </span>
              <h2 className="text-3xl font-black text-slate-900">
                {language === 'SW' ? 'Kikokotoo cha Faida ya Kilimo (Kilimo Kwanza ROI)' : 'Kilimo Kwanza Profit & Yield Estimator'}
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm max-w-2xl mx-auto">
                {language === 'SW' 
                  ? 'Kadiria ongezeko la magunia ya mavuno, rasilimali za maji zilizookolewa, na faida ya kifedha kwa msimu mmoja kulingana na mazingira yako.' 
                  : 'Project your seasonal crop yields, pump utility savings, and gross financial returns under smart irrigation.'}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Inputs Form */}
              <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/60 shadow-xl space-y-6">
                <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
                  <Coins className="text-emerald-600" size={18} />
                  <span className="font-extrabold text-sm text-slate-900">{language === 'SW' ? 'Ingiza Data za Shamba' : 'Configure Farm Parameters'}</span>
                </div>

                <div className="space-y-4 text-xs font-bold text-slate-700">
                  {/* Select Region */}
                  <div className="space-y-1">
                    <label>{language === 'SW' ? 'Mkoa wako (Tanzania):' : 'Select Region:'}</label>
                    <select
                      value={calcRegion}
                      onChange={(e) => setCalcRegion(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 text-slate-800 focus:outline-hidden"
                    >
                      <option value="Morogoro">Morogoro (Kilosa)</option>
                      <option value="Dodoma">Dodoma (Bahi)</option>
                      <option value="Mbeya">Mbeya (Mbarali)</option>
                      <option value="Iringa">Iringa (Pawaga)</option>
                      <option value="Shinyanga">Shinyanga (Kahama)</option>
                    </select>
                  </div>

                  {/* Select Crop */}
                  <div className="space-y-1">
                    <label>{language === 'SW' ? 'Aina ya Zao:' : 'Crop Category:'}</label>
                    <select
                      value={calcCrop}
                      onChange={(e) => setCalcCrop(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 text-slate-800 capitalize focus:outline-hidden"
                    >
                      <option value="mpunga">🌾 Mpunga (Paddy)</option>
                      <option value="mahindi">🌽 Mahindi (Maize)</option>
                      <option value="nyanya">🍅 Nyanya (Tomato)</option>
                      <option value="vitunguu">🧅 Vitunguu (Onions)</option>
                      <option value="viazi">🥔 Viazi (Potatoes)</option>
                    </select>
                  </div>

                  {/* Area in Heka */}
                  <div className="space-y-1">
                    <label>{language === 'SW' ? 'Ukubwa wa Eneo (Heka):' : 'Plot Size (Acres / Heka):'}</label>
                    <input
                      type="number"
                      min={0.5}
                      max={50}
                      step={0.5}
                      value={calcArea}
                      onChange={(e) => setCalcArea(parseFloat(e.target.value) || 1)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 text-slate-800 font-mono font-bold focus:outline-hidden"
                    />
                  </div>

                  {/* Energy type */}
                  <div className="space-y-1">
                    <label>{language === 'SW' ? 'Nishati ya Pampu ya Maji:' : 'Water Pumping Power Source:'}</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['diesel', 'solar', 'grid'].map((src) => (
                        <button
                          key={src}
                          type="button"
                          onClick={() => setCalcEnergy(src as any)}
                          className={`py-2 px-1 text-[10px] font-black rounded-xl border transition-all cursor-pointer ${
                            calcEnergy === src
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {src === 'diesel' ? '⛽ Diesel' : src === 'solar' ? '☀️ Solar' : '⚡ Grid'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Outputs display */}
              <div className="lg:col-span-7 bg-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl space-y-6">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <span className="font-extrabold text-sm flex items-center gap-2">
                    <TrendingUp className="text-emerald-400" size={16} />
                    <span>{language === 'SW' ? 'Kadirio la Tija ya Shamba' : 'Yield & Financial Outlook'}</span>
                  </span>
                  <span className="text-[9px] font-mono font-black uppercase bg-slate-950 text-slate-400 border border-slate-800 px-2.5 py-1 rounded-lg">
                    {calcRegion} Region
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Traditional Yield vs Smart Yield */}
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-900 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-black block">Traditional Yield</span>
                      <span className="text-xl font-black font-mono text-slate-400">{roiResult.traditionalYield} {roiResult.unit}</span>
                    </div>
                    <span className="text-2xl">🚜</span>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-900 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-emerald-500 uppercase font-black block">Smart Pro Yield</span>
                      <span className="text-xl font-black font-mono text-emerald-400">+{roiResult.smartYield} {roiResult.unit}</span>
                    </div>
                    <span className="text-2xl animate-bounce" style={{ animationDuration: '3s' }}>🌾</span>
                  </div>
                </div>

                {/* Main Metrics list */}
                <div className="space-y-3.5 pt-2">
                  <div className="flex justify-between items-center text-xs border-b border-slate-800/60 pb-2">
                    <span className="text-slate-400">{language === 'SW' ? 'Maji yaliyookolewa kwa msimu:' : 'Water Saved / Season:'}</span>
                    <span className="font-black text-emerald-400 font-mono text-sm">💧 {roiResult.waterSavedLiters.toLocaleString()} Lita</span>
                  </div>

                  <div className="flex justify-between items-center text-xs border-b border-slate-800/60 pb-2">
                    <span className="text-slate-400">{language === 'SW' ? 'Mavuno kuongezeka kwa asilimia:' : 'Yield Output Surge %:'}</span>
                    <span className="font-black text-emerald-400 font-mono text-sm">📈 +75%</span>
                  </div>

                  <div className="flex justify-between items-center text-xs border-b border-slate-800/60 pb-2">
                    <span className="text-slate-400">{language === 'SW' ? 'Punguzo la gharama ya nishati:' : 'Energy & Pumping Savings:'}</span>
                    <span className="font-black text-emerald-400 font-mono text-sm">{roiResult.energySavingsTzs.toLocaleString()} TZS</span>
                  </div>

                  <div className="flex justify-between items-center text-xs border-b border-slate-800 pb-2">
                    <span className="text-slate-400">{language === 'SW' ? 'Kadirio la Ongezeko la Mapato:' : 'Projected Gross Revenue Increase:'}</span>
                    <span className="font-black text-emerald-400 font-mono text-sm">+{roiResult.smartRevenue.toLocaleString()} TZS</span>
                  </div>

                  {/* Net Seasonal Benefit Banner */}
                  <div className="bg-emerald-950/40 p-4 rounded-2xl border border-emerald-900/60 text-center">
                    <span className="text-[9px] text-emerald-400 uppercase font-black block tracking-wider mb-1">
                      {language === 'SW' ? 'Ziada ya Kipato kwa Msimu (Net Gain)' : 'Net Seasonal Value Added'}
                    </span>
                    <p className="text-2xl font-black font-mono text-emerald-400">
                      +{roiResult.extraCropProfit.toLocaleString()} TZS
                    </p>
                    <span className="text-[10px] text-slate-400 leading-tight block mt-1">
                      {language === 'SW' 
                        ? `Kiasi hiki ni baada ya kukadiria hesabu za soko la ${calcCrop.toUpperCase()} nchini Tanzania.` 
                        : `Estimated seasonal earnings surge utilizing automatic moisture scheduling.`}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SERVICES SUMMARY CARDS (ON DEMAND / HOME) */}
      {(activeSection === 'home') && (
        <section className="bg-white py-12 px-4 border-y border-slate-200/50">
          <div className="max-w-7xl mx-auto space-y-12">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <span className="text-xs font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
                {language === 'SW' ? 'TEKNOLOJIA YETU' : 'OUR PORTFOLIO'}
              </span>
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">
                {t.featureTitle}
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm">
                {t.featureSub}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Feature 1 */}
              <div className="bg-slate-50 hover:bg-white hover:shadow-xl hover:translate-y-[-4px] transition-all p-6 rounded-2xl border border-slate-200/50 space-y-3 group cursor-pointer">
                <div className="w-12 h-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20 transition group-hover:scale-110">
                  <Cpu size={22} />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">{t.iotTitle}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{t.iotDesc}</p>
              </div>

              {/* Feature 2 */}
              <div className="bg-slate-50 hover:bg-white hover:shadow-xl hover:translate-y-[-4px] transition-all p-6 rounded-2xl border border-slate-200/50 space-y-3 group cursor-pointer">
                <div className="w-12 h-12 rounded-xl bg-teal-500 text-white flex items-center justify-center shadow-lg shadow-teal-500/20 transition group-hover:scale-110">
                  <CloudSun size={22} />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">{t.satTitle}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{t.satDesc}</p>
              </div>

              {/* Feature 3 */}
              <div className="bg-slate-50 hover:bg-white hover:shadow-xl hover:translate-y-[-4px] transition-all p-6 rounded-2xl border border-slate-200/50 space-y-3 group cursor-pointer">
                <div className="w-12 h-12 rounded-xl bg-sky-500 text-white flex items-center justify-center shadow-lg shadow-sky-500/20 transition group-hover:scale-110">
                  <Smartphone size={22} />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">{t.smsTitle}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{t.smsDesc}</p>
              </div>

              {/* Feature 4 */}
              <div className="bg-slate-50 hover:bg-white hover:shadow-xl hover:translate-y-[-4px] transition-all p-6 rounded-2xl border border-slate-200/50 space-y-3 group cursor-pointer">
                <div className="w-12 h-12 rounded-xl bg-blue-500 text-white flex items-center justify-center shadow-lg shadow-blue-500/20 transition group-hover:scale-110">
                  <Droplets size={22} />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">{t.calcTitle}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{t.calcDesc}</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ABOUT SECTION */}
      {(activeSection === 'about' || activeSection === 'home') && (
        <section className="py-16 px-4">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Graphics/Impact info */}
            <div className="lg:col-span-5 bg-gradient-to-tr from-emerald-800 to-teal-700 text-white p-8 rounded-3xl space-y-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-[-50px] left-[-50px] w-48 h-48 bg-white/5 rounded-full pointer-events-none"></div>
              
              <span className="text-xs font-black uppercase bg-emerald-500/40 border border-emerald-400/20 px-3 py-1.5 rounded-full tracking-wider inline-block">
                {language === 'SW' ? 'UKWELI WA MFUMO' : 'SYSTEM METRICS'}
              </span>

              <h3 className="text-2xl font-black leading-tight">
                {language === 'SW' ? 'Kujitolea kuimarisha Maisha ya Wakulima nchini Tanzania' : 'Empowering Tanzania agricultural community'}
              </h3>

              <div className="space-y-4 pt-2 text-xs">
                <div className="flex items-start gap-3">
                  <CheckCircle size={18} className="text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-extrabold block">Mikoa Inayolengwa (Tanzania):</span>
                    <span className="text-emerald-100">Morogoro (Kilosa), Dodoma (Bahi), Mbeya (Mbarali).</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle size={18} className="text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-extrabold block">Teknolojia Inayotumika:</span>
                    <span className="text-emerald-100">Penman-Monteith, Satelaiti za NOAA/Open-Meteo, Twilio / Africa\'s Talking Gateway.</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle size={18} className="text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-extrabold block">Upimaji Unyevu:</span>
                    <span className="text-emerald-100">Tahadhari hutumwa kiotomatiki unyevu wa udongo ukishuka chini ya 40%.</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-emerald-700/60 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users size={16} />
                  <span className="text-[11px] font-bold text-emerald-200">Wasaidizi wote: Admin & Engineers</span>
                </div>
                <span className="text-xs bg-white text-emerald-900 font-extrabold px-3 py-1 rounded-full font-mono">v3.0</span>
              </div>
            </div>

            {/* Right details */}
            <div className="lg:col-span-7 space-y-6">
              <span className="text-xs font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
                {language === 'SW' ? 'KUHUSU SISI' : 'ABOUT US'}
              </span>
              <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
                {t.aboutTitle}
              </h2>
              <p className="text-slate-600 text-xs sm:text-sm md:text-base leading-relaxed">
                {t.aboutDesc1}
              </p>
              <p className="text-slate-600 text-xs sm:text-sm md:text-base leading-relaxed">
                {t.aboutDesc2}
              </p>

              <div className="pt-4 flex flex-wrap gap-3">
                <span className="px-3.5 py-1.5 bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs rounded-full">🌽 Mahindi</span>
                <span className="px-3.5 py-1.5 bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs rounded-full">🍅 Nyanya</span>
                <span className="px-3.5 py-1.5 bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs rounded-full">🌾 Mpunga</span>
                <span className="px-3.5 py-1.5 bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs rounded-full">🧅 Kitunguu</span>
                <span className="px-3.5 py-1.5 bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs rounded-full">🥔 Viazi</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* INTERACTIVE FARMER TESTIMONIALS SECTION */}
      {activeSection === 'home' && (
        <section className="bg-slate-100 py-12 px-4 border-t border-slate-200/50">
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <span className="text-xs font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
                {language === 'SW' ? 'USHUHUDA WA WAKULIMA' : 'FARMER SUCCESS STORIES'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                {language === 'SW' ? 'Wakulima Wetu Wanasemaje?' : 'Hear From Our Co-op Farmers'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1 */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm space-y-4">
                <div className="flex gap-1 text-amber-500">
                  {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed italic">
                  {language === 'SW'
                    ? `"Tulikuwa tukipata changamoto kubwa ya ukame kule Madibira Mbarali. Tangu tuanze kutumia sensa za unyevu, pampu yetu ya maji huwashwa tu pale inapohitajika. Mavuno ya mpunga yameongezeka sana!"`
                    : `"We faced harsh dry seasons here in Madibira Mbarali. Ever since setting up soil sensors, our pumps run only when critical. Our paddy rice bag output has almost doubled."`}
                </p>
                <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-800 font-black text-xs">JK</div>
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-900">Joseph Kahama</h4>
                    <span className="text-[10px] text-slate-400 block">Mpunga • Madibira, Mbeya</span>
                  </div>
                </div>
              </div>

              {/* Card 2 */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm space-y-4">
                <div className="flex gap-1 text-amber-500">
                  {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed italic">
                  {language === 'SW'
                    ? `"Tahadhari za SMS za kiswahili zinanisaidia sana! Kila mara udongo ukikauka naandikiwa SMS inayoniambia mahitaji ya maji, inanisaidia kuokoa mafuta ya dizeli ya kuwasha pampu."`
                    : `"Swahili text alerts keep me in perfect sync. Whenever fields dry up, a simple SMS tells me how much water is needed. Saves us massive diesel pumping expenses."`}
                </p>
                <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
                  <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-800 font-black text-xs">FJ</div>
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-900">Fatuma Juma</h4>
                    <span className="text-[10px] text-slate-400 block">Nyanya • Kilosa, Morogoro</span>
                  </div>
                </div>
              </div>

              {/* Card 3 */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm space-y-4">
                <div className="flex gap-1 text-amber-500">
                  {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed italic">
                  {language === 'SW'
                    ? `"Mfumo huu wa Smart Irrigation Tanzania ni rahisi kutumia. Sisi kama vikundi vya AMCOS Dodoma sasa tunaweza kuongeza tija ya kilimo na kupunguza upotevu wa maji kitaluni."`
                    : `"This smart irrigation framework has streamlined cooperative operations. Our Dodoma AMCOS groups now produce resilient crops with minimal water waste."`}
                </p>
                <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
                  <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center text-sky-800 font-black text-xs">IK</div>
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-900">Ibrahim Kipila</h4>
                    <span className="text-[10px] text-slate-400 block">Mahindi • Bahi, Dodoma</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ACCORDION FAQ SECTION */}
      {activeSection === 'home' && (
        <section className="py-12 px-4 max-w-4xl mx-auto w-full">
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <span className="text-xs font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
                {language === 'SW' ? 'MASWALI NA MAJIBU' : 'FAQS & SUPPORT'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                {language === 'SW' ? 'Maswali Yanayoulizwa Mara kwa Mara' : 'Frequently Asked Questions'}
              </h2>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <div 
                    key={index} 
                    className="bg-white border border-slate-200/60 rounded-2xl overflow-hidden transition-all duration-300 shadow-xs"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      className="w-full text-left p-5 flex justify-between items-center hover:bg-slate-50/80 transition cursor-pointer"
                    >
                      <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                        {language === 'SW' ? faq.qSw : faq.qEn}
                      </span>
                      <span>
                        {isOpen ? <ChevronUp size={16} className="text-emerald-600" /> : <ChevronDown size={16} className="text-slate-400" />}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="p-5 pt-0 border-t border-slate-100 text-xs text-slate-600 leading-relaxed bg-slate-50/50 animate-fadeIn">
                        {language === 'SW' ? faq.aSw : faq.aEn}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* CONTACT SECTION */}
      {activeSection === 'contact' && (
        <section className="py-16 px-4 max-w-4xl mx-auto w-full animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-200/60 space-y-8">
            <div className="text-center space-y-2">
              <span className="text-xs font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
                {t.contactTitle}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                {language === 'SW' ? 'Tutumie Ujumbe Wako' : 'Send Us Your Inquiry'}
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm max-w-md mx-auto">
                {t.contactSub}
              </p>
            </div>

            <form onSubmit={handleContactSubmit} className="space-y-4 text-sm font-semibold">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-600 text-xs">{t.contactName}</label>
                  <input 
                    type="text" 
                    required 
                    value={contactForm.name} 
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })} 
                    placeholder="mf: Fatuma Juma" 
                    className="w-full border border-slate-200 rounded-xl p-3 text-slate-800 bg-slate-50 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-600 text-xs">{t.contactPhone}</label>
                  <input 
                    type="tel" 
                    required 
                    value={contactForm.phone} 
                    onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })} 
                    placeholder="mf: 0794172297" 
                    className="w-full border border-slate-200 rounded-xl p-3 text-slate-800 bg-slate-50 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 font-mono" 
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-600 text-xs">{t.contactEmail}</label>
                <input 
                  type="email" 
                  value={contactForm.email} 
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })} 
                  placeholder="name@gmail.com" 
                  className="w-full border border-slate-200 rounded-xl p-3 text-slate-800 bg-slate-50 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 font-mono" 
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-600 text-xs">{t.contactMsg}</label>
                <textarea 
                  required 
                  rows={4} 
                  value={contactForm.message} 
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })} 
                  placeholder={language === 'SW' ? "Andika ujumbe wako hapa..." : "Write your inquiry here..."} 
                  className="w-full border border-slate-200 rounded-xl p-3 text-slate-800 bg-slate-50 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20" 
                />
              </div>

              <button 
                type="submit" 
                disabled={isSubmittingContact}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmittingContact ? '...' : t.contactSend}
              </button>
            </form>

            {/* Offline Contact Details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-slate-100 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row items-center gap-3 text-xs text-slate-600">
                <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <Phone size={16} />
                </div>
                <div>
                  <span className="font-extrabold block text-slate-800">{language === 'SW' ? 'Tupigie' : 'Call Us'}</span>
                  <span className="font-mono text-slate-500 font-bold">+255 794 172 297</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 text-xs text-slate-600">
                <div className="w-10 h-10 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                  <Mail size={16} />
                </div>
                <div>
                  <span className="font-extrabold block text-slate-800">Email</span>
                  <span className="font-mono text-slate-500 font-bold">info@smartirrigation.co.tz</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 text-xs text-slate-600">
                <div className="w-10 h-10 rounded-full bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                  <MapPin size={16} />
                </div>
                <div>
                  <span className="font-extrabold block text-slate-800">{language === 'SW' ? 'Ofisi Zetu' : 'Our Office'}</span>
                  <span className="font-mono text-slate-500 font-bold font-semibold">Sokoine, Morogoro, Tanzania</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200/60 py-10 mt-auto text-xs text-slate-400 text-center font-mono relative z-10">
        <div className="max-w-7xl mx-auto px-4 space-y-4">
          <div className="flex justify-center gap-6 text-slate-500 font-extrabold pb-4 border-b border-slate-100">
            <button onClick={() => setActiveSection('home')} className="hover:text-emerald-700 transition cursor-pointer">{language === 'SW' ? 'Nyumbani' : 'Home'}</button>
            <button onClick={() => setActiveSection('calculator')} className="hover:text-emerald-700 transition cursor-pointer">{language === 'SW' ? 'ROI Kikokotoo' : 'ROI Calculator'}</button>
            <button onClick={() => setActiveSection('about')} className="hover:text-emerald-700 transition cursor-pointer">{language === 'SW' ? 'Kuhusu' : 'About'}</button>
            <button onClick={() => setActiveSection('contact')} className="hover:text-emerald-700 transition cursor-pointer">{language === 'SW' ? 'Mawasiliano' : 'Contact'}</button>
          </div>
          <div className="space-y-1">
            <p>{t.footerRights}</p>
            <p className="text-emerald-700 font-black flex items-center justify-center gap-1.5">
              <ShieldCheck size={14} className="inline" />
              <span>Smart Irrigation Tanzania Pro v3.0 | Secure Platform</span>
            </p>
          </div>
        </div>
      </footer>

      {/* MODAL: LOGIN DIALOG */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="max-w-md w-full bg-white p-6 sm:p-8 rounded-3xl shadow-2xl border border-slate-200/80 relative">
            {/* Close Button */}
            <button 
              type="button" 
              onClick={() => setShowLoginModal(false)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition text-lg font-bold w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer font-black"
            >
              ×
            </button>

            <div className="text-center space-y-2 mb-6">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 shadow-sm animate-bounce" style={{ animationDuration: '3s' }}>
                <span className="text-3xl">🌾</span>
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Smart Irrigation</h2>
                <span className="text-xs text-emerald-600 font-extrabold font-mono tracking-wider uppercase block mt-0.5">Tanzania Pro</span>
              </div>
            </div>

            {/* SELECTION TABS: MIMI VS WASAIDIZI */}
            <div className="flex border-b border-slate-100 mb-5 gap-1 p-1 bg-slate-50 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setLoginType('mimi');
                  setUsernameInput('');
                  setPasswordInput('');
                }}
                className={`flex-1 py-2 text-xs font-black text-center rounded-lg transition-all cursor-pointer ${
                  loginType === 'mimi'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                }`}
              >
                👤 {language === 'SW' ? 'Mimi (Msimamizi)' : 'Me (Admin)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginType('msaidizi');
                  setUsernameInput('');
                  setPasswordInput('');
                }}
                className={`flex-1 py-2 text-xs font-black text-center rounded-lg transition-all cursor-pointer ${
                  loginType === 'msaidizi'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                }`}
              >
                👥 {language === 'SW' ? 'Wasaidizi' : 'Assistants'}
              </button>
            </div>

            <div className="bg-emerald-50/70 text-emerald-800 text-[11px] font-bold p-3 rounded-xl border border-emerald-100 mb-5 text-center leading-normal">
              {loginType === 'mimi' ? (
                language === 'SW' 
                  ? 'Kuingia kama Mhandisi Mkuu (Mimi) mwenye uwezo wote wa kusimamia.'
                  : 'Log in as Chief Engineer (Me) with full administrative controls.'
              ) : (
                language === 'SW'
                  ? 'Kuingia kama Msaidizi wa Mfumo (Huwezi kubadili wasifu au kufuta wakulima).'
                  : 'Log in as System Assistant (Restricted from profile edits and farmer deletions).'
              )}
            </div>

            {/* Login Form */}
            <form onSubmit={async (e) => {
              e.preventDefault();
              await onLogin(e);
            }} className="space-y-4">
              <div className="space-y-1 text-xs">
                <label className="font-extrabold text-slate-600">
                  {loginType === 'mimi'
                    ? (language === 'SW' ? 'Jina la Mtumiaji la Msimamizi/Mimi:' : 'Admin Username:')
                    : (language === 'SW' ? 'Jina la Mtumiaji la Msaidizi:' : 'Assistant Username:')
                  }
                </label>
                <input 
                  type="text" 
                  required 
                  value={usernameInput} 
                  onChange={(e) => setUsernameInput(e.target.value)} 
                  placeholder={loginType === 'mimi' ? "admin" : "Msaidizi..."} 
                  className="w-full border border-slate-200 rounded-xl py-2.5 px-4 text-slate-800 bg-slate-50 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 font-semibold" 
                />
              </div>

              <div className="space-y-1 text-xs">
                <label className="font-extrabold text-slate-600">{language === 'SW' ? 'Nenosiri:' : 'Password:'}</label>
                <div className="relative rounded-xl shadow-xs">
                  <input 
                    type={showPassword ? "text" : "password"} 
                    required 
                    value={passwordInput} 
                    onChange={(e) => setPasswordInput(e.target.value)} 
                    placeholder="••••••••" 
                    className="w-full border border-slate-200 rounded-xl py-2.5 pl-4 pr-11 text-slate-800 bg-slate-50 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 font-mono tracking-wide" 
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)} 
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {passwordError && (
                <div className="text-xs font-extrabold text-red-600 bg-red-50 p-3 rounded-xl border border-red-100 flex items-start gap-1.5 animate-pulse">
                  <span className="shrink-0 text-sm">⚠️</span>
                  <span>{passwordError}</span>
                </div>
              )}

              <button 
                type="submit" 
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
              >
                <KeyRound size={14} />
                <span>
                  {language === 'SW' ? 'Thibitisha & Ingia' : 'Authenticate & Unlock'}
                </span>
              </button>
            </form>

            <div className="text-center text-[9px] text-slate-400 font-bold font-mono border-t border-slate-100 pt-4 mt-5">
              Smart Irrigation Tanzania Pro v3.0
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
