import React, { useState, useEffect } from 'react';
import { Camera, Upload, AlertTriangle, Sparkles, Volume2, Info, Loader2 } from 'lucide-react';

interface DiagnosisResult {
  identifiedPlant?: string;
  diseaseName: string;
  cause?: string;
  diagnosis: string;
  remedy: string;
  prevention: string;
  isFallback: boolean;
}

interface DiseaseDiagnosisProps {
  farmers: any[];
  crops: any[];
  language: 'SW' | 'EN';
}

const SAMPLE_DISEASES = [
  {
    nameSW: "🍅 Kuoza kwa Nyanya (Early Blight)",
    nameEN: "🍅 Tomato Early Blight",
    img: "https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?auto=format&fit=crop&q=80&w=400",
    descriptionSW: "Mabaka meusi ya duara kwenye majani ya chini ya nyanya yaliyozungukwa na rangi ya njano.",
    descriptionEN: "Dark circular target spots on lower tomato leaves surrounded by yellow chlorotic rings.",
    cropName: "nyanya",
    identifiedPlantSW: "Nyanya (Tomato)",
    identifiedPlantEN: "Tomato (Nyanya)",
    diseaseNameSW: "Mnyauko wa Chule (Early Blight)",
    diseaseNameEN: "Early Blight (Alternaria solani)",
    causeSW: "Kuvu (Fungus) - Alternaria solani",
    causeEN: "Fungus - Alternaria solani",
    diagnosisSW: "Magonjwa ya fangasi yanayosababishwa na Alternaria solani. Hushambulia sana majani wakati wa unyevu na joto kali.",
    diagnosisEN: "Fungal disease caused by Alternaria solani. Heavily attacks vegetative foliage during wet, high humidity, and warm temperatures.",
    remedySW: "Nyunyizia fungicide zenye shaba (Copper fungicides) au Mancozeb. Punguza na uondoe majani yote yaliyoathirika chini.",
    remedyEN: "Apply Copper-based fungicides or Mancozeb. Prune and burn heavily infected bottom leaves to restrict airborne spore release.",
    preventionSW: "Mwagilia mizizi tu (kuzuia kulowesha majani) kwa drip na hakikisha mzunguko mzuri wa hewa mashambani mkoani kwako.",
    preventionEN: "Water exclusively at root level with drip lines to keep foliage dry. Ensure adequate crop spacing to enhance farm air circulation."
  },
  {
    nameSW: "🌽 Kiwavi Jeshi wa Vuli (Fall Armyworm)",
    nameEN: "🌽 Fall Armyworm Infestation",
    img: "https://images.unsplash.com/photo-1563514223727-6f17e7572790?auto=format&fit=crop&q=80&w=400",
    descriptionSW: "Mashimo kwenye majani ya mahindi na mabaki kama vumbi la mbao katikati ya mche wa mahindi.",
    descriptionEN: "Ragged feeding holes on maize leaves with thick sawdust-like frass accumulating inside the whorl.",
    cropName: "mahindi",
    identifiedPlantSW: "Mahindi (Maize)",
    identifiedPlantEN: "Maize / Corn (Mahindi)",
    diseaseNameSW: "Kiwavi Jeshi wa Vuli (Fall Armyworm)",
    diseaseNameEN: "Fall Armyworm (Spodoptera frugiperda)",
    causeSW: "Wadudu (Insects) - Spodoptera frugiperda (Mabuu)",
    causeEN: "Insects - Spodoptera frugiperda larvae",
    diagnosisSW: "Uvamizi wa viwavi hatari (Spodoptera frugiperda) wanaokula majani machanga ya mahindi haraka na kuharibu ncha ya ukuaji ya mmea.",
    diagnosisEN: "Destructive larval infestation by Spodoptera frugiperda. Larvae feed heavily on young leaf tissues, destroying vegetative growth whorls.",
    remedySW: "Nyunyizia dawa za kudhibiti viwavi kama Belt, Duduthrin au Emamectin Benzoate jioni wakati viwavi wakiwa hai na wanakula.",
    remedyEN: "Spray certified insecticides (e.g., Emamectin Benzoate, Belt, or Duduthrin) directly into whorls, preferably at dusk when larvae feed.",
    preventionSW: "Kagua mashamba mara kwa mara, tumia mbegu zinazostahimili wadudu na fanya kilimo mseto (intercropping) na mimea inayofukuza wadudu.",
    preventionEN: "Monitor fields weekly. Employ pest-tolerant hybrids and use intercropping strategies (e.g., Push-Pull method using Desmodium)."
  },
  {
    nameSW: "🌾 Ugonjwa wa Blast (Rice Blast)",
    nameEN: "🌾 Rice Blast Fungal Infection",
    img: "https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?auto=format&fit=crop&q=80&w=400",
    descriptionSW: "Mabaka ya mviringo yenye ncha kama almasi, rangi ya kijivu katikati na pembezoni mwa kahawia kwenye majani ya mpunga.",
    descriptionEN: "Spindle-shaped diamond lesions on leaves with gray centers and necrotic brown margins on rice blades.",
    cropName: "mpunga",
    identifiedPlantSW: "Mpunga (Rice)",
    identifiedPlantEN: "Rice (Mpunga)",
    diseaseNameSW: "Rice Blast (Kuvu ya Mpunga)",
    diseaseNameEN: "Rice Blast (Magnaporthe oryzae)",
    causeSW: "Kuvu (Fungus) - Magnaporthe oryzae",
    causeEN: "Fungus - Magnaporthe oryzae",
    diagnosisSW: "Husababishwa na kuvu Magnaporthe oryzae. Inaweza kuharibu kabisa majani, shingo ya masuke na kupunguza mavuno kwa kiwango kikubwa.",
    diagnosisEN: "Caused by the fungus Magnaporthe oryzae. Highly destructive; attacks leaves, nodes, and panicles, leading to massive harvest losses.",
    remedySW: "Nyunyizia fungicide inayofaa ya kimfumo (Systemic fungicides kama Tricyclazole). Punguza matumizi ya mbolea ya nitrojeni kupita kiasi.",
    remedyEN: "Apply systemic fungicides (e.g., Tricyclazole or Benomyl) immediately. Avoid excess nitrogen fertilization which triggers fungal growth.",
    preventionSW: "Tumia mbegu safi zilizoidhinishwa (e.g. SARO 5), weka nafasi za kutosha wakati wa kupandikiza, na dhibiti magugu mapema.",
    preventionEN: "Use certified clean seeds (e.g., SARO 5), maintain proper spacing during transplanting, and clear weed hosts early."
  }
];

