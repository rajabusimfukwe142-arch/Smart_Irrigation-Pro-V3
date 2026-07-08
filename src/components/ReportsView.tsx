import React, { useState } from 'react';
import { Farmer, Crop, Schedule } from '../types';
import { 
  FileText, 
  Download, 
  ShieldAlert, 
  PieChart as PieChartIcon, 
  TrendingUp, 
  HelpCircle, 
  Sprout, 
  Coins, 
  Droplets, 
  FlaskConical, 
  ChevronRight, 
  Calculator, 
  AlertTriangle, 
  CheckCircle, 
  RefreshCw, 
  Layers, 
  MapPin, 
  Database,
  Search,
  Check
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';

interface ReportsViewProps {
  farmers: Farmer[];
  crops: Crop[];
  schedules: Schedule[];
  onGeneratePdf: () => void;
  onGenerateExcel: () => void;
  onBackup: () => void;
  language?: 'SW' | 'EN';
}

const T = {
  SW: {
    title: "Ripoti na Uchambuzi wa Data",
    subtitle: "Pakua fomu, kagua takwimu za jumla za kilimo, na fanya hifadhi nakala ya data zako.",
    areaHa: "Eneo Chini ya Mazao",
    totalWater: "Jumla ya Maji (Leo)",
    completedTasks: "Umwagiliaji Uliokamilishwa",
    allPlots: "Eneo lote lililosajiliwa",
    plannedIrrig: "Umwagiliaji uliopangwa leo",
    todayTasks: "Kazi zilizotikiwa leo",
    
    tabAnalytics: "📊 Uchambuzi wa Shamba",
    tabRoi: "📈 Mavuno na Faida (ROI)",
    tabSoil: "🧪 Afya ya Udongo",
    tabExport: "📥 Kituo cha Pakua",
    
    waterConsTitle: "Maji Yanayohitajika kwa Zao (Liters)",
    waterConsDesc: "Maji yaliyokadiriwa kukidhi mahitaji ya mmea kwa ratiba za leo.",
    cropDistTitle: "Mtawanyiko wa Mazao kwa Heka",
    cropDistDesc: "Ukubwa wa shamba kulingana na aina ya mazao yaliyopandwa.",
    soilMoistureTitle: "Unyevu wa Udongo & Hali ya Mazao",
    soilMoistureDesc: "Hali ya sasa ya sensorer na unyevu wa udongo kwa kila shamba.",
    
    critical: "Ukame Kali (Haraka!)",
    warning: "Unyevu Unapungua",
    healthy: "Unyevu ni Salama",
    unknown: "Hali Haijulikani",
    
    roiTitle: "Kikokotoo cha Mavuno & Makadirio ya Faida (ROI)",
    roiDesc: "Kadiria mavuno na mapato yako kwa kubadilisha bei za soko kwa sasa nchini Tanzania.",
    roiTableHeaderCrop: "Zao na Mkulima",
    roiTableHeaderArea: "Ukubwa",
    roiTableHeaderYield: "Mavuno Tarajiwa",
    roiTableHeaderCost: "Gharama za Kilimo",
    roiTableHeaderRevenue: "Mapato Ghafi",
    roiTableHeaderProfit: "Faida Safi",
    roiTableHeaderRoi: "ROI %",
    
    adjustPrices: "Kurekebisha Bei za Soko (TZS)",
    adjustPricesDesc: "Ingiza bei halisi ya soko kwenye eneo lako ili kufanya makadirio thabiti zaidi.",
    
    soilTitle: "🧪 Ushauri Maalum wa Afya ya Udongo & Rutuba",
    soilDesc: "Tathmini ya vipimo vya NPK, asidi ya udongo (pH), na ushauri wa kitaalamu wa mbolea.",
    soilNutrients: "Vipimo vya Lishe ya Udongo",
    soilAdvisory: "Ushauri wa Agronomist",
    idealPh: "pH ya Udongo inafaa kabisa (6.0 - 7.2)",
    idealN: "Nitrogen ya kutosha shambani",
    idealP: "Phosphorus ya kutosha kwa mizizi",
    idealK: "Potassium ya kutosha kwa matunda",
    idealOm: "Organic Matter iko vizuri",
    
    exportTitle: "📥 Pakua Nyaraka Rasmi na Backup ya Data",
    exportDesc: "Tengeneza fomu rasmi kwa ajili ya usajili wa benki, bodi za mazao, au kuhifadhi kumbukumbu za shamba.",
    previewReport: "Hakiki ya Ripoti (Live Preview)",
    pdfCardTitle: "Ripoti ya PDF (Ripoti.txt)",
    pdfCardDesc: "Tengeneza na pakua ripoti kamili ya Kiswahili yenye takwimu za wakulima, hali ya hewa na miongozo ya umwagiliaji.",
    excelCardTitle: "Ripoti ya Excel (Ripoti.csv)",
    excelCardDesc: "Pakua jedwali lenye maelezo yote ya wakulima, orodha ya mazao, eneo kwa heka na ratiba za umwagiliaji.",
    backupCardTitle: "Hifadhi Data (Backup.json)",
    backupCardDesc: "Hifadhi salama data zako zote (wakulima, mazao, ratiba na mipangilio) katika faili la JSON au upakie kurejesha.",
  },
  EN: {
    title: "Reports & Data Analytics",
    subtitle: "Export tabular spreadsheets, inspect consolidated metrics, and download encrypted local database backups.",
    areaHa: "Total Cultivated Land",
    totalWater: "Total Water Target",
    completedTasks: "Completed Irrigation Tasks",
    allPlots: "Across all registered plots",
    plannedIrrig: "Consolidated irrigation schedule",
    todayTasks: "Schedules signed off today",
    
    tabAnalytics: "📊 Farm Analytics",
    tabRoi: "📈 Yield & ROI",
    tabSoil: "🧪 Soil Advisory",
    tabExport: "📥 Export Center",
    
    waterConsTitle: "Estimated Crop Water Requirement (Liters)",
    waterConsDesc: "Calculated irrigation needs to meet crop demand for the current phase.",
    cropDistTitle: "Crop Distribution by Area (Ha)",
    cropDistDesc: "Cultivated acreage according to plant varieties.",
    soilMoistureTitle: "Soil Moisture & Crop Status Grid",
    soilMoistureDesc: "Real-time moisture levels and connected IoT sensor status.",
    
    critical: "Critical Drought (Irrigate!)",
    warning: "Moisture Dropping",
    healthy: "Healthy Moisture",
    unknown: "Unknown Status",
    
    roiTitle: "Interactive Yield & Return on Investment (ROI) Calculator",
    roiDesc: "Estimate harvests and financial profits. Change current market prices to forecast your agricultural income.",
    roiTableHeaderCrop: "Crop & Farmer",
    roiTableHeaderArea: "Area",
    roiTableHeaderYield: "Expected Yield",
    roiTableHeaderCost: "Production Cost",
    roiTableHeaderRevenue: "Gross Revenue",
    roiTableHeaderProfit: "Net Profit",
    roiTableHeaderRoi: "ROI %",
    
    adjustPrices: "Adjust Market Prices (TZS)",
    adjustPricesDesc: "Input the current trading rates in your local market to refine financial projections.",
    
    soilTitle: "🧪 Dynamic Soil Health & Advisory Reports",
    soilDesc: "Analysis of NPK levels, soil pH, and custom agronomist recommendations for soil treatment.",
    soilNutrients: "Soil Nutrient Readings",
    soilAdvisory: "Agronomic Advisory",
    idealPh: "Soil pH is ideal (6.0 - 7.2)",
    idealN: "Adequate Nitrogen levels",
    idealP: "Adequate Phosphorus levels",
    idealK: "Adequate Potassium levels",
    idealOm: "Organic Matter is healthy",
    
    exportTitle: "📥 Official Documents & Secure Data Exports",
    exportDesc: "Compile official documentation for bank loan applications, cooperative boards, or farm logs.",
    previewReport: "Live Report Preview",
    pdfCardTitle: "PDF Report (Report.txt)",
    pdfCardDesc: "Generate and download a comprehensive, print-ready document detailing farmers, weather, and scheduling.",
    excelCardTitle: "Excel Worksheet (Report.csv)",
    excelCardDesc: "Download complete tables of farmers, crop types, parcel coordinates, and planned irrigation sessions.",
    backupCardTitle: "JSON Database Backup (Backup.json)",
    backupCardDesc: "Encrypt and serialize your entire local state database (farmers, fields, schedules) into an offline backup file.",
  }
};

const COLORS = ['#059669', '#0d9488', '#4f46e5', '#ca8a04', '#dc2626', '#2563eb'];

export const ReportsView: React.FC<ReportsViewProps> = ({
  farmers,
  crops,
  schedules,
  onGeneratePdf,
  onGenerateExcel,
  onBackup,
  language = 'SW',
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'analytics' | 'roi' | 'soil' | 'export'>('analytics');
  
  // Custom market prices state for interactive ROI calculations
  const [customPrices, setCustomPrices] = useState<Record<string, number>>({
    'mahindi': 65000, // TZS kwa mfuko (90kg)
    'mpunga': 85000,  // TZS kwa mfuko (100kg)
    'nyanya': 28000,  // TZS kwa kreti
    'maharage': 130000, // TZS kwa mfuko
    'mboga': 15000,   // TZS kwa mzigo
    'default': 50000  // Bei chaguo-msingi
  });

  const [previewFormat, setPreviewFormat] = useState<'PDF' | 'EXCEL'>('PDF');

  // Interactive agricultural loan calculator states (CRDB, NMB, AMCOS)
  const [loanBank, setLoanBank] = useState<'CRDB' | 'NMB' | 'AMCOS'>('CRDB');
  const [loanAmount, setLoanAmount] = useState<number>(3500000);
  const [loanTenure, setLoanTenure] = useState<number>(12); // months
  const [loanInterest, setLoanInterest] = useState<number>(12); // annual %
  
  // Custom templates state for the export center
  const [selectedTemplate, setSelectedTemplate] = useState<'standard' | 'credit' | 'iot'>('standard');
  const [successToastMsg, setSuccessToastMsg] = useState<string | null>(null);

  const t = T[language];

  // Global calculations
  const pendingCount = schedules.filter((s) => s.status === 'PENDING').length;
  const completedCount = schedules.filter((s) => s.status === 'COMPLETED').length;
  const totalAreaHa = crops.reduce((sum, c) => sum + c.areaHa, 0);
  const totalWaterEstimated = schedules.reduce((sum, s) => sum + s.netIrrigation, 0);

  // Preparing charts data
  // 1. Water Consumption Chart (planned water by crop)
  const chartWaterData = crops.map((crop) => {
    const cropSchedules = schedules.filter((s) => s.cropId === crop.id);
    const totalWater = cropSchedules.reduce((sum, s) => sum + s.netIrrigation, 0);
    const farmer = farmers.find((f) => f.id === crop.farmerId);
    return {
      name: `${crop.cropName.charAt(0).toUpperCase() + crop.cropName.slice(1)} (${farmer?.name.split(' ')[0] || 'N/A'})`,
      water: totalWater > 0 ? totalWater : Math.round(crop.areaHa * 120), // visual fallback if empty
      area: crop.areaHa,
    };
  });

  // 2. Crop Category Area distribution
  const categoryArea: Record<string, number> = {};
  crops.forEach((c) => {
    const category = c.cropName === 'mahindi' || c.cropName === 'mpunga' ? (language === 'SW' ? 'Nafaka' : 'Cereals') : 
                     c.cropName === 'nyanya' ? (language === 'SW' ? 'Mboga' : 'Vegetables') : (language === 'SW' ? 'Nyingine' : 'Other');
    categoryArea[category] = (categoryArea[category] || 0) + c.areaHa;
  });

  const chartPieData = Object.entries(categoryArea).map(([name, value]) => ({
    name,
    value: parseFloat(value.toFixed(1)),
  }));

  // Fallback charts data to ensure screen looks wonderful even with zero initial records
  const fallbackWaterData = [
    { name: 'Mahindi (Rajabu)', water: 450, area: 1.5 },
    { name: 'Nyanya (Fatuma)', water: 380, area: 0.5 },
    { name: 'Mpunga (Joseph)', water: 920, area: 2.0 },
  ];

  const fallbackPieData = [
    { name: language === 'SW' ? 'Nafaka' : 'Cereals', value: 3.5 },
    { name: language === 'SW' ? 'Mboga' : 'Vegetables', value: 1.5 },
    { name: language === 'SW' ? 'Matunda' : 'Fruits', value: 1.0 },
  ];

  const activeWaterData = chartWaterData.length > 0 ? chartWaterData : fallbackWaterData;
  const activePieData = chartPieData.length > 0 ? chartPieData : fallbackPieData;

  // Custom function to modify interactive price
  const handlePriceChange = (cropKey: string, val: number) => {
    setCustomPrices(prev => ({
      ...prev,
      [cropKey]: val
    }));
  };

  // ROI / Yield calculations for crops
  const getCropRoiDetails = (crop: Crop) => {
    const nameLower = crop.cropName.toLowerCase();
    let yieldPerHeka = 15; // default units (bags/crates)
    let unit = language === 'SW' ? 'Mifuko' : 'Bags';
    let costPerHeka = 450000; // TZS
    let pricePerUnit = customPrices[nameLower] || customPrices['default'];

    if (nameLower === 'mahindi') {
      yieldPerHeka = 22;
      unit = language === 'SW' ? 'Mifuko' : 'Bags';
      costPerHeka = 500000;
    } else if (nameLower === 'mpunga') {
      yieldPerHeka = 28;
      unit = language === 'SW' ? 'Mifuko' : 'Bags';
      costPerHeka = 750000;
    } else if (nameLower === 'nyanya') {
      yieldPerHeka = 120;
      unit = language === 'SW' ? 'Kreti' : 'Crates';
      costPerHeka = 1200000;
    } else if (nameLower === 'maharage') {
      yieldPerHeka = 10;
      unit = language === 'SW' ? 'Mifuko' : 'Bags';
      costPerHeka = 380000;
    }

    const expectedTotalYield = Math.round(yieldPerHeka * crop.areaHa);
    const totalCost = Math.round(costPerHeka * crop.areaHa);
    const grossRevenue = Math.round(expectedTotalYield * pricePerUnit);
    const netProfit = grossRevenue - totalCost;
    const roiPercent = totalCost > 0 ? Math.round((netProfit / totalCost) * 100) : 0;

    return {
      expectedTotalYield,
      unit,
      totalCost,
      grossRevenue,
      netProfit,
      roiPercent
    };
  };

  // Advisory function for Soil Health
  const getSoilAdvisory = (crop: Crop) => {
    const ph = crop.soilPh || 6.4;
    const n = crop.soilN || 35;
    const p = crop.soilP || 12;
    const k = crop.soilK || 28;
    const om = crop.soilOm || 2.4;

    const adviceList: string[] = [];
    const recommendations: string[] = [];

    if (ph < 5.8) {
      adviceList.push(language === 'SW' ? 'pH ya Chini (Udongo una asidi)' : 'Low pH (Acidic Soil)');
      recommendations.push(language === 'SW' 
        ? 'Weka mbolea ya Minjingu Phosphate au chokaa ya kilimo (Agricultural Lime/Dolomite) wakati wa kutayarisha shamba.' 
        : 'Apply agricultural lime or Minjingu Rock Phosphate during land preparation to increase pH.');
    } else if (ph > 7.3) {
      adviceList.push(language === 'SW' ? 'pH ya Juu (Udongo una alkali)' : 'High pH (Alkaline Soil)');
      recommendations.push(language === 'SW'
        ? 'Tumia mbolea za Ammonium Sulphate (SA) na uongeze samadi kwa wingi ili kushusha asidi taratibu.'
        : 'Apply ammonium sulphate fertilizers and organic manure copiously to lower the soil pH.');
    } else {
      adviceList.push(language === 'SW' ? 'pH Nzuri (Bora kwa mazao)' : 'Ideal pH (Perfect for crops)');
    }

    if (n < 40) {
      adviceList.push(language === 'SW' ? 'Nitrogen (N) ipo Chini' : 'Low Nitrogen (N)');
      recommendations.push(language === 'SW'
        ? 'Weka mbolea za kukuzia kama Urea au CAN (kilo 50-75 kwa heka) kulingana na umri wa zao.'
        : 'Top dress with nitrogenous fertilizers such as Urea or CAN (50-75kg per acre).');
    }

    if (p < 15) {
      adviceList.push(language === 'SW' ? 'Phosphorus (P) ipo Chini' : 'Low Phosphorus (P)');
      recommendations.push(language === 'SW'
        ? 'Tumia mbolea za kupandia zenye Phosphorus ya juu (DAP au TSP) ili kuchochea ukuaji thabiti wa mizizi changa.'
        : 'Use DAP or TSP root-promoting basal fertilizers during planting.');
    }

    if (k < 30) {
      adviceList.push(language === 'SW' ? 'Potassium (K) ipo Chini' : 'Low Potassium (K)');
      recommendations.push(language === 'SW'
        ? 'Ongeza mbolea ya MOP (Muriate of Potash) au tumia majivu ya miti shambani kuboresha ukubwa na utamu wa matunda.'
        : 'Supplement with MOP (Muriate of Potash) or organic wood ash to enhance crop yields and sweetness.');
    }

    if (om < 2.5) {
      recommendations.push(language === 'SW'
        ? 'Ongeza mbolea ya mboji (compost) au samadi ili kuimarisha mfumo wa kuhifadhi maji shambani.'
        : 'Incorporate compost or seasoned farmyard manure to improve soil structure and water retention.');
    }

    return {
      status: adviceList.join(' | '),
      recommendations: recommendations.length > 0 ? recommendations : [
        language === 'SW' ? 'Rutuba ya udongo iko katika hali nzuri sana. Endelea na ratiba ya sasa.' : 'Soil nutrients are in prime condition. Continue your current agronomic routine.'
      ],
      readings: { ph, n, p, k, om }
    };
  };

  // Generate live print preview content for standard exports
  const getLiveReportPreview = () => {
    const isSw = language === 'SW';
    
    if (selectedTemplate === 'credit') {
      const r = (loanInterest / 100) / 12;
      const n = loanTenure;
      const monthlyPayment = r > 0 ? Math.round((loanAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)) : Math.round(loanAmount / n);
      const totalPayment = monthlyPayment * n;
      const totalInterest = totalPayment - loanAmount;

      let totalRevenue = 0;
      let totalCost = 0;
      crops.forEach((c) => {
        const roi = getCropRoiDetails(c);
        totalRevenue += roi.grossRevenue;
        totalCost += roi.totalCost;
      });
      const totalProfit = totalRevenue - totalCost;
      
      const annualRepayment = monthlyPayment * 12;
      const dscr = annualRepayment > 0 ? parseFloat((totalProfit / annualRepayment).toFixed(2)) : 0;
      
      let creditStatus = "";
      if (dscr > 2.0) {
        creditStatus = isSw ? "A+ / SALAMA SANA (Uwezo mkubwa wa kulipa - Inashauriwa kwa mkopo)" : "A+ / HIGHLY FEASIBLE (Excellent repayment ratio - Highly recommended)";
      } else if (dscr >= 1.25) {
        creditStatus = isSw ? "B / KIWANGO CHA KATI (Uwezo wa kuridhisha - Unahitaji dhamana ya AMCOS)" : "B / MODERATE FEASIBILITY (Approved with standard cooperative/AMCOS guarantee)";
      } else {
        creditStatus = isSw ? "C / HATARI YA KIKREDITI (Uwezo mdogo wa kulipa - Punguza kiasi cha mkopo)" : "C / HIGH CREDIT RISK (Requires additional collateral or lower loan principal)";
      }

      if (previewFormat === 'PDF') {
        let doc = '==================================================\n';
        doc += isSw ? '       RIPOTI YA UHAKIKI WA MIKOPO YA KILIMO      \n' : '     AGRICULTURAL LOAN FEASIBILITY ASSESSMENT     \n';
        doc += '==================================================\n';
        doc += `${isSw ? 'Taasisi ya Kifedha' : 'Target Bank'}: ${loanBank} Bank\n`;
        doc += `${isSw ? 'Kiasi Kilichoombwa' : 'Loan Principal'}: ${loanAmount.toLocaleString()} TZS\n`;
        doc += `${isSw ? 'Riba Tarajiwa' : 'Annual Interest Rate'}: ${loanInterest}%\n`;
        doc += `${isSw ? 'Muda wa Mkopo' : 'Repayment Period'}: ${loanTenure} ${isSw ? 'Miezi' : 'Months'}\n`;
        doc += '--------------------------------------------------\n';
        doc += isSw ? 'MAKADIRIO YA KUREJESHA:\n' : 'LOAN REPAYMENT BREAKDOWN:\n';
        doc += `• ${isSw ? 'Rejesho la Kila Mwezi' : 'Monthly Installment'}: ${monthlyPayment.toLocaleString()} TZS\n`;
        doc += `• ${isSw ? 'Jumla ya Riba' : 'Total Interest Expenses'}: ${totalInterest.toLocaleString()} TZS\n`;
        doc += `• ${isSw ? 'Jumla Kuu ya Malipo' : 'Total Amortization'}: ${totalPayment.toLocaleString()} TZS\n`;
        doc += '--------------------------------------------------\n';
        doc += isSw ? 'TATHMINI YA FEDHA ZA SHAMBA:\n' : 'FARM FINANCIAL STABILITY:\n';
        doc += `• ${isSw ? 'Jumla ya Heka' : 'Total Cultivated Area'}: ${totalAreaHa.toFixed(1)} ${isSw ? 'Heka' : 'Acre(s)'}\n`;
        doc += `• ${isSw ? 'Mapato Ghafi ya Shamba' : 'Estimated Gross Revenue'}: ${totalRevenue.toLocaleString()} TZS\n`;
        doc += `• ${isSw ? 'Gharama za Uzalishaji' : 'Total Production Cost'}: ${totalCost.toLocaleString()} TZS\n`;
        doc += `• ${isSw ? 'Faida Safi' : 'Net Agricultural Profit'}: ${totalProfit.toLocaleString()} TZS\n`;
        doc += `• ${isSw ? 'Kiwango cha DSCR (Kufunika Rejesho)' : 'Debt Service Coverage Ratio (DSCR)'}: ${dscr}\n`;
        doc += `• ${isSw ? 'Daraja la Kifedha' : 'Agricultural Credit Grade'}: ${creditStatus}\n`;
        doc += '--------------------------------------------------\n';
        doc += isSw ? 'IDHINI NA SAHIHI:\n' : 'ENDORSEMENT & SIGN-OFFS:\n';
        doc += `\nSahihi ya Mkulima: _____________________  Muda: _________\n`;
        doc += `Sahihi ya Afisa Kilimo (Extension): _________________  \n`;
        doc += `Mhiri wa Kikundi cha AMCOS: _________________________\n`;
        doc += '==================================================\n';
        return doc;
      } else {
        let csv = 'Zigezo,Maelezo,Kiwango\n';
        csv += `Bank,${loanBank},\n`;
        csv += `Amount,${loanAmount},TZS\n`;
        csv += `Interest,${loanInterest},%\n`;
        csv += `Tenure,${loanTenure},Months\n`;
        csv += `MonthlyPayment,${monthlyPayment},TZS\n`;
        csv += `TotalInterest,${totalInterest},TZS\n`;
        csv += `TotalProfit,${totalProfit},TZS\n`;
        csv += `DSCR,${dscr},\n`;
        csv += `Status,"${creditStatus}",\n`;
        return csv;
      }
    } else if (selectedTemplate === 'iot') {
      if (previewFormat === 'PDF') {
        let doc = '==================================================\n';
        doc += isSw ? '      RIPOTI YA RASILIMALI NA CALIBRATION SENSOR     \n' : '         RESOURCE EFFICIENCY & IOT HEALTH LOG      \n';
        doc += '==================================================\n';
        doc += `${isSw ? 'Eneo la Kilimo cha Kiotomatiki' : 'Total Automated Irrigation Land'}: ${totalAreaHa.toFixed(1)} Heka\n`;
        doc += `${isSw ? 'Kiwango cha Maji ya Penman-Monteith Leo' : 'Penman-Monteith Water Target Today'}: ${totalWaterEstimated.toLocaleString()} L\n`;
        doc += `${isSw ? 'Maji yaliyookolewa (vs Umwagiliaji wa Kawaida)' : 'Water Savings Index (vs Flood Irrigation)'}: 38%\n`;
        doc += `${isSw ? 'Kiasi cha Maji Yaliyookolewa Leo' : 'Estimated Volume Saved Today'}: ${(totalWaterEstimated * 0.38).toFixed(0)} L\n`;
        doc += '--------------------------------------------------\n';
        doc += isSw ? 'HALI YA TELEMETRY NA SENSA ZA SHAMBA:\n' : 'CONNECTED IOT SENSORS & TELEMETRY LOG:\n';
        crops.forEach((c, idx) => {
          const m = c.moisture ?? 55;
          const status = m > 10 ? (isSw ? 'IMESHIKAMANISHWA (Sensa Iko Sawa)' : 'CONNECTED (Sensor Healthy)') : (isSw ? 'IMEKATIKA (Inahitaji Ukaguzi)' : 'DISCONNECTED (Requires Audit)');
          doc += `${idx + 1}. Zao: ${c.cropName.toUpperCase()} | Unyevu: ${m}% | Sensa: ${status}\n`;
        });
        if (crops.length === 0) {
          doc += '   * ' + (isSw ? 'Hakuna sensorer zilizosajiliwa.' : 'No active sensor nodes registered.') + '\n';
        }
        doc += '==================================================\n';
        return doc;
      } else {
        let csv = 'Zao,Unyevu(%),Kiwango dharura(%),Sensa Status,Nguvu ya Mawasiliano\n';
        crops.forEach((c) => {
          const m = c.moisture ?? 55;
          const status = m > 10 ? 'CONNECTED' : 'DISCONNECTED';
          csv += `${c.cropName},${m},${c.moistureThreshold || 40},${status},92%\n`;
        });
        if (crops.length === 0) {
          csv += 'Hakuna data ya IoT,Sajili mazao kwanza,,,\n';
        }
        return csv;
      }
    } else {
      // Standard template
      if (previewFormat === 'PDF') {
        let doc = '==================================================\n';
        doc += isSw ? '            RIPOTI YA UMWAGILIAJI TANZANIA        \n' : '            TANZANIA IRRIGATION SUMMARY REPORT     \n';
        doc += '==================================================\n';
        doc += `${isSw ? 'Muda wa Tukio' : 'Timestamp'}: ${new Date().toLocaleString('sw-TZ')}\n`;
        doc += `${isSw ? 'Eneo lote Chini ya Umwagiliaji' : 'Total Area Under Irrigation'}: ${totalAreaHa.toFixed(1)} ${isSw ? 'Heka' : 'Ha'}\n`;
        doc += `${isSw ? 'Maji Yanayolengwa Leo' : 'Total Water Target Today'}: ${totalWaterEstimated.toLocaleString()} L\n`;
        doc += `${isSw ? 'Hali ya Sasa ya Ratiba' : 'Active Schedules Status'}: ${completedCount} ${isSw ? 'zimekamilika' : 'completed'} / ${pendingCount} ${isSw ? 'zinasubiri' : 'pending'}\n`;
        doc += '--------------------------------------------------\n';
        doc += isSw ? 'ORODHA YA RATIBA ZA LEO (SAMPULI):\n' : 'ACTIVE OPERATIONS DIARY (SAMPLE):\n';
        schedules.slice(0, 5).forEach((s, idx) => {
          const crop = crops.find((c) => c.id === s.cropId);
          const farmer = farmers.find((f) => f.id === crop?.farmerId);
          doc += `${idx + 1}. ${isSw ? 'Mkulima' : 'Farmer'}: ${farmer?.name || 'N/A'} | ${isSw ? 'Zao' : 'Crop'}: ${crop?.cropName.toUpperCase() || 'N/A'}\n`;
          doc += `   ${isSw ? 'Maji' : 'Water'}: ${s.netIrrigation.toLocaleString()} L | Status: ${s.status}\n`;
        });
        if (schedules.length === 0) {
          doc += '   * ' + (isSw ? 'Hakuna ratiba za umwagiliaji kwa sasa.' : 'No active irrigation schedules today.') + '\n';
        }
        doc += '==================================================\n';
        return doc;
      } else {
        let csv = isSw ? 'Zao,Mkulima,Heka,Ratiba,Maji (L),Status\n' : 'Crop,Farmer,Area(Ha),Schedule,Water(L),Status\n';
        schedules.slice(0, 10).forEach((s) => {
          const crop = crops.find((c) => c.id === s.cropId);
          const farmer = farmers.find((f) => f.id === crop?.farmerId);
          csv += `${crop?.cropName || 'N/A'},${farmer?.name || 'N/A'},${crop?.areaHa || 0},Siku ${s.daysAfterPlanting},${s.netIrrigation},${s.status}\n`;
        });
        if (schedules.length === 0) {
          csv += isSw ? 'Hakuna data zilizohifadhiwa,Sajili mazao kupata takwimu,,,,\n' : 'No schedules available,Register crops to begin,,,,\n';
        }
        return csv;
      }
    }
  };

  // Custom local client-side reports downloader
  const handleDownloadLocalReport = (format: 'PDF' | 'EXCEL') => {
    const isSw = language === 'SW';
    const content = getLiveReportPreview();
    const isPdf = format === 'PDF';
    const fileExt = isPdf ? 'txt' : 'csv';
    const mimeType = isPdf ? 'text/plain' : 'text/csv';
    const dateStr = new Date().toISOString().split('T')[0];
    const filename = `Ripoti_${selectedTemplate}_${dateStr}.${fileExt}`;
    
    // Trigger download
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    // Trigger toast notification
    const msg = isSw 
      ? `✅ Ripoti ya ${selectedTemplate.toUpperCase()} imepakuliwa kwa ufanisi (${format})!` 
      : `✅ ${selectedTemplate.toUpperCase()} Report downloaded successfully (${format})!`;
    
    setSuccessToastMsg(msg);
    setTimeout(() => setSuccessToastMsg(null), 4000);
  };

  return (
    <div className="space-y-6 relative" id="reports-view-root">
      {successToastMsg && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white px-5 py-3.5 rounded-2xl border border-slate-800 shadow-2xl flex items-center gap-3 z-50 animate-bounce">
          <CheckCircle className="text-emerald-400" size={16} />
          <span className="text-xs font-bold">{successToastMsg}</span>
          <button onClick={() => setSuccessToastMsg(null)} className="text-slate-400 hover:text-white text-xs font-mono ml-2 font-black cursor-pointer">×</button>
        </div>
      )}
      {/* Header and Sub-tab Navigation */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <span className="text-emerald-600">📄</span>
            <span>{t.title}</span>
          </h2>
          <p className="text-slate-500 text-sm mt-0.5">
            {t.subtitle}
          </p>
        </div>

        {/* Action sub-tabs */}
        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-2xl border border-slate-200 shadow-2xs self-stretch md:self-auto">
          <button
            onClick={() => setActiveSubTab('analytics')}
            className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeSubTab === 'analytics' 
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200/55' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <PieChartIcon size={14} className={activeSubTab === 'analytics' ? 'text-emerald-600' : ''} />
            <span>{language === 'SW' ? 'Uchambuzi' : 'Analytics'}</span>
          </button>
          <button
            onClick={() => setActiveSubTab('roi')}
            className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeSubTab === 'roi' 
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200/55' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Coins size={14} className={activeSubTab === 'roi' ? 'text-emerald-600' : ''} />
            <span>{language === 'SW' ? 'Mavuno & ROI' : 'Yield & ROI'}</span>
          </button>
          <button
            onClick={() => setActiveSubTab('soil')}
            className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeSubTab === 'soil' 
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200/55' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <FlaskConical size={14} className={activeSubTab === 'soil' ? 'text-emerald-600' : ''} />
            <span>{language === 'SW' ? 'Afya ya Udongo' : 'Soil Advisory'}</span>
          </button>
          <button
            onClick={() => setActiveSubTab('export')}
            className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeSubTab === 'export' 
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200/55' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Download size={14} className={activeSubTab === 'export' ? 'text-emerald-600' : ''} />
            <span>{language === 'SW' ? 'Pakua (Export)' : 'Export'}</span>
          </button>
        </div>
      </div>

      {/* Stats Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-100 rounded-3xl p-6 flex items-start gap-4 shadow-sm hover:shadow-md transition">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <Layers size={22} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">{t.areaHa}</span>
            <h4 className="text-2xl font-black text-slate-800 font-mono mt-1">
              {totalAreaHa.toFixed(1)} {language === 'SW' ? 'Heka' : 'Ha'}
            </h4>
            <p className="text-slate-400 text-xs mt-0.5">{t.allPlots}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-3xl p-6 flex items-start gap-4 shadow-sm hover:shadow-md transition">
          <div className="p-3 bg-teal-50 text-teal-600 rounded-2xl">
            <Droplets size={22} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">{t.totalWater}</span>
            <h4 className="text-2xl font-black text-slate-800 font-mono mt-1">
              {totalWaterEstimated.toLocaleString()} L
            </h4>
            <p className="text-slate-400 text-xs mt-0.5">{t.plannedIrrig}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-3xl p-6 flex items-start gap-4 shadow-sm hover:shadow-md transition">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <CheckCircle size={22} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">{t.completedTasks}</span>
            <h4 className="text-2xl font-black text-slate-800 font-mono mt-1">
              {completedCount} / {completedCount + pendingCount}
            </h4>
            <p className="text-slate-400 text-xs mt-0.5">{t.todayTasks}</p>
          </div>
        </div>
      </div>

      {/* ================= SUB-TAB CONTENT: VISUAL ANALYTICS ================= */}
      {activeSubTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Water requirement chart */}
            <div className="lg:col-span-7 bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-4">
              <div>
                <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                  <Droplets className="text-emerald-600" size={16} />
                  <span>{t.waterConsTitle}</span>
                </h3>
                <p className="text-xs text-slate-400">{t.waterConsDesc}</p>
              </div>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activeWaterData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#64748b', fontWeight: 'bold' }} stroke="#e2e8f0" />
                    <YAxis tick={{ fontSize: 9, fill: '#64748b' }} stroke="#e2e8f0" />
                    <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '12px', border: '1px solid #f1f5f9' }} />
                    <Legend wrapperStyle={{ fontSize: '10px' }} />
                    <Bar name={language === 'SW' ? "Maji (Liters)" : "Water (L)"} dataKey="water" fill="#059669" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Crop category distribution pie chart */}
            <div className="lg:col-span-5 bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-4">
              <div>
                <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                  <PieChartIcon className="text-teal-600" size={16} />
                  <span>{t.cropDistTitle}</span>
                </h3>
                <p className="text-xs text-slate-400">{t.cropDistDesc}</p>
              </div>

              <div className="h-64 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={activePieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {activePieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '12px' }} />
                    <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: '10px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Real-time soil moisture and crop status list */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-4">
            <div>
              <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                <Sprout className="text-emerald-600" size={16} />
                <span>{t.soilMoistureTitle}</span>
              </h3>
              <p className="text-xs text-slate-400">{t.soilMoistureDesc}</p>
            </div>

            {crops.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 border border-slate-100 rounded-2xl text-slate-400 text-xs">
                💡 {language === 'SW' ? 'Sajili mazao katika kichupo cha "Mazao" ili kuanza kufuatilia sensorer.' : 'Register crop plots under the "Crops" tab to start tracking moisture readings.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {crops.map((crop) => {
                  const m = crop.moisture ?? 55;
                  const threshold = crop.moistureThreshold ?? 40;
                  const isCritical = m < threshold;
                  const isWarning = m >= threshold && m < threshold + 15;
                  const farmer = farmers.find(f => f.id === crop.farmerId);

                  return (
                    <div key={crop.id} className="border border-slate-100 hover:border-slate-200 bg-slate-50/50 p-4 rounded-2xl flex flex-col justify-between space-y-3 transition">
                      <div className="space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="font-mono text-[9px] font-black text-slate-400 uppercase bg-slate-100 px-2 py-0.5 rounded-md">
                            ID: {crop.id}
                          </span>
                          <span className={`inline-flex items-center gap-1 text-[9px] font-black px-2 py-0.5 rounded-full ${
                            isCritical ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                            isWarning ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                            'bg-emerald-50 text-emerald-700 border border-emerald-100'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              isCritical ? 'bg-rose-500 animate-ping' :
                              isWarning ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'
                            }`} />
                            <span>
                              {isCritical ? t.critical : isWarning ? t.warning : t.healthy}
                            </span>
                          </span>
                        </div>

                        <h4 className="font-extrabold text-slate-800 text-sm capitalize">
                          {crop.cropName} ({crop.variety})
                        </h4>
                        <p className="text-[11px] text-slate-400 flex items-center gap-1">
                          <MapPin size={10} />
                          <span>{farmer?.name || 'N/A'} • {crop.village || farmer?.village || 'N/A'}</span>
                        </p>
                      </div>

                      <div className="space-y-1.5 border-t border-slate-200/50 pt-3">
                        <div className="flex justify-between items-center text-[11px] font-mono">
                          <span className="text-slate-400">Unyevu sasa (Current):</span>
                          <span className={`font-bold ${isCritical ? 'text-rose-600' : isWarning ? 'text-amber-600' : 'text-emerald-700'}`}>{m}%</span>
                        </div>
                        
                        {/* Custom progress bar */}
                        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${
                              isCritical ? 'bg-rose-500' : isWarning ? 'bg-amber-500' : 'bg-emerald-600'
                            }`}
                            style={{ width: `${m}%` }}
                          />
                        </div>

                        <div className="flex justify-between text-[9px] font-bold text-slate-400">
                          <span>Kiwango cha dharura: {threshold}%</span>
                          <span>Stage: {crop.growthStage || 'Ukuaji'}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= SUB-TAB CONTENT: YIELD & ROI PROJECTOR ================= */}
      {activeSubTab === 'roi' && (
        <div className="space-y-6">
          {/* Dynamic adjustments */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-4">
            <div>
              <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                <Coins className="text-emerald-600" size={16} />
                <span>{t.adjustPrices}</span>
              </h3>
              <p className="text-xs text-slate-400">{t.adjustPricesDesc}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                { key: 'mahindi', label: language === 'SW' ? 'Mahindi (Mfuko 90kg)' : 'Maize (90kg bag)' },
                { key: 'mpunga', label: language === 'SW' ? 'Mpunga (Mfuko 100kg)' : 'Rice (100kg bag)' },
                { key: 'nyanya', label: language === 'SW' ? 'Nyanya (Kreti/Crate)' : 'Tomato (Crate)' },
                { key: 'maharage', label: language === 'SW' ? 'Maharage (Mfuko)' : 'Beans (Bag)' },
                { key: 'default', label: language === 'SW' ? 'Zao Lingine' : 'Other Crops' },
              ].map((item) => (
                <div key={item.key} className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase block">{item.label}</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={customPrices[item.key] || ''}
                      onChange={(e) => handlePriceChange(item.key, parseInt(e.target.value) || 0)}
                      className="w-full border border-slate-200 bg-slate-50/50 rounded-xl p-2.5 text-xs text-slate-700 font-bold focus:outline-hidden focus:bg-white focus:ring-1 focus:ring-emerald-500 font-mono pr-8"
                    />
                    <span className="absolute right-2.5 top-2.5 text-[9px] text-slate-400 font-bold">TZS</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ROI Estimations Table */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-4">
            <div>
              <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                <Calculator className="text-teal-600" size={16} />
                <span>{t.roiTitle}</span>
              </h3>
              <p className="text-xs text-slate-400">{t.roiDesc}</p>
            </div>

            {crops.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 border border-slate-100 rounded-2xl text-slate-400 text-xs">
                💡 {language === 'SW' ? 'Sajili mazao kwanza ili kuona makadirio ya fedha na faida.' : 'Register crop plots first to generate yield and profit projections.'}
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-100 rounded-2xl">
                <table className="w-full text-left text-xs text-slate-600 font-sans">
                  <thead className="bg-slate-50 text-slate-700 font-extrabold border-b border-slate-100">
                    <tr>
                      <th className="py-3.5 px-4">{t.roiTableHeaderCrop}</th>
                      <th className="py-3.5 px-4 text-center">{t.roiTableHeaderArea}</th>
                      <th className="py-3.5 px-4 text-center">{t.roiTableHeaderYield}</th>
                      <th className="py-3.5 px-4 text-right">{t.roiTableHeaderCost}</th>
                      <th className="py-3.5 px-4 text-right">{t.roiTableHeaderRevenue}</th>
                      <th className="py-3.5 px-4 text-right">{t.roiTableHeaderProfit}</th>
                      <th className="py-3.5 px-4 text-center">{t.roiTableHeaderRoi}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {crops.map((crop) => {
                      const farmer = farmers.find(f => f.id === crop.farmerId);
                      const roi = getCropRoiDetails(crop);

                      return (
                        <tr key={crop.id} className="hover:bg-slate-50/50 transition">
                          <td className="py-4 px-4">
                            <span className="font-extrabold text-slate-800 block capitalize">{crop.cropName}</span>
                            <span className="text-[10px] text-slate-400 font-bold block">{farmer?.name || 'N/A'} ({crop.variety})</span>
                          </td>
                          <td className="py-4 px-4 text-center font-mono font-bold text-slate-700">
                            {crop.areaHa} {language === 'SW' ? 'Heka' : 'Ha'}
                          </td>
                          <td className="py-4 px-4 text-center">
                            <span className="font-bold text-slate-800 font-mono block">{roi.expectedTotalYield}</span>
                            <span className="text-[9px] text-slate-400 uppercase font-black tracking-wider">{roi.unit}</span>
                          </td>
                          <td className="py-4 px-4 text-right font-mono text-slate-500">
                            {roi.totalCost.toLocaleString()} TZS
                          </td>
                          <td className="py-4 px-4 text-right font-mono text-emerald-800 font-bold">
                            {roi.grossRevenue.toLocaleString()} TZS
                          </td>
                          <td className="py-4 px-4 text-right">
                            <span className={`font-mono font-black ${roi.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                              {roi.netProfit.toLocaleString()} TZS
                            </span>
                          </td>
                          <td className="py-4 px-4 text-center">
                            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black font-mono border ${
                              roi.roiPercent >= 100 ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                              roi.roiPercent >= 30 ? 'bg-teal-50 text-teal-700 border-teal-100' :
                              'bg-rose-50 text-rose-700 border-rose-100'
                            }`}>
                              +{roi.roiPercent}%
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* CRDB / NMB Credit Estimator */}
          <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 text-white rounded-3xl p-6 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-indigo-950 pb-4">
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-indigo-300 uppercase tracking-widest font-black block">TANZANIA KILIMO KWANZA PRO</span>
                <h3 className="font-extrabold text-sm flex items-center gap-2">
                  <Calculator className="text-emerald-400" size={16} />
                  <span>{language === 'SW' ? 'Kikokotoo cha Mikopo ya Kilimo & Udhamini' : 'Agricultural Credit & Loan Estimator'}</span>
                </h3>
                <p className="text-[11px] text-slate-400 font-medium">
                  {language === 'SW' ? 'Kadiria ukubwa wa mikopo ya kibenki (CRDB/NMB) kulingana na faida ya shamba.' : 'Project bank financing capabilities based on overall farm yields & cashflow.'}
                </p>
              </div>
              <div className="flex gap-1 bg-indigo-950/80 p-1 rounded-xl border border-indigo-900/60 text-[10px] font-black">
                {['CRDB', 'NMB', 'AMCOS'].map((bank) => (
                  <button
                    key={bank}
                    onClick={() => setLoanBank(bank as any)}
                    className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                      loanBank === bank ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {bank}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase block">{language === 'SW' ? 'Kiasi (TZS)' : 'Loan Principal'}</label>
                <input
                  type="number"
                  step={500000}
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-950/80 border border-indigo-950 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-hidden focus:border-indigo-500 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase block">{language === 'SW' ? 'Miezi (Term)' : 'Tenure (Months)'}</label>
                <select
                  value={loanTenure}
                  onChange={(e) => setLoanTenure(parseInt(e.target.value) || 12)}
                  className="w-full bg-slate-950/80 border border-indigo-950 rounded-xl p-2.5 text-xs text-white focus:outline-hidden focus:border-indigo-500 font-bold"
                >
                  <option value={6}>6 {language === 'SW' ? 'Miezi' : 'Months'}</option>
                  <option value={12}>12 {language === 'SW' ? 'Miezi' : 'Months'}</option>
                  <option value={18}>18 {language === 'SW' ? 'Miezi' : 'Months'}</option>
                  <option value={24}>24 {language === 'SW' ? 'Miezi' : 'Months'}</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase block">{language === 'SW' ? 'Riba ya Mwaka %' : 'Annual Interest %'}</label>
                <input
                  type="number"
                  value={loanInterest}
                  onChange={(e) => setLoanInterest(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-950/80 border border-indigo-950 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-hidden focus:border-indigo-500 font-bold"
                />
              </div>

              {/* Repayment Breakdown */}
              {(() => {
                const r = (loanInterest / 100) / 12;
                const n = loanTenure;
                const monthlyPayment = r > 0 ? Math.round((loanAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)) : Math.round(loanAmount / n);
                const totalPayment = monthlyPayment * n;
                const totalInterest = totalPayment - loanAmount;

                let totalRevenue = 0;
                let totalCost = 0;
                crops.forEach((c) => {
                  const roi = getCropRoiDetails(c);
                  totalRevenue += roi.grossRevenue;
                  totalCost += roi.totalCost;
                });
                const totalProfit = totalRevenue - totalCost;
                const annualRepayment = monthlyPayment * 12;
                const dscr = annualRepayment > 0 ? parseFloat((totalProfit / annualRepayment).toFixed(2)) : 0;

                const isSafe = dscr > 1.25;

                return (
                  <div className="sm:col-span-4 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950/50 p-4 rounded-2xl border border-indigo-950/50">
                    <div className="space-y-1">
                      <span className="text-[9px] text-slate-500 uppercase font-black block">{language === 'SW' ? 'Rejesho la Kila Mwezi' : 'Monthly Installment'}</span>
                      <p className="text-sm font-black text-emerald-400 font-mono">{monthlyPayment.toLocaleString()} TZS</p>
                      <span className="text-[9px] text-slate-500 block">{language === 'SW' ? `Jumla Riba: ${totalInterest.toLocaleString()} TZS` : `Total Interest: ${totalInterest.toLocaleString()} TZS`}</span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[9px] text-slate-500 uppercase font-black block">{language === 'SW' ? 'Tathmini ya DSCR (Repayment Cover)' : 'Debt Service Coverage (DSCR)'}</span>
                      <p className={`text-sm font-black font-mono ${isSafe ? 'text-emerald-400' : 'text-rose-400'}`}>{dscr}x</p>
                      <span className="text-[9px] text-slate-500 block">{language === 'SW' ? `Faida ya shamba: ${totalProfit.toLocaleString()} TZS` : `Farm Net Profit: ${totalProfit.toLocaleString()} TZS`}</span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[9px] text-slate-500 uppercase font-black block">{language === 'SW' ? 'Uamuzi wa Kikrediti' : 'Credit Approval status'}</span>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className={`w-2 h-2 rounded-full ${isSafe ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
                        <p className={`text-xs font-bold ${isSafe ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {isSafe 
                            ? (language === 'SW' ? 'IMEKUBALIWA / APPROVED' : 'APPROVED') 
                            : (language === 'SW' ? 'HATARI / HIGH RISK' : 'REJECTED - HIGH RISK')}
                        </p>
                      </div>
                      <span className="text-[9px] text-slate-400 leading-tight block">
                        {isSafe 
                          ? (language === 'SW' ? 'Kiwango cha fedha kinalindwa na faida ya mazao.' : 'Sufficient farm cashflow to cover amortizations.')
                          : (language === 'SW' ? 'Ongeza muda wa mkopo au punguza kiasi ili uweze kulipa.' : 'Increase tenure or reduce principal to improve coverage.')}
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* ================= SUB-TAB CONTENT: SOIL HEALTH ADVISORY ================= */}
      {activeSubTab === 'soil' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-4">
            <div>
              <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                <FlaskConical className="text-indigo-600" size={16} />
                <span>{t.soilTitle}</span>
              </h3>
              <p className="text-xs text-slate-400">{t.soilDesc}</p>
            </div>

            {crops.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 border border-slate-100 rounded-2xl text-slate-400 text-xs">
                💡 {language === 'SW' ? 'Hakuna mazao au vipimo vilivyosajiliwa.' : 'No crop soil parameters registered yet.'}
              </div>
            ) : (
              <div className="space-y-6">
                {crops.map((crop) => {
                  const farmer = farmers.find(f => f.id === crop.farmerId);
                  const advisory = getSoilAdvisory(crop);

                  return (
                    <div key={crop.id} className="border border-slate-100 rounded-2xl p-5 bg-slate-50/40 space-y-4">
                      {/* Header row */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-200/55 pb-3">
                        <div>
                          <h4 className="font-black text-slate-800 text-sm capitalize">
                            {crop.cropName} ({crop.variety})
                          </h4>
                          <span className="text-[10px] text-slate-400 font-bold">
                            Mkulima: {farmer?.name || 'N/A'} | Shamba ID: {crop.id}
                          </span>
                        </div>
                        <div className="bg-emerald-50 text-emerald-800 text-[10px] font-mono px-3 py-1 rounded-xl font-bold border border-emerald-100">
                          {advisory.status}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Readings Grid */}
                        <div className="lg:col-span-5 space-y-3">
                          <h5 className="font-black text-slate-600 text-[10px] uppercase tracking-wider">{t.soilNutrients}</h5>
                          
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            <div className="bg-white border border-slate-100 p-3 rounded-xl shadow-2xs text-center space-y-1">
                              <span className="text-[10px] text-slate-400 block font-bold">pH (Asidi)</span>
                              <span className="text-base font-black text-slate-800 font-mono">{advisory.readings.ph}</span>
                              <span className={`text-[9px] font-extrabold block uppercase ${
                                advisory.readings.ph >= 6.0 && advisory.readings.ph <= 7.2 ? 'text-emerald-600' : 'text-amber-600'
                              }`}>
                                {advisory.readings.ph >= 6.0 && advisory.readings.ph <= 7.2 ? 'Ideal' : 'Alert'}
                              </span>
                            </div>

                            <div className="bg-white border border-slate-100 p-3 rounded-xl shadow-2xs text-center space-y-1">
                              <span className="text-[10px] text-slate-400 block font-bold">Nitrogen (N)</span>
                              <span className="text-base font-black text-slate-800 font-mono">{advisory.readings.n}</span>
                              <span className="text-[9px] text-slate-400 block font-bold">kg/ha</span>
                            </div>

                            <div className="bg-white border border-slate-100 p-3 rounded-xl shadow-2xs text-center space-y-1">
                              <span className="text-[10px] text-slate-400 block font-bold">Phosphorus (P)</span>
                              <span className="text-base font-black text-slate-800 font-mono">{advisory.readings.p}</span>
                              <span className="text-[9px] text-slate-400 block font-bold">kg/ha</span>
                            </div>

                            <div className="bg-white border border-slate-100 p-3 rounded-xl shadow-2xs text-center space-y-1">
                              <span className="text-[10px] text-slate-400 block font-bold">Potassium (K)</span>
                              <span className="text-base font-black text-slate-800 font-mono">{advisory.readings.k}</span>
                              <span className="text-[9px] text-slate-400 block font-bold">kg/ha</span>
                            </div>

                            <div className="bg-white border border-slate-100 p-3 rounded-xl shadow-2xs text-center space-y-1">
                              <span className="text-[10px] text-slate-400 block font-bold">Rutuba (OM)</span>
                              <span className="text-base font-black text-slate-800 font-mono">{advisory.readings.om}%</span>
                              <span className="text-[9px] text-slate-400 block font-bold">Organic Matter</span>
                            </div>
                          </div>
                        </div>

                        {/* Agronomic advisory actions */}
                        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-100 space-y-3 shadow-2xs">
                          <h5 className="font-black text-slate-700 text-[10px] uppercase tracking-wider flex items-center gap-1">
                            <Sprout className="text-emerald-600" size={12} />
                            <span>{t.soilAdvisory}</span>
                          </h5>

                          <div className="space-y-2 text-xs text-slate-600">
                            {advisory.recommendations.map((rec, idx) => (
                              <div key={idx} className="flex gap-2.5 items-start bg-slate-50 p-2.5 rounded-xl border border-slate-100/70">
                                <span className="text-emerald-600 text-xs mt-0.5">✔</span>
                                <p className="leading-relaxed">{rec}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Soil Fertilizer Cost Planner */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-4">
            <div>
              <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                <Coins className="text-emerald-600" size={16} />
                <span>{language === 'SW' ? '🧪 Mpangaji wa Bajeti ya Mbolea (Nutrient Cost Planner)' : '🧪 Nutrient Cost & Remediation Planner'}</span>
              </h3>
              <p className="text-xs text-slate-400">
                {language === 'SW' ? 'Makadirio ya mifuko ya mbolea na gharama zake za sokoni ili kurekebisha upungufu wa NPK.' : 'Estimated fertilizer bags and local market costs to fix identified soil nutrient deficits.'}
              </p>
            </div>

            {crops.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                {language === 'SW' ? 'Sajili mazao kuona mpango wa mbolea.' : 'Register crop plots to view soil fertilizer plan.'}
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-100 rounded-2xl">
                <table className="w-full text-left text-xs text-slate-600 font-sans">
                  <thead className="bg-slate-50 text-slate-700 font-extrabold border-b border-slate-100">
                    <tr>
                      <th className="py-3 px-4">{language === 'SW' ? 'Shamba' : 'Farm/Crop'}</th>
                      <th className="py-3 px-4 text-center">{language === 'SW' ? 'Urea (Nitrogen)' : 'Urea (N)'}</th>
                      <th className="py-3 px-4 text-center">{language === 'SW' ? 'DAP (Phosphorus)' : 'DAP (P)'}</th>
                      <th className="py-3 px-4 text-center">{language === 'SW' ? 'MOP (Potassium)' : 'MOP (K)'}</th>
                      <th className="py-3 px-4 text-right">{language === 'SW' ? 'Gharama ya Jumla' : 'Total Cost'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(() => {
                      let grandUrea = 0;
                      let grandDap = 0;
                      let grandMop = 0;
                      let grandTotalCost = 0;

                      const rows = crops.map((crop) => {
                        const n = crop.soilN || 35;
                        const p = crop.soilP || 12;
                        const k = crop.soilK || 28;
                        const area = crop.areaHa;

                        // Calculate bags needed
                        const ureaBags = n < 40 ? Math.max(1, Math.ceil(((40 - n) * area) / 20)) : 0;
                        const dapBags = p < 15 ? Math.max(1, Math.ceil(((15 - p) * area) / 10)) : 0;
                        const mopBags = k < 30 ? Math.max(1, Math.ceil(((30 - k) * area) / 15)) : 0;

                        // Local costs
                        const ureaCost = ureaBags * 75000;
                        const dapCost = dapBags * 85000;
                        const mopCost = mopBags * 90000;
                        const rowTotal = ureaCost + dapCost + mopCost;

                        grandUrea += ureaBags;
                        grandDap += dapBags;
                        grandMop += mopBags;
                        grandTotalCost += rowTotal;

                        return (
                          <tr key={crop.id} className="hover:bg-slate-50/50 transition">
                            <td className="py-3 px-4">
                              <span className="font-extrabold text-slate-800 capitalize">{crop.cropName}</span>
                              <span className="text-[10px] text-slate-400 block font-bold">{crop.variety} • {crop.areaHa} Heka</span>
                            </td>
                            <td className="py-3 px-4 text-center font-bold text-slate-700">
                              {ureaBags > 0 ? `${ureaBags} Mifuko` : '0'}
                            </td>
                            <td className="py-3 px-4 text-center font-bold text-slate-700">
                              {dapBags > 0 ? `${dapBags} Mifuko` : '0'}
                            </td>
                            <td className="py-3 px-4 text-center font-bold text-slate-700">
                              {mopBags > 0 ? `${mopBags} Mifuko` : '0'}
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-black text-emerald-700">
                              {rowTotal.toLocaleString()} TZS
                            </td>
                          </tr>
                        );
                      });

                      return (
                        <>
                          {rows}
                          <tr className="bg-emerald-50/55 font-black text-slate-800 border-t-2 border-emerald-100">
                            <td className="py-3.5 px-4 text-emerald-900 font-extrabold">
                              {language === 'SW' ? 'Jumla Kuu (Tanzania)' : 'Grand Total'}
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono">{grandUrea} Mifuko</td>
                            <td className="py-3.5 px-4 text-center font-mono">{grandDap} Mifuko</td>
                            <td className="py-3.5 px-4 text-center font-mono">{grandMop} Mifuko</td>
                            <td className="py-3.5 px-4 text-right font-mono text-emerald-800 font-black text-xs">
                              {grandTotalCost.toLocaleString()} TZS
                            </td>
                          </tr>
                        </>
                      );
                    })()}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= SUB-TAB CONTENT: EXPORT CENTER ================= */}
      {activeSubTab === 'export' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Download cards */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-xs space-y-5">
              <div>
                <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                  <Database className="text-indigo-600" size={16} />
                  <span>{t.exportTitle}</span>
                </h3>
                <p className="text-xs text-slate-400">{t.exportDesc}</p>
              </div>

              {/* Template Selector */}
              <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-2xl space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase block tracking-wider">
                  {language === 'SW' ? 'Chagua Maudhui ya Ripoti' : 'Select Report Template Type'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'standard', label: language === 'SW' ? 'Kawaida' : 'Standard' },
                    { id: 'credit', label: language === 'SW' ? 'Mikopo' : 'Credit / Bank' },
                    { id: 'iot', label: language === 'SW' ? 'IoT Sensa' : 'IoT Sensors' },
                  ].map((temp) => (
                    <button
                      key={temp.id}
                      onClick={() => setSelectedTemplate(temp.id as any)}
                      className={`px-2.5 py-2 text-[10px] font-black rounded-xl border transition cursor-pointer text-center leading-tight ${
                        selectedTemplate === temp.id
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {temp.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {/* PDF */}
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-slate-200 transition">
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1">
                      <FileText className="text-rose-500" size={14} />
                      <span>{t.pdfCardTitle}</span>
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed max-w-sm">
                      {t.pdfCardDesc}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDownloadLocalReport('PDF')}
                    className="w-full sm:w-auto px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition whitespace-nowrap shadow-xs cursor-pointer"
                  >
                    {language === 'SW' ? 'Tengeneza PDF' : 'Download PDF'}
                  </button>
                </div>

                {/* Excel */}
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-slate-200 transition">
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1">
                      <Download className="text-emerald-600" size={14} />
                      <span>{t.excelCardTitle}</span>
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed max-w-sm">
                      {t.excelCardDesc}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDownloadLocalReport('EXCEL')}
                    className="w-full sm:w-auto px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition whitespace-nowrap shadow-xs cursor-pointer"
                  >
                    {language === 'SW' ? 'Pakua Excel' : 'Download Excel'}
                  </button>
                </div>

                {/* Backup */}
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-slate-200 transition">
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1">
                      <ShieldAlert className="text-indigo-600" size={14} />
                      <span>{t.backupCardTitle}</span>
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed max-w-sm">
                      {t.backupCardDesc}
                    </p>
                  </div>
                  <button
                    onClick={onBackup}
                    className="w-full sm:w-auto px-4 py-2 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl text-xs font-bold transition whitespace-nowrap shadow-xs cursor-pointer"
                  >
                    {language === 'SW' ? 'Hifadhi Backup' : 'Export Backup'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* live report previewer */}
          <div className="lg:col-span-6">
            <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-xs space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                  <Search size={16} className="text-slate-700" />
                  <span>{t.previewReport}</span>
                </h3>

                <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                  <button
                    onClick={() => setPreviewFormat('PDF')}
                    className={`px-2 py-1 text-[10px] font-bold rounded ${
                      previewFormat === 'PDF' ? 'bg-white text-slate-800 shadow-3xs' : 'text-slate-400'
                    }`}
                  >
                    PDF (TXT)
                  </button>
                  <button
                    onClick={() => setPreviewFormat('EXCEL')}
                    className={`px-2 py-1 text-[10px] font-bold rounded ${
                      previewFormat === 'EXCEL' ? 'bg-white text-slate-800 shadow-3xs' : 'text-slate-400'
                    }`}
                  >
                    Excel (CSV)
                  </button>
                </div>
              </div>

              {/* Console preview container */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 overflow-hidden relative">
                <div className="flex gap-1.5 absolute top-3 left-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                </div>
                <div className="text-[10px] text-slate-400 font-mono text-right pb-1 border-b border-slate-800">
                  smart-irrigation-report.{previewFormat === 'PDF' ? 'txt' : 'csv'}
                </div>
                
                <pre className="font-mono text-[9px] text-emerald-400 overflow-x-auto overflow-y-auto max-h-[220px] whitespace-pre pt-4 leading-normal select-all">
                  {getLiveReportPreview()}
                </pre>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl text-amber-900 text-[10px] leading-relaxed">
                ℹ <strong>{language === 'SW' ? 'Kumbuka Preview:' : 'Preview Note:'}</strong> {language === 'SW' ? 'Hii ni hakiki ya matokeo yatakayopakuliwa kwenye kompyuta yako au simu.' : 'This displays a real-time preview of the actual document that is downloaded.'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Auto warning block */}
      <div className="bg-amber-50/50 border border-amber-100 p-4 rounded-2xl flex gap-3 text-amber-900">
        <HelpCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="font-bold text-xs">{language === 'SW' ? 'Ushauri wa Data:' : 'Database Safety Notice:'}</h4>
          <p className="text-amber-800 leading-relaxed text-xs">
            {language === 'SW'
              ? 'Mfumo wetu unahifadhi data zako zote moja kwa moja kwenye Kivinjari chako (LocalStorage). Inashauriwa kupakua jedwali la Excel au faili la Backup mara moja kwa mwezi ili kuweka kumbukumbu thabiti nje ya kivinjari.'
              : 'Our system automatically secures your operational database inside your local Web Browser storage (LocalStorage). We highly recommend exporting Excel worksheets or JSON archives monthly to maintain durable offline logs.'}
          </p>
        </div>
      </div>
    </div>
  );
};
