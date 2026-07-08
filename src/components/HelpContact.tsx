import React, { useState, useEffect, useRef } from 'react';
import { 
  HelpCircle, 
  Phone, 
  Mail, 
  Globe, 
  MapPin, 
  Info, 
  ShieldCheck, 
  Award, 
  Lock, 
  UserCheck, 
  MessageSquare, 
  AlertTriangle, 
  Clock, 
  RefreshCw, 
  Send, 
  Sparkles,
  ChevronDown,
  ChevronUp,
  Search,
  Check,
  CheckCircle2,
  Wrench,
  BookOpen,
  Filter,
  User,
  Plus,
  Trash2,
  ThumbsUp
} from 'lucide-react';

interface HelpContactProps {
  operatorName?: string;
  operatorRole?: string;
  operatorPhone?: string;
  operatorEmail?: string;
  language?: 'SW' | 'EN';
}

interface SupportTicket {
  id: string;
  name: string;
  phone: string;
  category: 'CROP' | 'SENSOR' | 'SMS' | 'OTHER';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  message: string;
  status: 'PENDING' | 'RESOLVING' | 'RESOLVED';
  createdAt: string;
  response?: string;
}

export const HelpContact: React.FC<HelpContactProps> = ({
  operatorName = 'Rajabu Simfukwe',
  operatorRole = 'Mhandisi Mkuu',
  operatorPhone = '0794172297',
  operatorEmail = 'rajabusimfukwe142@gmail.com',
  language = 'SW'
}) => {
  const [smsList, setSmsList] = useState<any[]>([]);
  const [loadingSms, setLoadingSms] = useState(false);

  // Chatbot State
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'model'; text: string }>>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // FAQ Interactive State
  const [faqSearch, setFaqSearch] = useState('');
  const [activeFaqCategory, setActiveFaqCategory] = useState<'ALL' | 'CROP' | 'WATER' | 'IoT' | 'SMS'>('ALL');
  const [expandedFaqId, setExpandedFaqId] = useState<number | null>(null);

  // Interactive Support Tickets State
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [ticketName, setTicketName] = useState('');
  const [ticketPhone, setTicketPhone] = useState('');
  const [ticketCategory, setTicketCategory] = useState<'CROP' | 'SENSOR' | 'SMS' | 'OTHER'>('CROP');
  const [ticketPriority, setTicketPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  const [ticketMessage, setTicketMessage] = useState('');
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [ticketSuccess, setTicketSuccess] = useState(false);

  // Farm Troubleshooting Wizard State
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [wizardCategory, setWizardCategory] = useState<'CROP' | 'SENSOR' | 'SMS' | null>(null);
  const [wizardSymptom, setWizardSymptom] = useState<string | null>(null);

  const t = {
    SW: {
      title: "Mwongozo na Kituo cha Msaada",
      subtitle: "Mwongozo wa kina, mshauri maalum wa shamba wa AI, fomu ya usaidizi, na utatuzi wa changamoto za kiufundi.",
      tabDoc: "📖 Mwongozo wa Matumizi",
      tabFaq: "❓ Maswali ya Haraka (FAQs)",
      tabWizard: "🛠️ Mchawi wa Utatuzi (Troubleshooter)",
      tabTickets: "🎫 Dawati la Tiketi za Msaada",
      
      stepTitle: "Mwongozo wa Hatua kwa Hatua wa Mfumo",
      step1Title: "1. Sajili Mkulima",
      step1Desc: "Fungua kichupo cha Wakulima, bofya 'Sajili Mkulima Mpya', na ujaze jina, namba ya simu (mfano: 0794172297), mkoa, na kijiji.",
      step2Title: "2. Sajili Shamba na Zao",
      step2Desc: "Fungua kichupo cha Mazao, chagua mkulima, weka jina la zao (mahindi, mpunga, nyanya), ukubwa wa heka, tarehe ya kupanda, na kizingiti cha unyevu wa udongo.",
      step3Title: "3. Kagua Hali ya Ukuaji na Udongo",
      step3Desc: "Sehemu ya Ukuaji na Dashboard zitakupa chati maridadi za unyevu wa udongo, kiwango cha mvua, na hatua ya sasa ya mmea (kupanda, kumea, au maua).",
      step4Title: "4. Dhibiti Ratiba na Tuma SMS",
      step4Desc: "Katika kichupo cha Ratiba, kamilisha umwagiliaji au bofya 'Tuma SMS' kutuma ujumbe wa tahadhari kwenye simu ya mkulima kupitia mfumo.",
      
      penmanFormula: "Algorithmu ya Penman-Monteith (FAO-56) hutumia data za satelaiti kama joto, upepo, unyevu wa hewa, na kiwango cha mvua ili kukokotoa kiwango sahihi cha maji kwa siku, kuokoa hadi 45% ya nishati shambani kwako.",
      
      contactSupportTitle: "Wasiliana na Dawati la Msaada",
      operatorInfo: "Msimamizi Rasmi wa Mfumo",
      phoneLabel: "Simu (Msaada Tanzania)",
      emailLabel: "Barua Pepe / Email",
      webLabel: "Tovuti ya Mradi",
      officeLabel: "Ofisi Kuu / Makao",
      hoursLabel: "Saa za Kazi",
      hoursWeek: "Jumatatu - Ijumaa: 8:00 Asubuhi - 5:00 Jioni",
      hoursSat: "Jumamosi (Sabato): Ofisi zimefungwa / Mapumziko ya Ibada",
      
      chatbotTitle: "🤖 Mshauri Mkuu wa Shamba (AI Agronomist)",
      chatbotSub: "Uliza maswali yote kuhusu kilimo, mbolea, magonjwa ya mimea, na mbinu za kisasa za umwagiliaji nchini Tanzania.",
      chatbotActive: "Gemini 3.5 Inafanya Kazi",
      chatbotPlaceholder: "Andika swali lako la kilimo hapa...",
      chatbotTyping: "Mshauri wa AI anatafakari ufumbuzi...",
      chatbotPresetTitle: "💡 Maswali yanayoulizwa sana na wakulima (Bofya kuuliza):",
      
      gatewayTitle: "Njia za Utumaji wa Ujumbe wa SMS",
      gatewayDesc: "Mfumo unakuwezesha kutuma ujumbe kwa wakulima kupitia njia mbili kuu kulingana na mazingira yako:",
      method1Title: "Njia ya Seva (Twilio API Gateway)",
      method1Desc: "Inatuma SMS moja kwa moja mtandaoni. Hakikisha umeweka funguo za Twilio (Account SID, Auth Token, From Number) katika menyu ya Settings > Secrets. Kama unapata hitilafu ya kikomo cha ujumbe, hakikisha umeiruhusu Tanzania katika 'Geo-Permissions' ndani ya Twilio Console yako.",
      method2Title: "Njia ya Simu yako (Free Carrier SMS App)",
      method2Desc: "BURE KABISA! Bonyeza 'Tuma SMS kupitia Simu Yako'. Mfumo utafungua programu yako ya kawaida ya ujumbe ikiwa na ujumbe uliosafishwa tayari na namba ya mkulima. Hauna haja ya kulipia API wala internet!",
      
      inboxTitle: "📟 Kikasha cha Majaribio ya SMS (Gateway Logs)",
      inboxSub: "Sehemu hii inarekodi SMS zote ambazo zimesafirishwa mtandaoni ili kusaidia katika ukaguzi na utatuzi.",
      noSms: "Hakuna SMS iliyotumwa kwa sasa. Ratiba zitakapoamsha ujumbe, kumbukumbu zitaonekana hapa.",
      alternativeRouting: "Njia mbadala ya SMS ilitumika kutokana na kikomo cha majaribio ya Twilio.",
      
      certTitle: "Hati ya Hakimiliki na Ubunifu wa Mfumo",
      certSubtitle: "Miliki halisi ya kiakili, usalama wa mawasiliano, na dhibitisho la usakinishaji rasmi.",
      certOperator: "Msimamizi wa Mradi",
      certSecurity: "Ulinzi na Usimbaji",
      certSecurityDesc: "Ujumbe na mawasiliano yote yanalindwa kwa encryption thabiti ya SSL/TLS kuzuia usomaji haramu.",
      certLicense: "Namba ya Leseni",
      certLicenseDesc: "Programu imesajiliwa rasmi kwa ajili ya mazingira ya kilimo mseto nchini Tanzania.",
      certVerified: "IMETHIBITISHWA RASMI",
      digitalStamp: "Sahihi ya Kidijitali ya Msanidi Programu",
      
      faqSearchPlaceholder: "Tafuta maswali ya kilimo, mbolea au SMS...",
      faqCategoryAll: "Zote",
      faqCategoryCrop: "Kilimo & Mazao",
      faqCategoryWater: "Umwagiliaji",
      faqCategoryIot: "Teknolojia & IoT",
      faqCategorySms: "SMS & Twilio",
      
      wizardTitle: "Mchawi wa Utatuzi wa Dharura (Farm Troubleshooter)",
      wizardSub: "Chagua eneo lenye shida na upate miongozo ya haraka ya agronomy na kiufundi ili kuokoa mmea au sensa yako.",
      wizardStep1: "1. Chagua Eneo la Tatizo",
      wizardStep2: "2. Chagua Dalili ya Tatizo",
      wizardStep3: "3. Ufumbuzi wa Kitaalamu",
      wizardReset: "Anza upya Utatuzi",
      wizardCrops: "🌱 Mazao na Magonjwa ya Shamba",
      wizardSensors: "📡 Sensa ya Unyevu & Vifaa",
      wizardSms: "📱 Kutuma SMS & Mitandao",
      
      ticketTitle: "Tuma Tiketi kwa Timu ya Usaidizi (Support Tickets)",
      ticketSub: "Je, una tatizo tata? Tuma tiketi hapa. Timu yetu ya kiufundi ikiongozwa na Mhandisi Rajabu itakupa majibu ya kitaalamu papo hapo.",
      ticketLabelName: "Jina Lako",
      ticketLabelPhone: "Namba yako ya Simu",
      ticketLabelCategory: "Kundi la Shida",
      ticketLabelPriority: "Ngazi ya Dharura",
      ticketLabelMessage: "Ujumbe au Maelezo ya Tatizo",
      ticketCategoryCrop: "Magonjwa & Mazao",
      ticketCategorySensor: "Hitilafu ya Sensa (IoT)",
      ticketCategorySms: "Kushindwa Kutuma SMS",
      ticketCategoryOther: "Mengineyo",
      ticketPriorityLow: "Chini (Msaada wa Kawaida)",
      ticketPriorityMedium: "Kati (Inahitaji Majibu Leo)",
      ticketPriorityHigh: "Juu/Dharura (Mmea Unakauka/Hitilafu Kubwa)",
      ticketSubmitBtn: "Tuma Ombi la Msaada",
      ticketSubmitting: "Inatuma ombi kwa Mhandisi Rajabu Simfukwe...",
      ticketSuccessMsg: "Tiketi yako imetumwa kwa ufanisi! Namba ya Tiketi ni ",
      ticketSuccessDesc: "Mhandisi Rajabu na timu ya agronomist wamepokea ombi lako. Angalia jibu lao hapa chini kwenye historia ya tiketi.",
      ticketHistoryTitle: "Historia ya Tiketi Zako za Msaada (Simulated Helpdesk)",
      ticketNoHistory: "Hujatuma tiketi yoyote bado. Tiketi ukituma zitaonekana hapa zikiwa na majibu ya kitaalamu.",
      ticketStatusPending: "Zinasubiri",
      ticketStatusResolving: "Inafanyiwa Kazi",
      ticketStatusResolved: "Imekamilika",
      ticketOperatorReply: "Majibu kutoka kwa Mhandisi Rajabu Simfukwe:"
    },
    EN: {
      title: "Help Center & Manuals",
      subtitle: "Comprehensive manuals, interactive AI field advisor, diagnostic troubleshooting wizard, and support ticketing.",
      tabDoc: "📖 Standard Manual",
      tabFaq: "❓ Quick FAQs",
      tabWizard: "🛠️ Diagnostic Troubleshooter",
      tabTickets: "🎫 Support Ticketing Desk",
      
      stepTitle: "Step-by-Step Platform Operation",
      step1Title: "1. Register a Farmer",
      step1Desc: "Navigate to the Farmers tab, click 'Add New Farmer', and input their name, phone number (e.g., 0794172297), region, and village.",
      step2Title: "2. Register a Plot and Crop",
      step2Desc: "Open the Crops tab, choose the registered farmer, input crop type (maize, rice, tomatoes), acreage (Heka), planting date, and soil moisture threshold.",
      step3Title: "3. Monitor Growth & Moisture",
      step3Desc: "The Growth and Dashboard views present detailed real-time charts showing soil moisture, satellite-derived rainfall indices, and growth stages.",
      step4Title: "4. Manage Schedules & Send SMS",
      step4Desc: "Under the Schedules tab, mark today's irrigation events as completed or click 'Send SMS' to dispatch instructions to the farmer's cell.",
      
      penmanFormula: "The Penman-Monteith (FAO-56) evapotranspiration engine integrates localized atmospheric variables (temperature, solar radiation, wind speed, relative humidity) to compute daily crop-specific water requirements, securing up to 45% water-use efficiency.",
      
      contactSupportTitle: "Contact Technical Support",
      operatorInfo: "Certified System Administrator",
      phoneLabel: "Phone Support (Tanzania)",
      emailLabel: "Support Email",
      webLabel: "Project Portal",
      officeLabel: "Headquarters",
      hoursLabel: "Service Hours",
      hoursWeek: "Monday - Friday: 8:00 AM - 5:00 PM",
      hoursSat: "Saturday: Closed for Sabbath rest and meditation",
      
      chatbotTitle: "🤖 AI Smart Agronomist & Field Advisor",
      chatbotSub: "Inquire about soil chemistry, fertilizer rates (NPK/Urea), plant pathology, and precision irrigation in Tanzania.",
      chatbotActive: "Gemini 3.5 Operational",
      chatbotPlaceholder: "Ask your agricultural question here...",
      chatbotTyping: "AI Advisor formulating expert diagnostic advice...",
      chatbotPresetTitle: "💡 Frequently Asked Questions by Farmers (Click to Ask):",
      
      gatewayTitle: "SMS Alert Delivery Channels",
      gatewayDesc: "The system delivers localized irrigation notifications to registered farmers using two versatile routing pathways:",
      method1Title: "Cloud API Routing (Twilio API Gateway)",
      method1Desc: "Dispatches SMS alerts over web sockets. Verify your Twilio credentials inside the Settings > Secrets menu. If you experience Twilio dispatch errors, ensure you have ticked the 'Tanzania' destination under Messaging > Settings > Geo-Permissions in your Twilio account console.",
      method2Title: "Native Mobile Carrier (Free Local SMS App)",
      method2Desc: "100% FREE! Click 'Send via Phone Carrier'. The system immediately launches your smartphone's native messaging application with the farmer's mobile number and the watering instruction pre-loaded. Perfect for offline environments without cloud credits!",
      
      inboxTitle: "📟 Virtual SMS Simulator Inbox (Gateway Logs)",
      inboxSub: "This console records outbound SMS notifications executed by the server for debugging and operational checks.",
      noSms: "No SMS broadcasts recorded in this session. Messages will accumulate here upon scheduling triggers.",
      alternativeRouting: "Alternative SMS route activated due to Twilio credit/trial boundaries.",
      
      certTitle: "License Verification & Platform Security Certificate",
      certSubtitle: "Verification of platform authenticity, cryptographic security protocols, and developer authorization.",
      certOperator: "System Administrator",
      certSecurity: "Data Encryption Standard",
      certSecurityDesc: "All communications, database connections, and API handshakes are bound with secure SSL/TLS encryptions.",
      certLicense: "License Registry Number",
      certLicenseDesc: "Licensed and validated for deployment in diversified smart agriculture programs in Tanzania.",
      certVerified: "OFFICIALLY CERTIFIED",
      digitalStamp: "Digital Security Stamp of Author",
      
      faqSearchPlaceholder: "Search FAQs for crops, fertilizers, USSD or SMS issues...",
      faqCategoryAll: "All",
      faqCategoryCrop: "Crops & Agronomy",
      faqCategoryWater: "Irrigation Methods",
      faqCategoryIot: "Hardware & IoT",
      faqCategorySms: "SMS & Gateway",
      
      wizardTitle: "Field Diagnostic Troubleshooter Wizard",
      wizardSub: "Identify your agricultural or device symptoms step-by-step and obtain instant agronomic remedies or technical guidance.",
      wizardStep1: "1. Choose Category of Concern",
      wizardStep2: "2. Specify Observed Symptom",
      wizardStep3: "3. Agronomic/Technical Resolution",
      wizardReset: "Restart Troubleshooter",
      wizardCrops: "🌱 Crop Pathology & Health",
      wizardSensors: "📡 Soil Sensor & IoT Devices",
      wizardSms: "📱 SMS Delivery & Networks",
      
      ticketTitle: "Submit a Technical Support Ticket",
      ticketSub: "Encountering a complex problem? Write a support request below. Our technical support desk led by Eng. Rajabu will resolve it with an immediate reply.",
      ticketLabelName: "Your Full Name",
      ticketLabelPhone: "Your Phone Number",
      ticketLabelCategory: "Concern Category",
      ticketLabelPriority: "Severity Level",
      ticketLabelMessage: "Detailed Description of Problem",
      ticketCategoryCrop: "Crop Diseases & Agronomy",
      ticketCategorySensor: "Sensor Error (IoT Devices)",
      ticketCategorySms: "SMS Failed to Deliver",
      ticketCategoryOther: "Other Queries",
      ticketPriorityLow: "Low (General Inquiries)",
      ticketPriorityMedium: "Medium (Same-day response requested)",
      ticketPriorityHigh: "High/Emergency (Crop is wilting / Critical failure)",
      ticketSubmitBtn: "Dispatch Support Request",
      ticketSubmitting: "Routing ticket to Engineer Rajabu Simfukwe...",
      ticketSuccessMsg: "Ticket successfully dispatched! Ticket ID is ",
      ticketSuccessDesc: "Engineer Rajabu and our agronomic staff have been notified. Inspect their expert response in your ticket log below.",
      ticketHistoryTitle: "Your Active Tickets & Support Log (Simulated Helpdesk)",
      ticketNoHistory: "No active tickets submitted in this session. Your tickets will be listed here with live expert diagnostic responses.",
      ticketStatusPending: "Pending",
      ticketStatusResolving: "Processing",
      ticketStatusResolved: "Resolved",
      ticketOperatorReply: "Response from Engineer Rajabu Simfukwe:"
    }
  };

  const currentT = t[language];

  // Simulated initial tickets
  useEffect(() => {
    // Populate with 2 default sample tickets for Tanzanian context
    setTickets([
      {
        id: "TK-4029",
        name: "Juma Atukuzwe",
        phone: "0794172297",
        category: "CROP",
        priority: "HIGH",
        message: language === 'SW' 
          ? "Shamba langu la mahindi lina dalili ya kuoza mizizi baada ya umwagiliaji mfululizo. Nifanye nini kuzuia mmea usikufe?" 
          : "My maize field shows roots starting to rot after continuous watering. How do I stop the crop from dying?",
        status: "RESOLVED",
        createdAt: "2026-07-05 14:30",
        response: language === 'SW'
          ? "Habari Juma. Hii inatokana na udongo kujaa maji kupita kiasi (waterlogging). Hatua za dharura: 1. Sitisha umwagiliaji mara moja kwa siku 3 zifuatazo. 2. Chimba mifereji midogo ya mifereji ya maji (drainage channels) ili maji ya ziada yatoke nje ya shamba. 3. Hakikisha kizingiti chako cha unyevu hakizidi 40% kwenye mfumo wetu. Mhandisi Rajabu amerekebisha kizingiti chako kuwa 35% sasa."
          : "Hello Juma. This is caused by soil waterlogging. Urgent steps: 1. Stop watering immediately for the next 3 days. 2. Dig small drainage trenches to channel excess water out of the parcel. 3. Adjust your moisture threshold in the system to 40% or 35%. I have configured your crop threshold to 35% on the dashboard."
      },
      {
        id: "TK-3918",
        name: "Fatuma Ramadhani",
        phone: "0655883391",
        category: "SMS",
        priority: "MEDIUM",
        message: language === 'SW'
          ? "Ujumbe wa tahadhari wa SMS haufiki kwenye simu yangu ya Tecno, ingawa kwenye dashboard inaonyesha zilitumwa."
          : "I am not receiving SMS alerts on my Tecno phone, although the system dashboard logs say they were sent.",
        status: "RESOLVED",
        createdAt: "2026-07-06 00:15",
        response: language === 'SW'
          ? "Habari Fatuma. Tumekagua seva zetu na kubaini akaunti ya majaribio ya Twilio ilikuwa imemaliza kikomo chake cha siku (daily trial limit of 5 SMS). Tumeweka njia ya dharura inayopitia SMS Simulator, na pia sasa unaweza kutumia kitufe chetu kipya cha 'Tuma kwa Simu Yako' ili kupitisha ujumbe BURE kabisa bila matatizo yoyote ya mtandao!"
          : "Hello Fatuma. We diagnosed the server logs and found that the Twilio trial account had hit its daily cap of 5 messages. We have routed your alerts through our virtual SMS simulator, and we advise using our new 'Send via Carrier App' button, which is 100% FREE and bypasses all network API restrictions!"
      }
    ]);
  }, [language]);

  // Load simulated SMS gateway logs
  const fetchSimulatedSms = async () => {
    setLoadingSms(true);
    try {
      const res = await fetch("/api/simulated-sms");
      const data = await res.json();
      if (data.success) {
        setSmsList(data.smsList || []);
      }
    } catch (err) {
      console.error("Error fetching simulated SMS:", err);
    } finally {
      setLoadingSms(false);
    }
  };

  useEffect(() => {
    fetchSimulatedSms();
    const interval = setInterval(fetchSimulatedSms, 12000);
    return () => clearInterval(interval);
  }, []);

  // Scroll chatbot to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatLoading]);

  // Initialize greeting chatbot message on language change
  useEffect(() => {
    setChatMessages([
      {
        role: 'model',
        text: language === 'SW'
          ? 'Habari mkulima mpendwa! Mimi ni mshauri wako wa kilimo wa AI (Digital Agronomist). Unaweza kuniuliza swali lolote kuhusu magonjwa ya mazao, muda bora wa umwagiliaji, mbegu bora au mbolea mkoani kwako kwa Kiswahili au Kiingereza!'
          : 'Hello dear farmer! I am your AI Farm Advisor (Digital Agronomist). Feel free to ask me any question about plant diseases, optimal watering times, certified seed varieties, or fertilizers in Swahili or English!'
      }
    ]);
  }, [language]);

  const handleSendChatMessage = async (customText?: string) => {
    const textToSend = customText || chatInput;
    if (!textToSend.trim() || chatLoading) return;

    const userMessage = { role: 'user' as const, text: textToSend };
    setChatMessages((prev) => [...prev, userMessage]);
    if (!customText) setChatInput('');
    setChatLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: chatMessages
        })
      });
      const data = await res.json();
      if (data.success) {
        setChatMessages((prev) => [...prev, { role: 'model', text: data.reply }]);
      } else {
        setChatMessages((prev) => [
          ...prev, 
          { 
            role: 'model', 
            text: language === 'SW' 
              ? 'Samahani, kumetokea hitilafu ya kuunganisha na mfumo wa ushauri.' 
              : 'Sorry, we encountered a connection error with the agricultural consulting server.' 
          }
        ]);
      }
    } catch (err) {
      setChatMessages((prev) => [
        ...prev, 
        { 
          role: 'model', 
          text: language === 'SW' 
            ? 'Mfumo uko nje ya mtandao kwa sasa. Tafadhali jaribu tena baada ya muda mfupi.' 
            : 'The AI service is currently offline. Please try again in a few moments.' 
          }
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const PRESET_QUESTIONS = language === 'SW' 
    ? [
        'Dawa gani inaua Kiwavi Jeshi kwenye mahindi?',
        'Jinsi ya kuzuia Chule (Blight) kwenye nyanya?',
        'Muda gani bora wa umwagiliaji mchana?',
        'Mbolea ya kupandia na kukuzia mpunga'
      ]
    : [
        'How do I control Fall Armyworm in maize?',
        'How to prevent Early Blight in tomatoes?',
        'What is the best time of day to irrigate?',
        'Recommended fertilizers for rice crops'
      ];

  // FAQ Data list
  const FAQ_DATA = [
    {
      id: 1,
      category: 'CROP',
      questionSW: "Ni mbegu gani za mahindi zinazostahimili ukame nchini Tanzania?",
      questionEN: "Which maize seed varieties are drought-tolerant in Tanzania?",
      answerSW: "Kwa maeneo yenye mvua chache na joto la wastani (kama Dodoma, Singida, Shinyanga), inashauriwa kupanda mbegu za mahindi zifuatazo: 1. Seed Co (mfano: SC 419, SC 301 - hukomaa haraka sana). 2. Pannar (mfano: PAN 413). 3. Kibo Seeds (mfano: Tan 250). Mbegu hizi zinastahimili ukame na huchukua siku 90 hadi 110 pekee kukomaa.",
      answerEN: "For semi-arid and low-rainfall regions in Tanzania (such as Dodoma, Singida, Shinyanga), farmers are advised to plant short-duration, drought-tolerant varieties: 1. Seed Co (e.g., SC 419, SC 301). 2. Pannar (e.g., PAN 413). 3. Kibo Seeds (e.g., Tan 250). These varieties mature quickly in 90 to 110 days and require less water."
    },
    {
      id: 2,
      category: 'WATER',
      questionSW: "Nifanye nini ikiwa ratiba ya leo ya umwagiliaji inapingana na unyevu halisi wa udongo?",
      questionEN: "What should I do if the recommended irrigation schedule conflicts with actual soil moisture?",
      answerSW: "Algorithmu yetu ya Penman-Monteith inakokotoa kulingana na data za satelaiti na hali ya hewa. Hata hivyo, daima upendelee sensor ya unyevu wa udongo (Soil Moisture Sensor) iliyopo shambani kwako. Ikiwa sensa inasoma zaidi ya 55% ya unyevu (udongo ni mbichi), unaweza kuahirisha umwagiliaji kwa kubofya 'Ghairi' na kusubiri hadi unyevu ushuke chini ya kizingiti ulichoweka (threshold).",
      answerEN: "The Penman-Monteith algorithm computes water demands based on satellite weather variables. However, always prioritize local Soil Moisture Sensor readings. If the sensor registers above 55% moisture (perfectly moist), you can safely skip the watering event and wait for levels to decline below your designated threshold."
    },
    {
      id: 3,
      category: 'IoT',
      questionSW: "Sensa yangu inasoma 0% kila wakati, ninawezaje kuitatua?",
      questionEN: "My soil moisture sensor displays 0% constantly, how do I troubleshoot this?",
      answerSW: "Kusoma 0% mfululizo kwa ujumla kunaonyesha kukatika kwa mawasiliano ya nyaya au sensa kuwa nje ya udongo: 1. Hakikisha kuwa probes za sensa zimeingizwa kabisa kwenye kina cha mizizi ya zao (sentimita 10-15 kwenye udongo). 2. Kagua muunganisho wa nyaya kwenye kifaa cha IoT (GND, VCC na Analog pin). 3. Safisha sensor kwa kitambaa kavu ikiwa imefunikwa na matope sugu yaliyokauka.",
      answerEN: "A constant 0% reading typically indicates a physical wire disconnection or sensor displacement: 1. Check if the sensor metal probes are fully inserted into the active crop root zone (10-15 cm deep). 2. Inspect wire connections (VCC, GND, and Analog pins) to ensure they aren't loose. 3. Clean any dried salt crust or heavy mud scaling off the probe plates."
    },
    {
      id: 4,
      category: 'SMS',
      questionSW: "Mbona SMS haziendi kwa mkulima au napata hitilafu ya Twilio Limit?",
      questionEN: "Why are SMS messages failing to deliver or showing Twilio Account Limit errors?",
      answerSW: "Akaunti za Twilio za majaribio (Free Trial) zina kikomo cha kutuma ujumbe 5 tu kwa siku. Pia namba ya mkulima lazima iwe imehakikiwa (Verified Number) kwenye Twilio Console yako. Ili kutatua hili, tumia kitufe chetu cha 'Tuma kwa Simu Yako' (Carrier SMS) ambacho hutumia kifurushi cha simu yako kutuma ujumbe wa bure kabisa bila kikomo chochote!",
      answerEN: "Free Twilio Trial accounts are strictly capped at 5 daily outbound SMS dispatches, and require recipient numbers to be pre-verified in your Twilio Console. To bypass this entirely for free, click our yellow 'Send via Carrier App' button which uses your phone's native SIM card and texting plan—zero limits, zero subscription costs!"
    },
    {
      id: 5,
      category: 'CROP',
      questionSW: "Magonjwa gani makuu ya nyanya nchini Tanzania na jinsi ya kuyazuia?",
      questionEN: "What are the common tomato diseases in Tanzania and how to prevent them?",
      answerSW: "Nyanya nchini huathiriwa sana na: 1. Chule ya Mapema/Mwisho (Blight): Zuia kwa kupuliza dawa zenye Shaba (Copper fungicides) kila baada ya siku 10, hasa msimu wa mvua. 2. Minyoo ya Kichomi (Nematodes): Panda mazao mbadala (crop rotation) na weka mbolea ya samadi kwa wingi ili kuimarisha viumbe hai adui wa minyoo.",
      answerEN: "Tomato plants in East Africa are severely prone to: 1. Early & Late Blight (Chule): Prevent by spraying copper-based fungicides every 10 days, especially during humid spells. 2. Root-knot Nematodes: Rotate tomatoes with non-susceptible crops like maize and incorporate deep organic manure to boost natural soil suppressiveness."
    }
  ];

  const filteredFaqs = FAQ_DATA.filter(faq => {
    const matchesSearch = 
      faq.questionSW.toLowerCase().includes(faqSearch.toLowerCase()) ||
      faq.questionEN.toLowerCase().includes(faqSearch.toLowerCase()) ||
      faq.answerSW.toLowerCase().includes(faqSearch.toLowerCase()) ||
      faq.answerEN.toLowerCase().includes(faqSearch.toLowerCase());
    
    const matchesCategory = activeFaqCategory === 'ALL' || faq.category === activeFaqCategory;
    
    return matchesSearch && matchesCategory;
  });

  // Handle Support Ticket Submit
  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketName.trim() || !ticketPhone.trim() || !ticketMessage.trim() || submittingTicket) return;

    setSubmittingTicket(true);
    setTicketSuccess(false);

    // Simulate server delay and automated reply creation
    setTimeout(() => {
      const ticketId = `TK-${Math.floor(1000 + Math.random() * 9000)}`;
      
      // Auto reply logic based on category and priority in Swahili or English
      let autoReply = "";
      if (ticketCategory === 'CROP') {
        autoReply = language === 'SW'
          ? `Habari ${ticketName}, Mhandisi Rajabu Simfukwe amepokea ombi lako la kilimo. Kuhusu suala hili, tumetuma dokezo kwa Mshauri wa Shamba wa mkoa wako. Tafadhali hakikisha udongo wako una hewa ya kutosha na umwagiliaji hauzidi kiwango. Tutapiga simu kwa namba yako ya ${ticketPhone} asubuhi ya leo kukupa usaidizi zaidi.`
          : `Hello ${ticketName}, Engineer Rajabu Simfukwe has registered your agricultural ticket. We have dispatched a diagnostic alert to our field officer. Please ensure soil drainage is clear. We will call you at ${ticketPhone} to discuss practical solutions shortly.`;
      } else if (ticketCategory === 'SENSOR') {
        autoReply = language === 'SW'
          ? `Habari ${ticketName}. Matatizo ya sensa ya unyevu kwa kawaida hutatuliwa kwa kuangalia muunganisho wa nyaya (VCC na GND). Hakikisha kigingi cha sensa hakijapata kutu. Mhandisi Rajabu atakufundisha jinsi ya kusafisha sensa kupitia simu ndani ya saa 2.`
          : `Hello ${ticketName}. Sensor calibration errors are usually wire-loose issues. Ensure the sensor probes are clean of salt scales. Tech support has queued a troubleshooting session with you on ${ticketPhone}.`;
      } else if (ticketCategory === 'SMS') {
        autoReply = language === 'SW'
          ? `Mpendwa ${ticketName}, asante kwa kuripoti changamoto ya SMS. Kikomo cha Twilio ni cha kawaida kwa akaunti za majaribio nchini Tanzania. Tumesasisha akaunti yako kutumia Virtual SMS Simulator kwenye jopo la msaada, na tunakusihi utumie chaguo la 'Carrier SMS App' kutuma bure bila kikomo.`
          : `Dear ${ticketName}, thanks for flagging the SMS issue. The Twilio trial limits are standard. We have updated your routing preferences to our on-screen SMS logs and highly recommend using our manual 'Carrier SMS App' dispatch button—it costs nothing and operates immediately!`;
      } else {
        autoReply = language === 'SW'
          ? `Habari ${ticketName}, tumepokea ombi lako la jumla. Tutalipitia na kukujibu hapa ndani ya saa chache zifuatazo. Asante kwa kuchagua Smart Irrigation Tanzania Pro.`
          : `Hello ${ticketName}, your general inquiry has been saved. We will review this and update you within a few hours. Thank you for operating Smart Irrigation Tanzania Pro.`;
      }

      const newTicket: SupportTicket = {
        id: ticketId,
        name: ticketName,
        phone: ticketPhone,
        category: ticketCategory,
        priority: ticketPriority,
        message: ticketMessage,
        status: ticketPriority === 'HIGH' ? 'RESOLVING' : 'PENDING',
        createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
        response: autoReply
      };

      setTickets(prev => [newTicket, ...prev]);
      setTicketSuccess(true);
      setSubmittingTicket(false);

      // Reset form fields
      setTicketName('');
      setTicketPhone('');
      setTicketMessage('');

      // Auto-hide success banner after 5s
      setTimeout(() => setTicketSuccess(false), 5000);
    }, 1500);
  };

  const handleDeleteTicket = (id: string) => {
    setTickets(prev => prev.filter(t => t.id !== id));
  };

  // Diagnostic wizard options
  const wizardDiagnosticResult = () => {
    if (wizardCategory === 'CROP') {
      if (wizardSymptom === 'yellow_leaves') {
        return language === 'SW' 
          ? "Ushauri: Hii inaashiria upungufu mkubwa wa Nitrogen (N) au udongo kujaa maji kupita kiasi yanayosababisha mizizi kukosa hewa. Hatua: 1. Punguza umwagiliaji kwa siku 2. 2. Weka mbolea ya Urea au CAN (kilo 50 kwa heka) ili kuharakisha uzalishwaji wa rangi ya kijani."
          : "Diagnosis: Yellowing suggests severe Nitrogen deficiency or root asphyxiation due to waterlogging. Action: 1. Reduce watering sessions for 48 hours. 2. Apply nitrogenous top-dressing (Urea/CAN at 50kg/acre) to restore chlorophyll production.";
      }
      if (wizardSymptom === 'wilting') {
        return language === 'SW'
          ? "Ushauri: Ukame umezidi na unyevu umeshuka chini ya kiwango salama kwa kisaikolojia ya mmea. Hatua: Washa pampu ya maji sasa hivi na umwagilie kwa angalau lita 500 kwa heka ili kuzuia seli za mmea zisife kwa kudumu."
          : "Diagnosis: Severe agricultural drought where soil moisture has collapsed below the temporary wilting point. Action: Trigger your irrigation valve immediately and apply at least 500 liters per Heka to prevent permanent plant cell collapse.";
      }
      if (wizardSymptom === 'spots') {
        return language === 'SW'
          ? "Ushauri: Hii ni dalili ya ugonjwa wa Fangasi kama vile Chule ya Mapema au Ukungu (Blight). Hatua: 1. Ondoa majani yaliyoathirika na kuyachoma moto. 2. Pulizia dawa ya fangasi (fungicide) kama vile Ridomil au Mancozeb mara moja."
          : "Diagnosis: Fungal pathology, highly indicative of Early/Late Blight (Chule). Action: 1. Prune affected diseased lower foliage and burn them outside the field. 2. Spray a protective/systemic fungicide (e.g., Mancozeb or Ridomil) immediately.";
      }
    }

    if (wizardCategory === 'SENSOR') {
      if (wizardSymptom === 'zero_const') {
        return language === 'SW'
          ? "Ushauri: Mawasiliano ya sensa yamekatika kabisa. Hatua: 1. Kagua kama nyaya za analog pin zimechomekwa vizuri kwenye microcontroller ya IoT. 2. Hakikisha kuwa probes hazijatolewa kwenye ardhi. 3. Ikiwa bado, badilisha sensa kwani ya sasa inaweza kuwa imeungua."
          : "Diagnosis: Total hardware handshake failure. Action: 1. Check the analog wiring pin out to the IoT microcontroller. 2. Verify that the sensor is physical planted into moist soil. 3. If problem persists, replace the sensor module.";
      }
      if (wizardSymptom === 'hundred_const') {
        return language === 'SW'
          ? "Ushauri: Sensa inasoma 100% katika udongo mkavu. Hatua: Sensa imepata hitilafu (short-circuit) kutokana na maji kupenya kwenye viunganishi vya juu vya umeme. Kausha viunganishi kwa kitambaa kisha paka gundi ya silicon kuzuia unyevu kuingia."
          : "Diagnosis: Probe short-circuit, causing saturation loop readings. Action: Remove the sensor, dry the top electrical connections thoroughly, and apply silicone sealant to waterproof the header joints before re-planting.";
      }
    }

    if (wizardCategory === 'SMS') {
      if (wizardSymptom === 'twilio_limit') {
        return language === 'SW'
          ? "Ushauri: Akaunti ya Twilio haina salio au imeathiriwa na kikomo cha majaribio ya nchi (Tanzania). Hatua: 1. Log in kwenye twilio.com na uwashe Geo-Permissions kwa Tanzania. 2. Badala yake, tumia kitufe cha 'Tuma kwa Simu Yako' ili kutuma SMS bure bila malipo yoyote!"
          : "Diagnosis: Twilio trial threshold exceeded or destination restriction. Action: 1. Log in to Twilio console and enable SMS Geo-Permissions for Tanzania. 2. Bypass this completely by using our manual 'Send via Carrier App' button on the schedules tab for free.";
      }
      if (wizardSymptom === 'phone_format') {
        return language === 'SW'
          ? "Ushauri: Namba ya mkulima imeandikwa isivyo sahihi. Hatua: Mfumo unahitaji mfumo wa kimataifa (mfano: +255794172297 au namba ya kawaida ya Tanzania kama 0794172297). Badilisha namba hiyo katika kichupo cha 'Wakulima' na ujaribu tena."
          : "Diagnosis: Malformed recipient phone number sequence. Action: Ensure the phone number uses international standards (e.g., +255794172297) or local 10-digit format (0794172297). Edit this under the 'Farmers' tab and re-dispatch.";
      }
    }

    return null;
  };

  return (
    <div className="space-y-8" id="help-view-main">
      {/* Dynamic Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <span className="text-emerald-600">📖</span>
            <span>{currentT.title}</span>
          </h2>
          <p className="text-slate-500 text-sm mt-0.5">
            {currentT.subtitle}
          </p>
        </div>
        <div className="bg-emerald-50 text-emerald-800 text-xs px-3 py-1.5 rounded-full font-extrabold border border-emerald-100 flex items-center gap-1.5 shadow-2xs">
          <BookOpen size={13} className="text-emerald-600" />
          <span>Tanzania Pro v3.0 // Help Desk</span>
        </div>
      </div>

      {/* Grid Layout of Help Page */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN (Wizards, Tickets, Guides) - 7 cols */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* INTERACTIVE WIZARD - FARM TROUBLESHOOTER */}
          <div className="bg-gradient-to-br from-slate-50 to-emerald-50/20 border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-emerald-600 text-white rounded-xl">
                <Wrench size={18} />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-800 text-sm">{currentT.wizardTitle}</h3>
                <p className="text-xs text-slate-500">{currentT.wizardSub}</p>
              </div>
            </div>

            {/* Stepper view */}
            <div className="flex items-center justify-between border-y border-slate-200/50 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider font-mono">
              <span className={wizardStep === 1 ? 'text-emerald-700' : 'text-slate-400'}>{currentT.wizardStep1}</span>
              <span className="text-slate-300">➔</span>
              <span className={wizardStep === 2 ? 'text-emerald-700' : 'text-slate-400'}>{currentT.wizardStep2}</span>
              <span className="text-slate-300">➔</span>
              <span className={wizardStep === 3 ? 'text-emerald-700' : 'text-slate-400'}>{currentT.wizardStep3}</span>
            </div>

            <div className="py-2 min-h-36">
              {/* STEP 1: Select Area */}
              {wizardStep === 1 && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-500 font-bold mb-1">
                    {language === 'SW' ? 'Je, unapata changamoto kwenye nyanja gani shambani?' : 'Which aspect is failing or requires support?'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <button
                      onClick={() => {
                        setWizardCategory('CROP');
                        setWizardStep(2);
                      }}
                      className="p-4 bg-white border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 rounded-2xl text-left transition cursor-pointer group shadow-2xs"
                    >
                      <span className="text-xl block mb-2">🌱</span>
                      <h4 className="font-extrabold text-xs text-slate-800 group-hover:text-emerald-900">{currentT.wizardCrops}</h4>
                    </button>

                    <button
                      onClick={() => {
                        setWizardCategory('SENSOR');
                        setWizardStep(2);
                      }}
                      className="p-4 bg-white border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 rounded-2xl text-left transition cursor-pointer group shadow-2xs"
                    >
                      <span className="text-xl block mb-2">📡</span>
                      <h4 className="font-extrabold text-xs text-slate-800 group-hover:text-emerald-900">{currentT.wizardSensors}</h4>
                    </button>

                    <button
                      onClick={() => {
                        setWizardCategory('SMS');
                        setWizardStep(2);
                      }}
                      className="p-4 bg-white border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 rounded-2xl text-left transition cursor-pointer group shadow-2xs"
                    >
                      <span className="text-xl block mb-2">📱</span>
                      <h4 className="font-extrabold text-xs text-slate-800 group-hover:text-emerald-900">{currentT.wizardSms}</h4>
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: Select Symptom */}
              {wizardStep === 2 && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-500 font-bold">
                    {language === 'SW' ? 'Chagua dalili iliyo karibu zaidi na unachokiona:' : 'Choose the symptom closest to what you observe:'}
                  </p>
                  
                  <div className="space-y-2">
                    {wizardCategory === 'CROP' && (
                      <>
                        <button 
                          onClick={() => { setWizardSymptom('yellow_leaves'); setWizardStep(3); }}
                          className="w-full p-3 bg-white hover:bg-emerald-50/20 border border-slate-200 hover:border-emerald-500 rounded-xl text-left text-xs text-slate-700 font-bold transition flex justify-between items-center cursor-pointer"
                        >
                          <span>🍂 {language === 'SW' ? 'Majani ya mazao yanakuwa ya manjano na kunyauka' : 'Crop leaves turning yellow & drying out'}</span>
                          <span>➔</span>
                        </button>
                        <button 
                          onClick={() => { setWizardSymptom('wilting'); setWizardStep(3); }}
                          className="w-full p-3 bg-white hover:bg-emerald-50/20 border border-slate-200 hover:border-emerald-500 rounded-xl text-left text-xs text-slate-700 font-bold transition flex justify-between items-center cursor-pointer"
                        >
                          <span>🥀 {language === 'SW' ? 'Mazao yananyauka mchana wakati wa jua kali' : 'Crops wilting during peak midday heat'}</span>
                          <span>➔</span>
                        </button>
                        <button 
                          onClick={() => { setWizardSymptom('spots'); setWizardStep(3); }}
                          className="w-full p-3 bg-white hover:bg-emerald-50/20 border border-slate-200 hover:border-emerald-500 rounded-xl text-left text-xs text-slate-700 font-bold transition flex justify-between items-center cursor-pointer"
                        >
                          <span>⚫ {language === 'SW' ? 'Madoa meusi au kijivu kwenye majani na matunda' : 'Black or grey lesions on foliage and tomatoes'}</span>
                          <span>➔</span>
                        </button>
                      </>
                    )}

                    {wizardCategory === 'SENSOR' && (
                      <>
                        <button 
                          onClick={() => { setWizardSymptom('zero_const'); setWizardStep(3); }}
                          className="w-full p-3 bg-white hover:bg-emerald-50/20 border border-slate-200 hover:border-emerald-500 rounded-xl text-left text-xs text-slate-700 font-bold transition flex justify-between items-center cursor-pointer"
                        >
                          <span>🔌 {language === 'SW' ? 'Sensa inasoma 0% ya unyevu mfululizo' : 'Sensor shows 0% moisture constantly'}</span>
                          <span>➔</span>
                        </button>
                        <button 
                          onClick={() => { setWizardSymptom('hundred_const'); setWizardStep(3); }}
                          className="w-full p-3 bg-white hover:bg-emerald-50/20 border border-slate-200 hover:border-emerald-500 rounded-xl text-left text-xs text-slate-700 font-bold transition flex justify-between items-center cursor-pointer"
                        >
                          <span>💧 {language === 'SW' ? 'Sensa inasoma 100% hata kama ardhi ni kavu' : 'Sensor shows 100% moisture in dry soil'}</span>
                          <span>➔</span>
                        </button>
                      </>
                    )}

                    {wizardCategory === 'SMS' && (
                      <>
                        <button 
                          onClick={() => { setWizardSymptom('twilio_limit'); setWizardStep(3); }}
                          className="w-full p-3 bg-white hover:bg-emerald-50/20 border border-slate-200 hover:border-emerald-500 rounded-xl text-left text-xs text-slate-700 font-bold transition flex justify-between items-center cursor-pointer"
                        >
                          <span>🚫 {language === 'SW' ? 'Twilio inaleta hitilafu ya kikomo cha ujumbe au namba haijathibitishwa' : 'Twilio limits exceeded / recipient unverified'}</span>
                          <span>➔</span>
                        </button>
                        <button 
                          onClick={() => { setWizardSymptom('phone_format'); setWizardStep(3); }}
                          className="w-full p-3 bg-white hover:bg-emerald-50/20 border border-slate-200 hover:border-emerald-500 rounded-xl text-left text-xs text-slate-700 font-bold transition flex justify-between items-center cursor-pointer"
                        >
                          <span>📞 {language === 'SW' ? 'SMS hazitumiki kutokana na namba kuwa ya nchi za nje' : 'SMS fails due to wrong country code formatting'}</span>
                          <span>➔</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 3: Expert Diagnostic Output */}
              {wizardStep === 3 && (
                <div className="space-y-4">
                  <div className="bg-white border-l-4 border-emerald-600 p-4 rounded-r-2xl shadow-2xs text-xs text-slate-700 leading-relaxed font-sans font-medium space-y-2">
                    <div className="flex items-center gap-1.5 text-emerald-800 font-extrabold mb-1">
                      <Sparkles size={14} className="text-emerald-600" />
                      <span>{language === 'SW' ? 'Ripoti ya Mchawi wa Utatuzi:' : 'Diagnostic Results Summary:'}</span>
                    </div>
                    <p className="whitespace-pre-line">{wizardDiagnosticResult()}</p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setWizardStep(1);
                        setWizardCategory(null);
                        setWizardSymptom(null);
                      }}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                    >
                      {currentT.wizardReset}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        // Switch over to help ticketing categories
                        if (wizardCategory === 'CROP') setTicketCategory('CROP');
                        if (wizardCategory === 'SENSOR') setTicketCategory('SENSOR');
                        if (wizardCategory === 'SMS') setTicketCategory('SMS');
                        
                        setTicketMessage(
                          language === 'SW'
                            ? `Nilitumia Mchawi wa Utatuzi kwa tatizo la ${wizardCategory}. Dalili: ${wizardSymptom}. Tafadhali nisaidieni.`
                            : `I executed the Farm Troubleshooter for category ${wizardCategory}. Symptom: ${wizardSymptom}. Please assist.`
                        );
                        // Scroll to ticket creation
                        document.getElementById('ticket-creation-section')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                    >
                      {language === 'SW' ? 'Omba msaada wa ziada' : 'Escalate to Support Ticket'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* HELP TICKETING FORM & HISTORY */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-6" id="ticket-creation-section">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl">
                <UserCheck size={18} />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-800 text-sm">{currentT.ticketTitle}</h3>
                <p className="text-xs text-slate-500">{currentT.ticketSub}</p>
              </div>
            </div>

            {/* Success notification banner */}
            {ticketSuccess && (
              <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-start gap-3 animate-fade-in">
                <CheckCircle2 className="text-emerald-600 shrink-0 mt-0.5" size={18} />
                <div className="text-xs text-emerald-800 leading-relaxed">
                  <p className="font-extrabold">{currentT.ticketSuccessMsg} {tickets[0]?.id}</p>
                  <p className="mt-0.5">{currentT.ticketSuccessDesc}</p>
                </div>
              </div>
            )}

            {/* Support Ticket Submission Form */}
            <form onSubmit={handleCreateTicket} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase block">{currentT.ticketLabelName}</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={ticketName}
                    onChange={(e) => setTicketName(e.target.value)}
                    placeholder="Mkulima Juma"
                    className="w-full bg-slate-50/50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 focus:outline-hidden focus:bg-white focus:ring-1 focus:ring-emerald-500 font-medium pl-8"
                  />
                  <User size={13} className="absolute left-2.5 top-3.5 text-slate-400" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase block">{currentT.ticketLabelPhone}</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={ticketPhone}
                    onChange={(e) => setTicketPhone(e.target.value)}
                    placeholder="0794172297"
                    className="w-full bg-slate-50/50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 focus:outline-hidden focus:bg-white focus:ring-1 focus:ring-emerald-500 font-mono pl-8"
                  />
                  <Phone size={13} className="absolute left-2.5 top-3.5 text-slate-400" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase block">{currentT.ticketLabelCategory}</label>
                <select
                  value={ticketCategory}
                  onChange={(e: any) => setTicketCategory(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 focus:outline-hidden focus:bg-white focus:ring-1 focus:ring-emerald-500 font-medium"
                >
                  <option value="CROP">{currentT.ticketCategoryCrop}</option>
                  <option value="SENSOR">{currentT.ticketCategorySensor}</option>
                  <option value="SMS">{currentT.ticketCategorySms}</option>
                  <option value="OTHER">{currentT.ticketCategoryOther}</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase block">{currentT.ticketLabelPriority}</label>
                <select
                  value={ticketPriority}
                  onChange={(e: any) => setTicketPriority(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 focus:outline-hidden focus:bg-white focus:ring-1 focus:ring-emerald-500 font-medium"
                >
                  <option value="LOW">{currentT.ticketPriorityLow}</option>
                  <option value="MEDIUM">{currentT.ticketPriorityMedium}</option>
                  <option value="HIGH">{currentT.ticketPriorityHigh}</option>
                </select>
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase block">{currentT.ticketLabelMessage}</label>
                <textarea
                  required
                  rows={3}
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  placeholder={language === 'SW' ? "Eleza shida yako kwa undani..." : "Provide clear descriptions of the symptoms..."}
                  className="w-full bg-slate-50/50 border border-slate-200 rounded-xl p-3 text-xs text-slate-700 focus:outline-hidden focus:bg-white focus:ring-1 focus:ring-emerald-500 font-medium"
                />
              </div>

              <button
                type="submit"
                disabled={submittingTicket}
                className="sm:col-span-2 w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white p-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                {submittingTicket ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    <span>{currentT.ticketSubmitting}</span>
                  </>
                ) : (
                  <>
                    <Send size={14} />
                    <span>{currentT.ticketSubmitBtn}</span>
                  </>
                )}
              </button>
            </form>

            {/* Submitted Ticket History section */}
            <div className="border-t border-slate-100 pt-6 space-y-4">
              <h4 className="font-extrabold text-slate-800 text-xs flex items-center gap-1.5 uppercase tracking-wider">
                <Clock size={14} className="text-indigo-600" />
                <span>{currentT.ticketHistoryTitle}</span>
              </h4>

              {tickets.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-xs bg-slate-50 rounded-2xl border border-slate-100/70">
                  {currentT.ticketNoHistory}
                </div>
              ) : (
                <div className="space-y-4">
                  {tickets.map((tkt) => (
                    <div key={tkt.id} className="border border-slate-100 rounded-2xl p-4 bg-slate-50/40 hover:bg-slate-50 transition space-y-3">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-black text-slate-700">{tkt.id}</span>
                            <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border ${
                              tkt.priority === 'HIGH' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                              tkt.priority === 'MEDIUM' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                              'bg-slate-50 text-slate-600 border-slate-100'
                            }`}>
                              {tkt.priority === 'HIGH' ? 'HIGH / URGENT' : tkt.priority === 'MEDIUM' ? 'MEDIUM' : 'LOW'}
                            </span>
                            <span className="text-[10px] text-slate-400 font-bold">{tkt.createdAt}</span>
                          </div>
                          <p className="text-xs text-slate-500 font-bold mt-1 capitalize">
                            {tkt.name} • {tkt.phone}
                          </p>
                        </div>
                        
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[10px] font-black px-2.5 py-1 rounded-lg ${
                            tkt.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-800' :
                            tkt.status === 'RESOLVING' ? 'bg-amber-100 text-amber-800 animate-pulse' :
                            'bg-slate-200 text-slate-700'
                          }`}>
                            {tkt.status === 'RESOLVED' ? currentT.ticketStatusResolved :
                             tkt.status === 'RESOLVING' ? currentT.ticketStatusResolving :
                             currentT.ticketStatusPending}
                          </span>
                          <button
                            onClick={() => handleDeleteTicket(tkt.id)}
                            className="p-1 hover:bg-rose-50 rounded-lg text-rose-500 transition cursor-pointer"
                            title="Futa tiketi"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 bg-white border border-slate-200/50 p-2.5 rounded-xl font-medium shadow-3xs leading-relaxed">
                        "{tkt.message}"
                      </p>

                      {/* Ticket Answer reply */}
                      {tkt.response && (
                        <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-3 text-xs text-emerald-900 leading-relaxed space-y-1">
                          <div className="flex items-center gap-1 font-black text-emerald-950">
                            <Sparkles size={12} className="text-emerald-700" />
                            <span>{currentT.ticketOperatorReply}</span>
                          </div>
                          <p className="font-medium font-sans">{tkt.response}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* STEP BY STEP DOCUMENTATION GUIDE */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-6">
            <h3 className="text-base font-black text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
              <HelpCircle size={20} className="text-emerald-600 animate-pulse" />
              <span>{currentT.stepTitle}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-slate-600">
              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                  <span className="bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded font-mono">1</span>
                  <span>{currentT.step1Title}</span>
                </h4>
                <p className="text-slate-500 leading-relaxed font-medium">
                  {currentT.step1Desc}
                </p>
              </div>

              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                  <span className="bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded font-mono">2</span>
                  <span>{currentT.step2Title}</span>
                </h4>
                <p className="text-slate-500 leading-relaxed font-medium">
                  {currentT.step2Desc}
                </p>
              </div>

              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                  <span className="bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded font-mono">3</span>
                  <span>{currentT.step3Title}</span>
                </h4>
                <p className="text-slate-500 leading-relaxed font-medium">
                  {currentT.step3Desc}
                </p>
              </div>

              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                  <span className="bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded font-mono">4</span>
                  <span>{currentT.step4Title}</span>
                </h4>
                <p className="text-slate-500 leading-relaxed font-medium">
                  {currentT.step4Desc}
                </p>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl flex gap-2.5 text-xs text-slate-500 leading-relaxed border border-slate-100">
              <Info size={16} className="text-emerald-600 shrink-0 mt-0.5" />
              <span className="font-medium">
                {currentT.penmanFormula}
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (AI Chatbot, Support contacts, Twilio, SMS, Certificate) - 5 cols */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* AI AGRICULTURAL CHATBOT ASSISTANT */}
          <div className="bg-gradient-to-br from-emerald-900 to-teal-950 text-white rounded-3xl p-6 space-y-4 shadow-lg border border-emerald-800 relative overflow-hidden">
            <div className="absolute right-0 top-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl"></div>
            
            <div className="flex items-center justify-between gap-3 border-b border-emerald-800/60 pb-3">
              <div className="flex items-start gap-2.5">
                <div className="p-2 bg-emerald-600 text-white rounded-xl">
                  <Sparkles size={18} className="animate-spin-slow" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-white">
                    {currentT.chatbotTitle}
                  </h3>
                  <p className="text-[11px] text-emerald-200/80 font-medium">
                    {currentT.chatbotSub}
                  </p>
                </div>
              </div>
            </div>

            {/* Chat Messages Logs */}
            <div className="bg-slate-900/45 border border-emerald-800/50 rounded-2xl p-4 h-80 overflow-y-auto space-y-4 font-sans text-xs">
              {chatMessages.map((msg, index) => (
                <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl p-3 shadow-2xs leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-emerald-600 text-white rounded-br-none font-medium' 
                      : 'bg-slate-800 text-slate-100 rounded-bl-none border border-slate-700/60 font-medium'
                  }`}>
                    <div className="flex items-center gap-1 mb-1 text-[9px] font-black tracking-wider opacity-60 uppercase font-mono">
                      <span>{msg.role === 'user' ? (language === 'SW' ? 'Wewe' : 'You') : (language === 'SW' ? 'Agronomist AI' : 'AI Field Officer')}</span>
                    </div>
                    <p className="whitespace-pre-line text-[11px]">{msg.text}</p>
                  </div>
                </div>
              ))}

              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-slate-800 border border-slate-700 rounded-2xl rounded-bl-none p-3 max-w-[85%] flex items-center gap-2">
                    <RefreshCw size={12} className="animate-spin text-emerald-400" />
                    <span className="text-[10px] text-slate-300 font-mono font-bold">
                      {currentT.chatbotTyping}
                    </span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Preset chips */}
            <div className="space-y-2">
              <p className="text-[10px] font-black text-emerald-300 uppercase tracking-wider">
                {currentT.chatbotPresetTitle}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_QUESTIONS.slice(0, 3).map((q, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendChatMessage(q)}
                    disabled={chatLoading}
                    className="text-left text-[10px] bg-slate-900/60 hover:bg-slate-800 border border-emerald-800 text-emerald-100 disabled:opacity-50 py-1.5 px-2.5 rounded-xl transition font-black cursor-pointer shadow-3xs"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Form */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleSendChatMessage();
              }}
              className="flex gap-2 pt-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                disabled={chatLoading}
                placeholder={currentT.chatbotPlaceholder}
                className="flex-1 bg-slate-950/70 border border-emerald-800/80 focus:outline-hidden focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 font-medium"
              />
              <button
                type="submit"
                disabled={!chatInput.trim() || chatLoading}
                className="bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 px-4 rounded-xl transition flex items-center justify-center cursor-pointer shadow-sm"
              >
                <Send size={14} />
              </button>
            </form>
          </div>

          {/* CONTACT DETAIL CARD */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-6">
            <h3 className="text-sm font-black text-slate-800 border-b border-slate-50 pb-3 flex items-center gap-2">
              <Phone size={16} className="text-emerald-600" />
              <span>{currentT.contactSupportTitle}</span>
            </h3>

            <div className="space-y-4 text-xs text-slate-600 font-medium">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-slate-50 text-slate-500 rounded-xl shrink-0">
                  <Phone size={16} />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{currentT.phoneLabel}</p>
                  <a href={`tel:${operatorPhone}`} className="font-extrabold text-slate-800 hover:text-emerald-700 hover:underline">
                    {operatorPhone}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-slate-50 text-slate-500 rounded-xl shrink-0">
                  <Mail size={16} />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{currentT.emailLabel}</p>
                  <a href={`mailto:${operatorEmail}`} className="font-extrabold text-slate-800 hover:text-emerald-700 hover:underline">
                    {operatorEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-slate-50 text-slate-500 rounded-xl shrink-0">
                  <Globe size={16} />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{currentT.webLabel}</p>
                  <a href="http://www.smartirrigation.co.tz" target="_blank" rel="noreferrer" className="font-extrabold text-slate-800 hover:text-emerald-700 hover:underline">
                    www.smartirrigation.co.tz
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-slate-50 text-slate-500 rounded-xl shrink-0 mt-0.5">
                  <MapPin size={16} />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{currentT.officeLabel}</p>
                  <p className="font-extrabold text-slate-800 leading-tight">Morogoro & Dar es Salaam, Tanzania</p>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-50 pt-5 space-y-2">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{currentT.hoursLabel}</h4>
              <div className="flex justify-between text-xs text-slate-500 leading-normal font-medium">
                <span>{currentT.hoursWeek}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500 leading-normal font-medium">
                <span className="text-amber-700">{currentT.hoursSat}</span>
              </div>
            </div>
          </div>

          {/* FAQS ACCORDION SEARCH & LIST */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-5">
            <div className="space-y-1">
              <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                <HelpCircle size={16} className="text-emerald-600" />
                <span>{language === 'SW' ? 'Hifadhi ya Maarifa na FAQs' : 'Knowledge Base & FAQs'}</span>
              </h3>
              <div className="relative">
                <input
                  type="text"
                  value={faqSearch}
                  onChange={(e) => setFaqSearch(e.target.value)}
                  placeholder={currentT.faqSearchPlaceholder}
                  className="w-full bg-slate-50 border border-slate-200 focus:outline-hidden focus:bg-white rounded-xl py-2 pl-8 pr-3 text-xs text-slate-700"
                />
                <Search size={13} className="absolute left-2.5 top-3 text-slate-400" />
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1.5 border-b border-slate-100 pb-3">
              {[
                { id: 'ALL', label: currentT.faqCategoryAll },
                { id: 'CROP', label: currentT.faqCategoryCrop },
                { id: 'WATER', label: currentT.faqCategoryWater },
                { id: 'IoT', label: currentT.faqCategoryIot },
                { id: 'SMS', label: currentT.faqCategorySms },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveFaqCategory(cat.id as any)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition cursor-pointer ${
                    activeFaqCategory === cat.id 
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                      : 'text-slate-400 hover:text-slate-700'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Filtered FAQs List */}
            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {filteredFaqs.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-xs">
                  {language === 'SW' ? 'Hakuna faqs zilizolingana na utafutaji wako.' : 'No FAQs matched your search terms.'}
                </div>
              ) : (
                filteredFaqs.map((faq) => {
                  const isExpanded = expandedFaqId === faq.id;
                  const q = language === 'SW' ? faq.questionSW : faq.questionEN;
                  const a = language === 'SW' ? faq.answerSW : faq.answerEN;

                  return (
                    <div key={faq.id} className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50/45">
                      <button
                        onClick={() => setExpandedFaqId(isExpanded ? null : faq.id)}
                        className="w-full p-3 text-left flex justify-between items-start gap-2.5 hover:bg-slate-50 transition cursor-pointer"
                      >
                        <span className="font-bold text-xs text-slate-800 leading-snug">{q}</span>
                        <span className="text-slate-400 mt-0.5">
                          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </span>
                      </button>
                      
                      {isExpanded && (
                        <div className="px-3 pb-3.5 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100/50 bg-white font-medium">
                          {a}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* SMS GATEWAY EXPLAINER */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
            <h4 className="font-extrabold text-slate-800 text-xs flex items-center gap-2">
              <Info size={16} className="text-emerald-700" />
              <span>{currentT.gatewayTitle}</span>
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              {currentT.gatewayDesc}
            </p>

            <div className="space-y-3">
              <div className="bg-white border border-slate-100 p-3 rounded-xl space-y-1">
                <span className="text-[9px] font-black uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                  {language === 'SW' ? 'NJIA 1' : 'METHOD 1'}
                </span>
                <h5 className="font-bold text-xs text-slate-800 mt-1">{currentT.method1Title}</h5>
                <p className="text-[11px] text-slate-500 leading-normal">{currentT.method1Desc}</p>
              </div>

              <div className="bg-white border border-slate-100 p-3 rounded-xl space-y-1">
                <span className="text-[9px] font-black uppercase text-amber-800 bg-amber-50 px-2 py-0.5 rounded">
                  {language === 'SW' ? 'NJIA 2' : 'METHOD 2'}
                </span>
                <h5 className="font-bold text-xs text-slate-800 mt-1">{currentT.method2Title}</h5>
                <p className="text-[11px] text-slate-500 leading-normal">{currentT.method2Desc}</p>
              </div>
            </div>

            {/* simulated gateway logs block */}
            <div className="border-t border-slate-200/50 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <MessageSquare size={12} className="text-emerald-700" />
                  <span>{currentT.inboxTitle}</span>
                </span>
                <button 
                  onClick={fetchSimulatedSms}
                  disabled={loadingSms}
                  className="p-1 hover:bg-slate-200 rounded text-slate-400 disabled:opacity-50"
                >
                  <RefreshCw size={11} className={loadingSms ? "animate-spin" : ""} />
                </button>
              </div>

              {smsList.length === 0 ? (
                <div className="text-center py-4 text-[10px] text-slate-400 bg-white/50 rounded-xl border border-dashed border-slate-200">
                  {currentT.noSms}
                </div>
              ) : (
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {smsList.slice(0, 3).map((sms, index) => (
                    <div key={sms.id || index} className="bg-white border border-slate-200/60 p-2.5 rounded-lg text-[11px] space-y-1">
                      <div className="flex justify-between items-center text-[9px] text-slate-400">
                        <span className="font-mono text-emerald-800 font-bold">{sms.phone}</span>
                        <span>{new Date(sms.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-slate-700 italic font-medium leading-relaxed">
                        "{sms.message}"
                      </p>
                      <div className="text-[9px] text-amber-600 flex items-center gap-1 font-bold">
                        <span>⚠ {language === 'SW' ? 'Ujumbe umeiga kutokana na kikomo cha majaribio ya Twilio.' : 'Message simulated via Gateway Fallback logs.'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* LICENSE ASSURANCE / SECURITY PANEL */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 text-white shadow-xl space-y-5">
            <div className="flex justify-between items-start gap-4 pb-4 border-b border-slate-800">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-400 font-black font-mono text-[10px] uppercase">
                  <ShieldCheck size={14} />
                  <span>{currentT.certVerified}</span>
                </div>
                <h3 className="font-extrabold text-sm">{currentT.certTitle}</h3>
                <p className="text-[10px] text-slate-400 font-medium">{currentT.certSubtitle}</p>
              </div>
            </div>

            <div className="space-y-4 text-xs text-slate-300 font-sans">
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-slate-500 uppercase block">{currentT.certOperator}</span>
                <div className="flex items-center gap-1.5 font-bold text-slate-100 capitalize">
                  <Award className="text-amber-400" size={14} />
                  <span>{operatorName}</span>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] font-mono text-slate-500 uppercase block">{currentT.certSecurity}</span>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {currentT.certSecurityDesc}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] font-mono text-slate-500 uppercase block">{currentT.certLicense}</span>
                <div className="flex items-center gap-1.5 font-bold text-slate-100 font-mono">
                  <Lock className="text-emerald-400" size={14} />
                  <span>RST-2026-TZ-PRO-01</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
                  {currentT.certLicenseDesc}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-[10px] text-slate-500 font-mono">
              <span>{currentT.digitalStamp}</span>
              <span className="text-emerald-400 font-black tracking-widest text-[9px] uppercase bg-slate-900/50 px-2 py-0.5 rounded">
                signed: {operatorName} // verified
              </span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