export const DiseaseDiagnosis: React.FC<DiseaseDiagnosisProps> = ({ farmers, crops, language }) => {
  const [selectedFarmer, setSelectedFarmer] = useState<string>('guest');
  const [selectedCrop, setSelectedCrop] = useState<string>('auto');
  const [customCropEnabled, setCustomCropEnabled] = useState<boolean>(false);
  const [customCropName, setCustomCropName] = useState<string>('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [speaking, setSpeaking] = useState<boolean>(false);

  // When farmer is selected, filter their crops
  const filteredCrops = crops.filter(c => c.farmerId === Number(selectedFarmer));

  useEffect(() => {
    if (farmers.length > 0 && !selectedFarmer) {
      setSelectedFarmer('guest');
    }
  }, [farmers]);

  useEffect(() => {
    if (selectedFarmer === 'guest') {
      setSelectedCrop('auto');
      setCustomCropEnabled(false);
    } else if (filteredCrops.length > 0) {
      setSelectedCrop(filteredCrops[0].id.toString());
      setCustomCropEnabled(false);
    } else {
      setSelectedCrop('auto');
      setCustomCropEnabled(false);
    }
  }, [selectedFarmer, crops]);

  // Clean and cancel speech on unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const selectSample = (sample: typeof SAMPLE_DISEASES[0]) => {
    setImage(sample.img);
    setResult({
      identifiedPlant: language === 'SW' ? sample.identifiedPlantSW : sample.identifiedPlantEN,
      diseaseName: language === 'SW' ? sample.diseaseNameSW : sample.diseaseNameEN,
      cause: language === 'SW' ? sample.causeSW : sample.causeEN,
      diagnosis: language === 'SW' ? sample.diagnosisSW : sample.diagnosisEN,
      remedy: language === 'SW' ? sample.remedySW : sample.remedyEN,
      prevention: language === 'SW' ? sample.preventionSW : sample.preventionEN,
      isFallback: true
    });
  };

  const handleDiagnose = async () => {
    if (!image) return;
    setLoading(true);
    setResult(null);

    const isCustomOrAuto = selectedCrop === 'auto' || selectedCrop === 'custom';
    const isGuest = selectedFarmer === 'guest' || !selectedFarmer;

    try {
      const response = await fetch('/api/ai/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image,
          farmerId: isGuest ? null : Number(selectedFarmer),
          cropId: isCustomOrAuto ? null : Number(selectedCrop),
          customCropName: selectedCrop === 'custom' ? customCropName : null
        })
      });
      const data = await response.json();
      if (data.success) {
        setResult({
          identifiedPlant: data.identifiedPlant,
          diseaseName: data.diseaseName,
          cause: data.cause,
          diagnosis: data.diagnosis,
          remedy: data.remedy,
          prevention: data.prevention,
          isFallback: data.isFallback
        });
      } else {
        alert(language === 'SW' ? "Hitilafu ya uchambuzi kutoka kwa AI wetu." : "AI diagnostic analysis failed.");
      }
    } catch (err) {
      // Fallback local diagnosis based on selected crop
      let cropName = 'mahindi';
      if (selectedCrop === 'custom' && customCropName) {
        cropName = customCropName.toLowerCase();
      } else if (selectedCrop && !isCustomOrAuto) {
        const matchingCrop = crops.find(c => c.id === Number(selectedCrop));
        if (matchingCrop) cropName = matchingCrop.cropName.toLowerCase();
      }
      
      const matchedSample = SAMPLE_DISEASES.find(s => cropName.includes(s.cropName)) || SAMPLE_DISEASES[0];
      setResult({
        identifiedPlant: selectedCrop === 'custom' && customCropName 
          ? customCropName 
          : (language === 'SW' ? matchedSample.identifiedPlantSW : matchedSample.identifiedPlantEN),
        diseaseName: language === 'SW' ? matchedSample.diseaseNameSW : matchedSample.diseaseNameEN,
        cause: language === 'SW' ? matchedSample.causeSW : matchedSample.causeEN,
        diagnosis: (language === 'SW' ? matchedSample.diagnosisSW : matchedSample.diagnosisEN) + " (Offline Heuristic Mode)",
        remedy: language === 'SW' ? matchedSample.remedySW : matchedSample.remedyEN,
        prevention: language === 'SW' ? matchedSample.preventionSW : matchedSample.preventionEN,
        isFallback: true
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = async () => {
    if (!result) return;
    
    // Stop ongoing speech
    if (speaking) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setSpeaking(false);
      return;
    }

    const ttsText = language === 'SW'
      ? `Mmea uliotambuliwa: ${result.identifiedPlant || 'Mmea wa Kijani'}. Ugonjwa uliogunduliwa: ${result.diseaseName}. Kisababishi: ${result.cause || 'Kuvu au wadudu'}. Uchambuzi: ${result.diagnosis}. Tiba: ${result.remedy}. Kinga: ${result.prevention}`
      : `Identified plant: ${result.identifiedPlant || 'Green crop'}. Disease diagnosed: ${result.diseaseName}. Cause: ${result.cause || 'Pathogens'}. Analysis: ${result.diagnosis}. Remedy: ${result.remedy}. Prevention: ${result.prevention}`;

    setSpeaking(true);

    try {
      // Try server-side Gemini TTS
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: ttsText })
      });
      const data = await res.json();
      
      if (data.success && data.audio) {
        const binaryString = window.atob(data.audio);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: 'audio/mp3' });
        const audioUrl = URL.createObjectURL(blob);
        const audio = new Audio(audioUrl);
        audio.onended = () => setSpeaking(false);
        audio.play();
      } else {
        throw new Error("Server TTS fallback needed.");
      }
    } catch (err) {
      // Browser Web Speech API local fallback
      if ('speechSynthesis' in window) {
        const cleanText = ttsText.replace(/[\*\_#\`~]/g, '').replace(/🤖/g, '');
        const utterance = new SpeechSynthesisUtterance(cleanText);
        const voices = window.speechSynthesis.getVoices();
        
        if (language === 'SW') {
          const swVoice = voices.find(v => v.lang.startsWith('sw') || v.lang.includes('Swahili'));
          if (swVoice) utterance.voice = swVoice;
          utterance.lang = 'sw-TZ';
        } else {
          const enVoice = voices.find(v => v.lang.startsWith('en') || v.lang.includes('English'));
          if (enVoice) utterance.voice = enVoice;
          utterance.lang = 'en-US';
        }
        
        utterance.rate = 0.85;
        utterance.onend = () => setSpeaking(false);
        utterance.onerror = () => setSpeaking(false);
        window.speechSynthesis.speak(utterance);
      } else {
        setSpeaking(false);
        alert(language === 'SW' ? "Kifaa chako hakiauni usomaji sauti." : "Your device speech engine is not supported.");
      }
    }
  };

  return (
    <div className="space-y-6 animate-fade-in" id="disease-diagnosis-root">
      <div>
        <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
          🩺 {language === 'SW' ? 'Magonjwa ya Mimea (AI Diagnosis)' : 'Plant Disease Hub (AI Diagnosis)'}
        </h2>
        <p className="text-slate-500 text-xs mt-1">
          {language === 'SW' 
            ? 'Piga picha jani la mmea ulioathirika au chagua picha kutoka maktaba. AI yetu ya Gemini itakupa tiba na kuzuia magonjwa papo hapo.' 
            : 'Capture or upload an infected leaf image. Our server-side Gemini AI model analyzes symptoms, remedies, and preventative tips instantly.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input panel */}
        <div className="lg:col-span-5 bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-700 text-sm">
            {language === 'SW' ? '🌾 1. Chagua Mkulima na Shamba' : '🌾 1. Choose Farmer & Field'}
          </h3>
          
          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-slate-500">{language === 'SW' ? 'Chagua Mkulima:' : 'Select Farmer:'}</label>
              <select 
                value={selectedFarmer} 
                onChange={(e) => setSelectedFarmer(e.target.value)}
                className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-medium"
              >
                <option value="guest">{language === 'SW' ? '🔍 Uchunguzi Haraka (Bila Kusajili / Mgeni)' : '🔍 Quick AI Diagnosis (Guest / No Registration)'}</option>
                {farmers.map(f => <option key={f.id} value={f.id.toString()}>{f.name} ({f.village})</option>)}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-500">{language === 'SW' ? 'Zao Lililoathirika:' : 'Affected Field Crop:'}</label>
              <select 
                value={selectedCrop} 
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedCrop(val);
                  setCustomCropEnabled(val === 'custom');
                }}
                className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 capitalize font-medium"
              >
                {selectedFarmer === 'guest' ? (
                  <>
                    <option value="auto">{language === 'SW' ? '🤖 Tambua Kiotomatiki na Gemini AI (Zao lolote)' : '🤖 Auto-Detect with Gemini AI (Any Crop)'}</option>
                    <option value="custom">{language === 'SW' ? '✍️ Andika Jina la Mmea (Zao Usilosajiliwa)' : '✍️ Specify Unregistered Custom Plant'}</option>
                  </>
                ) : (
                  <>
                    {filteredCrops.map(c => <option key={c.id} value={c.id.toString()}>{c.cropName} ({c.variety})</option>)}
                    <option value="auto">{language === 'SW' ? '🤖 Acha AI Itambue Kiotomatiki kutoka Picha' : '🤖 Let AI Auto-Detect from Photo'}</option>
                    <option value="custom">{language === 'SW' ? '✍️ Andika Jina la Mmea (Zao Usilosajiliwa)' : '✍️ Specify Unregistered Custom Plant'}</option>
                  </>
                )}
              </select>
            </div>

            {customCropEnabled && (
              <div className="space-y-1 animate-fade-in">
                <label className="font-semibold text-slate-500">{language === 'SW' ? 'Andika Jina la Mmea / Zao:' : 'Enter Plant / Crop Name:'}</label>
                <input
                  type="text"
                  value={customCropName}
                  onChange={(e) => setCustomCropName(e.target.value)}
                  placeholder={language === 'SW' ? 'mf: Mwembe, Muhogo, Mkorosho, Parachichi' : 'e.g., Mango, Cassava, Cashew, Avocado'}
                  className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 focus:outline-none focus:border-emerald-500 font-bold text-xs"
                  required
                />
              </div>
            )}
          </div>

          <div className="border-t border-slate-50 pt-4 space-y-3">
            <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider">
              {language === 'SW' ? '📤 2. Pakia Picha ya Jani' : '📤 2. Upload Affected Leaf'}
            </h4>
            
            <div className="flex justify-center items-center">
              {image ? (
                <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-slate-200 group">
                  <img src={image} referrerPolicy="no-referrer" alt="Uploaded Leaf" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                    <label className="p-2.5 bg-white rounded-full text-slate-700 hover:scale-105 transition cursor-pointer">
                      <Camera size={18} />
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                  </div>
                </div>
              ) : (
                <label className="w-full aspect-video border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 text-slate-400 hover:border-emerald-500 hover:text-emerald-600 transition cursor-pointer p-4">
                  <Upload size={28} className="animate-bounce" />
                  <span className="text-xs font-bold text-slate-600">
                    {language === 'SW' ? 'Bonyeza kupakia picha au kupiga picha' : 'Click to take a photo or upload leaf image'}
                  </span>
                  <span className="text-[10px] text-slate-400">{language === 'SW' ? 'Inasaidia JPEG, PNG, Heic' : 'Supports JPEG, PNG, HEIC formats'}</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              )}
            </div>
            
            {image && (
              <button
                type="button"
                onClick={handleDiagnose}
                disabled={loading}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>{language === 'SW' ? 'Gemini AI Inapima Jani...' : 'Gemini AI Analyzing Symptoms...'}</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={15} className="animate-pulse" />
                    <span>{language === 'SW' ? 'Tambua Ugonjwa sasa (AI Analyse)' : 'Diagnose Symptoms (Gemini AI Analyse)'}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-7 space-y-4">
          {result ? (
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-4 animate-fade-in relative">
              <div className="flex justify-between items-start flex-wrap gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-xs font-mono">
                    <Sparkles size={14} className="text-emerald-500" />
                    <span>{language === 'SW' ? 'TAARIFA YA UPIMAJI KUTOKA GEMINI AI:' : 'ANALYSIS FROM GEMINI AI:'}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-1.5">
                    <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg font-black text-xs flex items-center gap-1">
                      🌱 {language === 'SW' ? 'Mmea Uliotambuliwa:' : 'Identified Plant:'} {result.identifiedPlant || (language === 'SW' ? 'Mmea wa Kijani' : 'Green Plant')}
                    </span>
                    {result.cause && (
                      <span className="px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-100 rounded-lg font-bold text-xs flex items-center gap-1">
                        🔬 {language === 'SW' ? 'Kisababishi:' : 'Cause:'} {result.cause}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-black text-slate-800 tracking-tight mt-2 flex items-center gap-1.5">
                    🩺 {language === 'SW' ? 'Ugonjwa uliogunduliwa:' : 'Diagnosed Disease:'} 
                    <span className="text-red-600 font-black underline decoration-red-200">{result.diseaseName}</span>
                  </h3>
                </div>
                
                <button
                  type="button"
                  onClick={handleSpeak}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs ${
                    speaking 
                      ? 'bg-red-500 text-white hover:bg-red-600' 
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-150 hover:bg-emerald-100'
                  }`}
                >
                  <Volume2 size={14} className={speaking ? "animate-bounce" : ""} />
                  <span>{speaking ? (language === 'SW' ? "🔊 ZIMA SAUTI" : "🔊 STOP AUDIO") : (language === 'SW' ? "🔊 SIKILIZA USHAURI" : "🔊 LISTEN TO ADVICE")}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-2">
                <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4 space-y-1.5">
                  <h4 className="font-extrabold text-amber-900 flex items-center gap-1">
                    {language === 'SW' ? '🔬 Dalili na Uchambuzi' : '🔬 Symptoms & Analysis'}
                  </h4>
                  <p className="text-slate-600 leading-relaxed font-light">{result.diagnosis}</p>
                </div>
                <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 space-y-1.5">
                  <h4 className="font-extrabold text-emerald-900 flex items-center gap-1">
                    {language === 'SW' ? '💊 Tiba Inayopendekezwa' : '💊 Prescribed Remedy'}
                  </h4>
                  <p className="text-slate-600 leading-relaxed font-light">{result.remedy}</p>
                </div>
                <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 space-y-1.5">
                  <h4 className="font-extrabold text-blue-900 flex items-center gap-1">
                    {language === 'SW' ? '🛡️ Kinga Isijirudie' : '🛡️ Preventative Care'}
                  </h4>
                  <p className="text-slate-600 leading-relaxed font-light">{result.prevention}</p>
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center gap-2 text-[10px] text-slate-400">
                <Info size={14} className="shrink-0" />
                <span>
                  {language === 'SW'
                    ? `Upimaji huu umesindikizwa kwa ${result.isFallback ? 'offline heuristic algorithms' : 'Gemini 3.5 live image recognition model'}.`
                    : `This assessment is compiled via ${result.isFallback ? 'offline heuristic algorithms' : 'Gemini 3.5 live image recognition model'}.`}
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-10 text-center flex flex-col items-center justify-center h-full space-y-3">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-slate-400 shadow-xs border border-slate-100">
                <Camera size={20} />
              </div>
              <div>
                <p className="text-slate-600 text-xs font-bold">{language === 'SW' ? 'Inasubiri Picha ya Upimaji' : 'Awaiting Diagnostic Leaf image'}</p>
                <p className="text-slate-400 text-[10px] mt-0.5">
                  {language === 'SW' ? 'Pakia picha ya jani la mmea uliougua au chagua sampuli hapa chini.' : 'Please choose an image of infected crop or select one of the samples below.'}
                </p>
              </div>
            </div>
          )}

          {/* Sample Database */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-3">
            <h4 className="font-extrabold text-slate-700 text-xs uppercase tracking-wider font-mono flex items-center gap-1">
              <AlertTriangle size={14} className="text-amber-500" />
              {language === 'SW' ? 'Sampuli za magonjwa ya kawaida Tanzania (Bofya Kujaribu)' : 'Common Leaf Pathology Samples in Tanzania (Click to Test)'}
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {SAMPLE_DISEASES.map((sample) => (
                <div 
                  key={sample.nameSW} 
                  onClick={() => selectSample(sample)}
                  className="border border-slate-100 bg-slate-50/40 hover:border-emerald-500 p-2.5 rounded-xl cursor-pointer transition flex gap-2.5 items-center hover:shadow-xs group"
                >
                  <img src={sample.img} referrerPolicy="no-referrer" alt={sample.nameSW} className="w-12 h-12 rounded-lg object-cover group-hover:scale-102 transition" />
                  <div className="space-y-0.5">
                    <span className="font-bold text-slate-700 block text-[11px] leading-tight">
                      {language === 'SW' ? sample.nameSW : sample.nameEN}
                    </span>
                    <p className="text-[9px] text-slate-400 leading-normal line-clamp-2">
                      {language === 'SW' ? sample.descriptionSW : sample.descriptionEN}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
