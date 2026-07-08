import React, { useState, useEffect, useRef } from 'react';
import { 
  Map as MapIcon, 
  CheckCircle2, 
  AlertCircle, 
  Droplets, 
  Info, 
  RefreshCw, 
  Compass, 
  Plus, 
  Minus, 
  Layers, 
  Eye, 
  Activity, 
  Check, 
  Trash2, 
  MapPin, 
  Crosshair, 
  CloudRain, 
  Sun, 
  Wind, 
  Navigation,
  Sparkles,
  Zap,
  Search,
  Maximize2,
  Minimize2,
  Calendar,
  User,
  ExternalLink,
  Sliders,
  Ruler
} from 'lucide-react';
import { Crop, Farmer } from '../types';

// Interface for National Farm Regions
interface TanzaniaRegion {
  id: string;
  nameSW: string;
  nameEN: string;
  center: { x: number; y: number }; // Relative coordinates on our 600x500 Tanzania SVG map
  path: string; // Simplified geometric outline path for Tanzania administrative regions
  soilSW: string;
  soilEN: string;
  avgMoisture: number;
}

// Interface for local cadastral farm zones
interface FarmZone {
  id: number;
  cropId?: number;
  nameSW: string;
  nameEN: string;
  cropSW: string;
  cropEN: string;
  moisture: number;
  status: 'optimal' | 'warning' | 'dry';
  sizeSW: string;
  sizeEN: string;
  valves: boolean;
  coords: string; // Polygon points in scale 0-100 (e.g. "10,10 90,15 85,85 20,90")
  farmerName: string;
  soilType: string;
  waterSource: string;
  gps: string;
  irrigationMethod: string;
  perimeterMeters?: number;
  areaAcres?: number;
  regionSW: string;
  regionEN: string;
}

const TANZANIA_REGIONS_DATA: TanzaniaRegion[] = [
  { 
    id: "morogoro", 
    nameSW: "Morogoro", 
    nameEN: "Morogoro", 
    center: { x: 380, y: 260 },
    path: "M 330 200 L 400 200 L 420 250 L 400 320 L 350 320 L 310 260 Z",
    soilSW: "Udongo wa Tifutifu wenye Rutuba",
    soilEN: "Rich Loamy Fertile Soil",
    avgMoisture: 65
  },
  { 
    id: "dodoma", 
    nameSW: "Dodoma", 
    nameEN: "Dodoma", 
    center: { x: 280, y: 220 },
    path: "M 250 170 L 330 170 L 330 250 L 250 250 Z",
    soilSW: "Udongo wa Kichanga na Kijivu",
    soilEN: "Sandy Gray Semi-Arid Soil",
    avgMoisture: 42
  },
  { 
    id: "mbeya", 
    nameSW: "Mbeya", 
    nameEN: "Mbeya", 
    center: { x: 220, y: 340 },
    path: "M 180 300 L 260 290 L 280 360 L 200 380 Z",
    soilSW: "Udongo wa Kivu wenye Asili ya Volkano",
    soilEN: "Volcanic Ash-rich clayey soil",
    avgMoisture: 70
  },
  { 
    id: "kaskazini", 
    nameSW: "Arusha & Kilimanjaro", 
    nameEN: "Arusha & Kilimanjaro", 
    center: { x: 350, y: 110 },
    path: "M 280 80 L 420 110 L 400 160 L 310 160 Z",
    soilSW: "Udongo Mwekundu wa Volkano",
    soilEN: "Volcanic Red Clay Soil",
    avgMoisture: 58
  },
  { 
    id: "ziwa", 
    nameSW: "Mwanza & Kanda ya Ziwa", 
    nameEN: "Mwanza & Lake Zone", 
    center: { x: 170, y: 90 },
    path: "M 100 60 L 230 60 L 250 130 L 120 130 Z",
    soilSW: "Udongo wa Mfinyanzi mweusi (Mbuga)",
    soilEN: "Black Cotton Clay Soil (Mbuga)",
    avgMoisture: 61
  },
  { 
    id: "magharibi", 
    nameSW: "Kigoma & Tabora", 
    nameEN: "Kigoma & Tabora", 
    center: { x: 120, y: 210 },
    path: "M 60 130 L 180 130 L 200 240 L 80 240 Z",
    soilSW: "Udongo wa Kichanga-Mfinyanzi",
    soilEN: "Sandy-Clay Loam Soil",
    avgMoisture: 52
  },
  { 
    id: "kusini", 
    nameSW: "Mtwara & Lindi", 
    nameEN: "Mtwara & Lindi", 
    center: { x: 480, y: 380 },
    path: "M 410 320 L 530 330 L 520 420 L 420 410 Z",
    soilSW: "Udongo wa Kichanga na Humus",
    soilEN: "Sandy Humic Coastal Soil",
    avgMoisture: 48
  }
];

const INITIAL_ZONES: FarmZone[] = [
  { 
    id: 1, 
    nameSW: "Morogoro Mashariki (Mhenda)", 
    nameEN: "Morogoro East (Mhenda)", 
    cropSW: "🌽 Mahindi", 
    cropEN: "🌽 Maize", 
    moisture: 68, 
    status: "optimal", 
    sizeSW: "1.5 Ekari", 
    sizeEN: "1.5 Acres", 
    valves: false, 
    coords: "10,10 90,15 85,55 20,50", 
    farmerName: "Rajabu", 
    soilType: "Tifutifu (Loamy)", 
    waterSource: "Mto (River)", 
    gps: "-6.827, 37.659", 
    irrigationMethod: "Drip", 
    perimeterMeters: 450, 
    areaAcres: 1.5,
    regionSW: "Morogoro",
    regionEN: "Morogoro"
  },
  { 
    id: 2, 
    nameSW: "Dodoma Mundemu Kaskazini", 
    nameEN: "Dodoma Mundemu North", 
    cropSW: "🍅 Nyanya", 
    cropEN: "🍅 Tomatoes", 
    moisture: 35, 
    status: "dry", 
    sizeSW: "2.0 Ekari", 
    sizeEN: "2.0 Acres", 
    valves: true, 
    coords: "5,58 95,55 80,95 15,90", 
    farmerName: "Fatuma", 
    soilType: "Mchanga (Sandy)", 
    waterSource: "Kisima (Borehole)", 
    gps: "-5.845, 35.512", 
    irrigationMethod: "Drip", 
    perimeterMeters: 580, 
    areaAcres: 2.0,
    regionSW: "Dodoma",
    regionEN: "Dodoma"
  },
  { 
    id: 3, 
    nameSW: "Mbeya Rujewa Kusini", 
    nameEN: "Mbeya Rujewa South", 
    cropSW: "🌾 Mpunga", 
    cropEN: "🌾 Rice Paddy", 
    moisture: 72, 
    status: "optimal", 
    sizeSW: "3.0 Ekari", 
    sizeEN: "3.0 Acres", 
    valves: false, 
    coords: "45,10 92,8 88,48 48,45", 
    farmerName: "Joseph", 
    soilType: "Mfinyanzi (Clayey)", 
    waterSource: "Bwawa (Dam)", 
    gps: "-8.814, 34.331", 
    irrigationMethod: "Flood", 
    perimeterMeters: 620, 
    areaAcres: 3.0,
    regionSW: "Mbeya",
    regionEN: "Mbeya"
  }
];

export const FarmMap: React.FC<{ language?: 'SW' | 'EN'; crops?: Crop[]; farmers?: Farmer[] }> = ({ 
  language = 'SW', 
  crops = [], 
  farmers = [] 
}) => {
  // Navigation & Hierarchy states
  const [viewLevel, setViewLevel] = useState<'kitaifa' | 'kitalu'>('kitaifa');
  const [selectedRegionId, setSelectedRegionId] = useState<string>("morogoro");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showRegionsOverlay, setShowRegionsOverlay] = useState<boolean>(true);

  // Core Data States
  const [zones, setZones] = useState<FarmZone[]>(INITIAL_ZONES);
  const [activeZone, setActiveZone] = useState<FarmZone>(INITIAL_ZONES[0]);
  const [mapStyle, setMapStyle] = useState<'satellite' | 'terrain' | 'road'>('satellite');
  const [overlay, setOverlay] = useState<'moisture' | 'crop' | 'ndvi' | 'weather'>('moisture');
  const [zoom, setZoom] = useState<number>(14);
  const [valveStates, setValveStates] = useState<Record<number, boolean>>({});
  
  // Custom Boundary Drawer states
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [drawPoints, setDrawPoints] = useState<{ x: number; y: number }[]>([]);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [newFarmModal, setNewFarmModal] = useState<boolean>(false);

  // Ruler / Cadastral Measurement tool states
  const [isRulerActive, setIsRulerActive] = useState<boolean>(false);
  const [rulerPoints, setRulerPoints] = useState<{ x: number; y: number }[]>([]);
  
  // Weather metrics
  const [weatherMetrics, setWeatherMetrics] = useState({
    temp: "28.5°C",
    humidity: "64%",
    wind: "16 km/h SE",
    rainChance: "15%",
    clouds: 40
  });

  // Drone AI Analysis States
  const [droneRunning, setDroneRunning] = useState<boolean>(false);
  const [droneProgress, setDroneProgress] = useState<number>(0);
  const [droneReport, setDroneReport] = useState<any | null>(null);

  // New boundary parameters
  const [newFarmName, setNewFarmName] = useState<string>('');
  const [newFarmCrop, setNewFarmCrop] = useState<string>('🌽 Mahindi');
  const [newFarmFarmer, setNewFarmFarmer] = useState<string>('');
  const [newFarmSoil, setNewFarmSoil] = useState<string>('Tifutifu (Loamy)');
  const [newFarmWater, setNewFarmWater] = useState<string>('Mto (River)');
  const [newFarmIrrigation, setNewFarmIrrigation] = useState<string>('Drip');
  const [newFarmRegion, setNewFarmRegion] = useState<string>('morogoro');

  const svgRef = useRef<SVGSVGElement | null>(null);

  // Sync database crops into our map zones
  useEffect(() => {
    if (crops && crops.length > 0) {
      const dbZones: FarmZone[] = crops.map((c, index) => {
        const farmer = farmers.find(f => f.id === c.farmerId);
        const ownerName = farmer ? farmer.name : (language === 'SW' ? "Mkulima" : "Farmer");
        
        const cropLower = c.cropName.toLowerCase();
        const cropIcon = cropLower.includes('mahindi') ? '🌽' : 
                         cropLower.includes('nyanya') ? '🍅' : 
                         cropLower.includes('mpunga') ? '🌾' : 
                         cropLower.includes('vitunguu') ? '🧅' : 
                         cropLower.includes('parachichi') ? '🥑' : '🌱';
        
        const moistureValue = c.moisture ?? 55;
        const threshold = c.moistureThreshold ?? 40;
        
        let status: 'optimal' | 'warning' | 'dry' = 'optimal';
        if (moistureValue < threshold) {
          status = 'dry';
        } else if (moistureValue < threshold + 10) {
          status = 'warning';
        }

        // Distribute local cadastral grids nicely
        const layouts = [
          "15,15 45,12 40,55 18,48",
          "55,12 92,18 85,52 58,45",
          "12,55 48,50 45,95 15,90",
          "52,55 95,50 88,95 50,90",
          "30,30 70,25 75,75 25,70"
        ];
        const layoutCoords = layouts[index % layouts.length];
        
        // Match region ID or default
        const regName = c.region || "Morogoro";
        const regLower = regName.toLowerCase();
        let mappedRegId = "morogoro";
        if (regLower.includes("dodo")) mappedRegId = "dodoma";
        else if (regLower.includes("mbey")) mappedRegId = "mbeya";
        else if (regLower.includes("arush") || regLower.includes("kili")) mappedRegId = "kaskazini";
        else if (regLower.includes("mwan") || regLower.includes("ziwa")) mappedRegId = "ziwa";
        else if (regLower.includes("kigo") || regLower.includes("tabo")) mappedRegId = "magharibi";
        else if (regLower.includes("mtwa") || regLower.includes("lind")) mappedRegId = "kusini";

        return {
          id: index + 100,
          cropId: c.id,
          nameSW: `${c.region || 'Morogoro'} (${c.village || c.district || 'Shamba'})`,
          nameEN: `${c.region || 'Morogoro'} (${c.village || c.district || 'Plot'})`,
          cropSW: `${cropIcon} ${c.cropName} (${c.variety})`,
          cropEN: `${cropIcon} ${c.cropName} (${c.variety})`,
          moisture: moistureValue,
          status,
          sizeSW: `${c.areaHa || 1.8} Heka`,
          sizeEN: `${c.areaHa || 1.8} Acres`,
          valves: valveStates[c.id] ?? (moistureValue < threshold),
          coords: layoutCoords,
          farmerName: ownerName,
          soilType: c.soilType || (language === 'SW' ? 'Tifutifu' : 'Loamy'),
          waterSource: c.waterSource || (language === 'SW' ? 'Mto' : 'River'),
          gps: `${c.latitude?.toFixed(4) || '-6.82'}, ${c.longitude?.toFixed(4) || '37.65'}`,
          irrigationMethod: c.irrigationMethod || 'Drip',
          perimeterMeters: Math.round((c.areaHa || 1.8) * 230 + 80),
          areaAcres: Number((c.areaHa || 1.8).toFixed(1)),
          regionSW: regName,
          regionEN: regName
        };
      });

      setZones([...INITIAL_ZONES, ...dbZones]);
    }
  }, [crops, farmers, language, valveStates]);

  // Handle map style changes or simulate loading
  const handleMapStyleChange = (style: 'satellite' | 'terrain' | 'road') => {
    setMapStyle(style);
  };

  // Zoom to level 2 detailed plot cadastral survey
  const zoomIntoKitalu = (zone: FarmZone) => {
    setActiveZone(zone);
    setViewLevel('kitalu');
    setDroneReport(null);
    setRulerPoints([]);
    setIsRulerActive(false);
  };

  // Switch back to Level 1 National Map of Tanzania
  const resetToNational = () => {
    setViewLevel('kitaifa');
    setRulerPoints([]);
    setIsRulerActive(false);
  };

  // Filter zones by search bar or selected region
  const filteredZones = zones.filter(z => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = 
      z.nameSW.toLowerCase().includes(query) ||
      z.nameEN.toLowerCase().includes(query) ||
      z.farmerName.toLowerCase().includes(query) ||
      z.cropSW.toLowerCase().includes(query);

    if (viewLevel === 'kitaifa') {
      // In national view, we filter by clicked region too
      const regObj = TANZANIA_REGIONS_DATA.find(r => r.id === selectedRegionId);
      if (!regObj) return matchesSearch;
      
      const regionNameSW = regObj.nameSW.toLowerCase();
      const regionNameEN = regObj.nameEN.toLowerCase();
      
      const inSelectedRegion = 
        z.regionSW.toLowerCase().includes(regionNameSW) || 
        z.regionEN.toLowerCase().includes(regionNameEN) ||
        (selectedRegionId === "morogoro" && z.regionSW.toLowerCase().includes("moro")) ||
        (selectedRegionId === "dodoma" && z.regionSW.toLowerCase().includes("dodo")) ||
        (selectedRegionId === "mbeya" && z.regionSW.toLowerCase().includes("mbey")) ||
        (selectedRegionId === "kaskazini" && (z.regionSW.toLowerCase().includes("arush") || z.regionSW.toLowerCase().includes("kili"))) ||
        (selectedRegionId === "ziwa" && (z.regionSW.toLowerCase().includes("mwan") || z.regionSW.toLowerCase().includes("mara"))) ||
        (selectedRegionId === "magharibi" && (z.regionSW.toLowerCase().includes("kigo") || z.regionSW.toLowerCase().includes("tabo"))) ||
        (selectedRegionId === "kusini" && (z.regionSW.toLowerCase().includes("mtwa") || z.regionSW.toLowerCase().includes("lind")));

      return matchesSearch && inSelectedRegion;
    }
    
    return matchesSearch;
  });

  // Toggle irrigation valves (with soundless visual state updates)
  const toggleValve = (zone: FarmZone) => {
    const idToToggle = zone.cropId || zone.id;
    const nextState = !zone.valves;
    
    setValveStates(prev => ({ ...prev, [idToToggle]: nextState }));

    setZones(prev => prev.map(z => {
      const zId = z.cropId || z.id;
      if (zId === idToToggle) return { ...z, valves: nextState };
      return z;
    }));

    setActiveZone(prev => {
      const prevId = prev.cropId || prev.id;
      if (prevId === idToToggle) return { ...prev, valves: nextState };
      return prev;
    });
  };

  // Convert click to local drawing coordinate points
  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);

    if (isDrawing) {
      setDrawPoints([...drawPoints, { x, y }]);
    } else if (isRulerActive) {
      if (rulerPoints.length >= 2) {
        setRulerPoints([{ x, y }]);
      } else {
        setRulerPoints([...rulerPoints, { x, y }]);
      }
    }
  };

  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setCursorPos({ x, y });
  };

  // Cancel Drawing mode
  const cancelDrawing = () => {
    setIsDrawing(false);
    setDrawPoints([]);
  };

  const openNewFarmForm = () => {
    if (drawPoints.length < 3) return;
    setNewFarmModal(true);
  };

  // Save Drawn Polygon Boundary
  const saveDrawnFarm = () => {
    if (!newFarmName || drawPoints.length < 3) return;

    const coordsStr = drawPoints.map(p => `${p.x},${p.y}`).join(' ');
    const calculatedAcres = Number((drawPoints.length * 0.45).toFixed(1));
    const calculatedPerimeter = drawPoints.length * 110;
    
    const matchedRegionObj = TANZANIA_REGIONS_DATA.find(r => r.id === newFarmRegion);
    const regName = matchedRegionObj ? matchedRegionObj.nameSW : "Morogoro";

    const newZone: FarmZone = {
      id: Date.now(),
      nameSW: newFarmName,
      nameEN: newFarmName,
      cropSW: newFarmCrop,
      cropEN: newFarmCrop,
      moisture: 78,
      status: 'optimal',
      sizeSW: `${calculatedAcres} Ekari`,
      sizeEN: `${calculatedAcres} Acres`,
      valves: false,
      coords: coordsStr,
      farmerName: newFarmFarmer || (language === 'SW' ? "Mkulima Mgeni" : "Guest Farmer"),
      soilType: newFarmSoil,
      waterSource: newFarmWater,
      gps: `-6.${Math.floor(Math.random() * 9000 + 1000)}, 37.${Math.floor(Math.random() * 9000 + 1000)}`,
      irrigationMethod: newFarmIrrigation,
      perimeterMeters: calculatedPerimeter,
      areaAcres: calculatedAcres,
      regionSW: regName,
      regionEN: regName
    };

    const nextZones = [...zones, newZone];
    setZones(nextZones);
    setActiveZone(newZone);
    setIsDrawing(false);
    setDrawPoints([]);
    setNewFarmModal(false);
    setNewFarmName('');
  };

  // Delete active zone
  const deleteZone = (zoneId: number) => {
    const updated = zones.filter(z => z.id !== zoneId);
    setZones(updated);
    if (updated.length > 0) {
      setActiveZone(updated[0]);
    }
  };

  // AI Sentinel Drone Scanner
  const startDroneAnalysis = () => {
    setDroneRunning(true);
    setDroneProgress(0);
    setDroneReport(null);
    
    const interval = setInterval(() => {
      setDroneProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setDroneRunning(false);
          setDroneReport({
            chlorophyll: (88 + Math.random() * 10).toFixed(1) + "% RGB Intensity",
            nitrogen: Math.random() > 0.4 ? "Optimal (Thabiti)" : "Normal (Inaridhisha)",
            ndviValue: (0.72 + Math.random() * 0.18).toFixed(2),
            soilTemp: (24 + Math.random() * 4).toFixed(1) + " °C",
            weedInfest: (1 + Math.random() * 5).toFixed(1) + "%",
            forecastYield: (1.8 + Math.random() * 1.5).toFixed(1) + " Tani/Heka"
          });
          return 100;
        }
        return prev + 10;
      });
    }, 180);
  };

  // Calculate Ruler Distance
  const calculateRulerDistance = () => {
    if (rulerPoints.length < 2) return 0;
    const [p1, p2] = rulerPoints;
    const dx = p1.x - p2.x;
    const dy = p1.y - p2.y;
    // Map relative coordinate percentage to real field scale (e.g. 5 meters per 1% point)
    return Math.round(Math.sqrt(dx*dx + dy*dy) * 4.8);
  };

  return (
    <div className="space-y-6" id="tanzania-gis-root">
      
      {/* SECTION TOP HEADER WITH BILINGUAL METADATA */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        {/* Abstract background graphics to make it look like GIS Dashboard / Google Maps */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px] opacity-10"></div>
        <div className="absolute right-0 bottom-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 flex flex-wrap justify-between items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-emerald-500 text-slate-900 text-[10px] font-black uppercase rounded-full">
                🗺️ GIS National Registry
              </span>
              <span className="text-[10px] text-emerald-200 font-mono">v4.2 Active</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              {language === 'SW' ? 'Mfumo wa GIS: Ramani Kuu ya Tanzania' : 'GIS Hub: Tanzania National Land & Farm Map'}
            </h2>
            <p className="text-emerald-100 text-xs sm:text-sm max-w-2xl font-medium leading-relaxed">
              {language === 'SW'
                ? 'Kagua mashamba yote yaliyopo nchini Tanzania, chora mipaka mipya ya viwanja kwenye satelaiti ya Google Map, fuatilia unyevu wa udongo na urushe Droni ya AI kupima afya ya uoto (NDVI).'
                : 'Query agrarian properties plotted across Tanzania, sketch geofenced cadastral boundaries on Google Map viewports, and launch multi-spectral drone diagnostics.'}
            </p>
          </div>

          {/* Quick Stats Banner */}
          <div className="bg-slate-900/50 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex gap-4 text-center">
            <div className="px-1">
              <span className="block text-[10px] text-emerald-300 font-bold uppercase">{language === 'SW' ? 'Mashamba' : 'Total Plots'}</span>
              <span className="text-xl font-black font-mono text-white">{zones.length}</span>
            </div>
            <div className="w-px bg-white/10"></div>
            <div className="px-1">
              <span className="block text-[10px] text-emerald-300 font-bold uppercase">{language === 'SW' ? 'Mikoa Zenye Vifaa' : 'Regions Plotted'}</span>
              <span className="text-xl font-black font-mono text-white">7</span>
            </div>
            <div className="w-px bg-white/10"></div>
            <div className="px-1">
              <span className="block text-[10px] text-emerald-300 font-bold uppercase">NDVI Avg</span>
              <span className="text-xl font-black font-mono text-emerald-400">0.78</span>
            </div>
          </div>
        </div>
      </div>

      {/* SEARCH & MAP NAVIGATION CONTROLS BAR */}
      <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-xs flex flex-wrap items-center justify-between gap-4">
        
        {/* Toggle Levels: National Map vs Plot Survey */}
        <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-700">
          <button
            onClick={resetToNational}
            className={`px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${viewLevel === 'kitaifa' ? 'bg-white text-emerald-800 shadow-xs' : 'hover:text-slate-900'}`}
          >
            <MapIcon size={14} className={viewLevel === 'kitaifa' ? 'text-emerald-600' : ''} />
            <span>{language === 'SW' ? 'Ramani ya Kitaifa (Tanzania)' : 'National Map (Tanzania)'}</span>
          </button>
          <button
            onClick={() => setViewLevel('kitalu')}
            className={`px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${viewLevel === 'kitalu' ? 'bg-white text-emerald-800 shadow-xs' : 'hover:text-slate-900'}`}
          >
            <Sliders size={14} className={viewLevel === 'kitalu' ? 'text-emerald-600' : ''} />
            <span>{language === 'SW' ? 'Mipaka ya Kitalu (Survey Grid)' : 'Detailed Cadastral Grid'}</span>
          </button>
        </div>

        {/* Google Map search bar */}
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
            <Search size={15} />
          </div>
          <input
            type="text"
            placeholder={
              language === 'SW' 
                ? 'Tafuta mkoa, jina la mkulima au zao (mf: Morogoro, Rajabu)...' 
                : 'Search region, farmer or crop (e.g. Dodoma, Nyanya)...'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500 focus:bg-white text-slate-800"
          />
        </div>

        {/* Ruler Tool (Cadastral distance) */}
        {viewLevel === 'kitalu' && (
          <button
            onClick={() => {
              setIsRulerActive(!isRulerActive);
              setRulerPoints([]);
            }}
            className={`px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer ${
              isRulerActive 
                ? 'bg-blue-50 border-blue-200 text-blue-700 font-extrabold' 
                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600'
            }`}
          >
            <Ruler size={14} />
            <span>{language === 'SW' ? 'Kipimo cha Rula' : 'Ruler Tool'}</span>
            {isRulerActive && <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-ping"></span>}
          </button>
        )}

        {/* Boundary drawing action button */}
        <div className="flex items-center gap-2">
          {viewLevel === 'kitalu' && (
            <>
              {!isDrawing ? (
                <button
                  onClick={() => {
                    setIsDrawing(true);
                    setDrawPoints([]);
                  }}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus size={15} />
                  <span>{language === 'SW' ? 'Chora Mipaka' : 'Draw Boundary'}</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 bg-slate-900 text-white p-1 rounded-xl border border-slate-700">
                  <span className="text-[10px] px-2.5 font-extrabold text-amber-400 animate-pulse">
                    📍 {language === 'SW' ? `Pointi (${drawPoints.length})` : `Nodes (${drawPoints.length})`}
                  </span>
                  <button
                    onClick={openNewFarmForm}
                    disabled={drawPoints.length < 3}
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-bold disabled:opacity-50 cursor-pointer"
                  >
                    {language === 'SW' ? 'Kamilisha' : 'Save Shape'}
                  </button>
                  <button
                    onClick={cancelDrawing}
                    className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-[10px] font-bold cursor-pointer"
                  >
                    {language === 'SW' ? 'Ghairi' : 'Cancel'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

      </div>

      {/* TWO WORKSPACE MODES: TANZANIA NATIONAL MAP VS DETAILED CADASTRAL GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* THE INTERACTIVE MAP HUD (8 COLS) */}
        <div className="lg:col-span-8 bg-slate-900 border-2 border-slate-950 rounded-2xl p-4 shadow-xl relative overflow-hidden min-h-[490px] flex flex-col justify-between">
          
          {/* MAP WATERMARK & SATELLITE STATS */}
          <div className="absolute top-16 left-4 z-10 pointer-events-none bg-slate-950/80 backdrop-blur-md p-3 rounded-xl border border-slate-800 text-[10px] font-mono font-medium text-slate-400 space-y-1">
            <p className="text-emerald-400 font-bold flex items-center gap-1">
              <Compass size={11} className="animate-spin-slow text-emerald-400" />
              <span>{viewLevel === 'kitaifa' ? 'TANZANIA GIS HARVEST ENGINE' : 'SATELLITE: SENTINEL-2 SURVEY'}</span>
            </p>
            <p>
              {viewLevel === 'kitaifa' 
                ? 'Scale: 1 : 2,500,000' 
                : `Scale: 1 : 500 | GPS: ${activeZone.gps}`}
            </p>
            <p>GIS Mode: {mapStyle.toUpperCase()}</p>
            {isRulerActive && rulerPoints.length > 0 && (
              <p className="text-blue-400 font-bold">
                Ruler: {rulerPoints.length === 1 ? 'Select end point' : `${calculateRulerDistance()} meters`}
              </p>
            )}
          </div>

          {/* SATELLITE HUD STYLE CONTROLS (Top Toolbar inside Map) */}
          <div className="flex flex-wrap justify-between items-center z-10 gap-2 pb-2">
            
            {/* Google Map Mode switcher */}
            <div className="flex bg-slate-950/90 backdrop-blur-sm rounded-xl p-1 border border-slate-800 text-[10px] font-extrabold text-white">
              <button
                onClick={() => handleMapStyleChange('satellite')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${mapStyle === 'satellite' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'}`}
              >
                📡 <span>Satelaiti</span>
              </button>
              <button
                onClick={() => handleMapStyleChange('terrain')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${mapStyle === 'terrain' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'}`}
              >
                ⛰️ <span>Topografia</span>
              </button>
              <button
                onClick={() => handleMapStyleChange('road')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${mapStyle === 'road' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'}`}
              >
                🛣️ <span>Barabara</span>
              </button>
            </div>

            {/* GIS Sensor Overlays */}
            <div className="flex bg-slate-950/90 backdrop-blur-sm rounded-xl p-1 border border-slate-800 text-[10px] font-bold text-white">
              <button
                onClick={() => setOverlay('moisture')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${overlay === 'moisture' ? 'bg-slate-700 text-amber-300' : 'text-slate-400 hover:text-white'}`}
              >
                💧 Unyevu
              </button>
              <button
                onClick={() => setOverlay('crop')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${overlay === 'crop' ? 'bg-slate-700 text-amber-300' : 'text-slate-400 hover:text-white'}`}
              >
                🌽 Mazao
              </button>
              <button
                onClick={() => setOverlay('ndvi')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${overlay === 'ndvi' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                title="Normalized Difference Vegetation Index"
              >
                🌿 NDVI
              </button>
              <button
                onClick={() => setOverlay('weather')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${overlay === 'weather' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                ☁️ Hewa
              </button>
            </div>
          </div>

          {/* DYNAMIC CANVAS AREA (TANZANIA VECTOR VS LOCAL FIELD GRID) */}
          <div className="relative w-full h-[360px] rounded-2xl overflow-hidden my-2 border border-slate-800 bg-slate-950">
            
            {/* BACKGROUND BASE MAP IMAGES BASED ON STYLE CHOICE */}
            {mapStyle === 'satellite' && (
              <div className="absolute inset-0 bg-slate-950 transition-all">
                {/* Photogrammetry texture background */}
                <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1.5px,transparent_1.5px)] [background-size:24px_24px] opacity-40"></div>
                <div className="absolute top-[25%] left-0 w-full h-1 bg-slate-800/10 transform rotate-12"></div>
                <div className="absolute top-[65%] left-0 w-full h-1 bg-slate-800/10 transform -rotate-6"></div>
                <div className="absolute top-1/3 left-1/4 w-40 h-40 bg-emerald-950/20 rounded-full blur-2xl"></div>
                <div className="absolute bottom-1/3 right-1/4 w-48 h-48 bg-teal-950/30 rounded-full blur-3xl"></div>
              </div>
            )}

            {mapStyle === 'terrain' && (
              <div className="absolute inset-0 bg-amber-50/90 transition-all">
                {/* Elevation topo lines */}
                <svg className="absolute inset-0 w-full h-full opacity-35" xmlns="http://www.w3.org/2000/svg">
                  <path d="M -50 120 Q 150 170 400 90 T 900 130" fill="none" stroke="#92400e" strokeWidth="1" strokeDasharray="3,3" />
                  <path d="M -50 200 Q 200 240 500 160 T 950 220" fill="none" stroke="#92400e" strokeWidth="1" />
                  <path d="M -50 280 Q 250 310 600 240 T 1000 300" fill="none" stroke="#92400e" strokeWidth="1.5" />
                  <path d="M -50 360 Q 300 400 700 310 T 1050 380" fill="none" stroke="#92400e" strokeWidth="1" />
                </svg>
              </div>
            )}

            {mapStyle === 'road' && (
              <div className="absolute inset-0 bg-slate-100 transition-all">
                {/* Modern Road Block lines */}
                <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  <path d="M 0 160 L 800 160" fill="none" stroke="#fef08a" strokeWidth="6" />
                  <path d="M 0 160 L 800 160" fill="none" stroke="#eab308" strokeWidth="3" />
                  <path d="M 240 0 L 240 500" fill="none" stroke="#ffffff" strokeWidth="4" />
                  <path d="M 240 0 L 240 500" fill="none" stroke="#cbd5e1" strokeWidth="1.5" />
                </svg>
              </div>
            )}

            {/* DRONE SCAN LASER HUD EFFECT */}
            {droneRunning && (
              <div className="absolute inset-0 z-30 pointer-events-none overflow-hidden">
                <div 
                  className="w-full h-1 bg-cyan-400 shadow-[0_0_15px_#22d3ee] absolute transition-all duration-100"
                  style={{ top: `${droneProgress}%` }}
                ></div>
                <div className="absolute inset-0 bg-cyan-500/5 animate-pulse"></div>
              </div>
            )}

            {/* LEVEL 1: TANZANIA NATIONAL GEOGRAPHICAL MAP */}
            {viewLevel === 'kitaifa' && (
              <div className="absolute inset-0 w-full h-full flex items-center justify-center">
                <svg 
                  className="w-full h-full" 
                  viewBox="0 0 600 500" 
                  xmlns="http://www.w3.org/2000/svg"
                  onMouseMove={handleSvgMouseMove}
                  onClick={handleSvgClick}
                >
                  {/* WATER LAYER (Lake Victoria, Lake Tanganyika, Lake Nyasa & Indian Ocean) */}
                  <g id="water-bodies" className="opacity-90">
                    {/* Lake Victoria (North) */}
                    <path 
                      d="M 120 40 Q 180 15 240 38 Q 250 80 190 85 Q 120 75 120 40 Z" 
                      fill="url(#lake-gradient)" 
                      stroke="#2563eb" 
                      strokeWidth="1.5"
                      className="animate-pulse"
                    />
                    <text x="160" y="55" fill="#f8fafc" fontSize="8" fontWeight="bold">Ziwa Victoria</text>

                    {/* Lake Tanganyika (West) */}
                    <path 
                      d="M 30 160 Q 60 210 50 310 L 35 300 Q 45 200 20 170 Z" 
                      fill="url(#lake-gradient)" 
                      stroke="#2563eb" 
                      strokeWidth="1.5"
                    />
                    <text x="10" y="240" fill="#f8fafc" fontSize="8" fontWeight="bold" transform="rotate(-75 10 240)">Ziwa Tanganyika</text>

                    {/* Lake Nyasa (South-West) */}
                    <path 
                      d="M 200 400 L 250 430 L 230 460 Q 190 410 200 400 Z" 
                      fill="url(#lake-gradient)" 
                      stroke="#2563eb" 
                      strokeWidth="1.5"
                    />
                    <text x="180" y="445" fill="#f8fafc" fontSize="7" fontWeight="bold" transform="rotate(35 180 445)">Ziwa Nyasa</text>

                    {/* Indian Ocean Coast outline shading */}
                    <path 
                      d="M 520 100 L 600 100 L 600 500 L 520 500 Q 560 380 520 100 Z" 
                      fill="rgba(37, 99, 235, 0.12)" 
                      stroke="none"
                    />
                    <text x="545" y="250" fill="#93c5fd" fontSize="9" fontWeight="bold" transform="rotate(90 545 250)">BAHARI YA HINDI (Indian Ocean)</text>
                  </g>

                  {/* DEFINITIONS FOR GRADIENTS AND FILTERS */}
                  <defs>
                    <linearGradient id="lake-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#1e3a8a" />
                      <stop offset="100%" stopColor="#3b82f6" />
                    </linearGradient>
                    <radialGradient id="beacon-glow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="1" />
                      <stop offset="50%" stopColor="#10b981" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="dry-beacon-glow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#f59e0b" stopOpacity="1" />
                      <stop offset="50%" stopColor="#ef4444" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* TANZANIA MAINLAND REGIONS LAYER */}
                  <g id="regions" className="transition-all duration-300">
                    {TANZANIA_REGIONS_DATA.map((reg) => {
                      const isSelected = selectedRegionId === reg.id;
                      
                      // Base coloration depending on Map Style
                      let baseFill = "rgba(16, 185, 129, 0.08)";
                      let baseStroke = "rgba(255, 255, 255, 0.2)";
                      
                      if (mapStyle === 'terrain') {
                        baseFill = isSelected ? "rgba(217, 119, 6, 0.25)" : "rgba(180, 83, 9, 0.08)";
                        baseStroke = "rgba(120, 110, 90, 0.4)";
                      } else if (mapStyle === 'road') {
                        baseFill = isSelected ? "rgba(59, 130, 246, 0.18)" : "rgba(148, 163, 184, 0.1)";
                        baseStroke = "rgba(15, 23, 42, 0.12)";
                      } else {
                        // Satellite
                        baseFill = isSelected ? "rgba(16, 185, 129, 0.28)" : "rgba(255, 255, 255, 0.03)";
                        baseStroke = "rgba(255, 255, 255, 0.15)";
                      }

                      // Dynamic Telemetry overlay overlays on top of base
                      if (overlay === 'ndvi') {
                        baseFill = reg.avgMoisture > 60 ? "rgba(16, 185, 129, 0.42)" : "rgba(245, 158, 11, 0.25)";
                      } else if (overlay === 'moisture') {
                        baseFill = reg.avgMoisture > 60 ? "rgba(59, 130, 246, 0.35)" : "rgba(239, 68, 68, 0.2)";
                      }

                      return (
                        <g key={reg.id} className="cursor-pointer">
                          <path 
                            d={reg.path} 
                            fill={baseFill} 
                            stroke={isSelected ? "#10b981" : baseStroke}
                            strokeWidth={isSelected ? "2.5" : "1"}
                            className="transition-all duration-300 hover:fill-opacity-40"
                            onClick={() => {
                              setSelectedRegionId(reg.id);
                              // Trigger state shift for the side bar
                              const firstZoneInRegion = zones.find(z => 
                                z.regionSW.toLowerCase().includes(reg.nameSW.toLowerCase().substring(0, 4))
                              );
                              if (firstZoneInRegion) {
                                setActiveZone(firstZoneInRegion);
                              }
                            }}
                          />
                          {/* Label for region */}
                          <text 
                            x={reg.center.x} 
                            y={reg.center.y - 15} 
                            textAnchor="middle" 
                            fill={isSelected ? "#34d399" : "rgba(248, 250, 252, 0.7)"} 
                            fontSize="9" 
                            fontWeight="black"
                            className="pointer-events-none select-none drop-shadow-sm font-sans"
                          >
                            {language === 'SW' ? reg.nameSW.toUpperCase() : reg.nameEN.toUpperCase()}
                          </text>
                        </g>
                      );
                    })}
                  </g>

                  {/* LIVE ANIMATED WEATHER FLOW LAYER OVER TANZANIA */}
                  {overlay === 'weather' && (
                    <g id="wind-weather-layer" className="pointer-events-none opacity-60">
                      {/* Clouds representations */}
                      <path d="M 420 180 Q 440 160 460 180 Q 480 180 470 200 L 410 200 Z" fill="#ffffff" className="animate-pulse" />
                      <path d="M 260 280 Q 280 260 300 280 Q 320 280 310 300 L 250 300 Z" fill="#ffffff" />
                      <path d="M 150 120 Q 170 100 190 120 L 140 120 Z" fill="rgba(255,255,255,0.7)" />

                      {/* Wind Vector arrows flowing from Ocean to Mainland (East to West) */}
                      <path d="M 520 220 L 460 220" stroke="#60a5fa" strokeWidth="2" strokeDasharray="5,5" className="animate-dash" />
                      <path d="M 450 150 L 390 160" stroke="#60a5fa" strokeWidth="1.5" strokeDasharray="5,5" className="animate-dash" />
                      <path d="M 500 350 L 420 340" stroke="#60a5fa" strokeWidth="2.5" strokeDasharray="5,5" className="animate-dash" />
                    </g>
                  )}

                  {/* ACTIVE SONAR FARM BEACONS ON TOP OF TANZANIA */}
                  <g id="farm-beacons">
                    {zones.map((z) => {
                      // Resolve approximate coordinates on the national map depending on region
                      let bx = 380;
                      let by = 260; // default Morogoro

                      const rName = z.regionSW.toLowerCase();
                      if (rName.includes("dodo")) { bx = 280; by = 220; }
                      else if (rName.includes("mbey")) { bx = 220; by = 340; }
                      else if (rName.includes("arush") || rName.includes("kili")) { bx = 350; by = 110; }
                      else if (rName.includes("mwan") || rName.includes("ziwa")) { bx = 170; by = 90; }
                      else if (rName.includes("kigo") || rName.includes("tabo")) { bx = 120; by = 210; }
                      else if (rName.includes("mtwa") || rName.includes("lind")) { bx = 480; by = 380; }

                      // Spread coordinate points slightly so multiple farms in the same region don't overlap completely
                      const offsetIdx = z.id % 5;
                      const offsets = [
                        { dx: -12, dy: -8 },
                        { dx: 15, dy: 10 },
                        { dx: -5, dy: 15 },
                        { dx: 18, dy: -14 },
                        { dx: -22, dy: -5 }
                      ];
                      bx += offsets[offsetIdx].dx;
                      by += offsets[offsetIdx].dy;

                      const isSelectedZone = activeZone.id === z.id && activeZone.cropId === z.cropId;
                      const isDry = z.status === 'dry';

                      return (
                        <g 
                          key={`beacon-${z.id}-${z.cropId || ''}`}
                          className="cursor-pointer transition-all hover:scale-125 duration-200"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveZone(z);
                            // Highlight corresponding region
                            const reg = TANZANIA_REGIONS_DATA.find(r => 
                              z.regionSW.toLowerCase().includes(r.nameSW.toLowerCase().substring(0, 4))
                            );
                            if (reg) setSelectedRegionId(reg.id);
                          }}
                        >
                          {/* Pulsing beacon radar waves */}
                          <circle 
                            cx={bx} 
                            cy={by} 
                            r={isSelectedZone ? "18" : "12"} 
                            fill={isDry ? "url(#dry-beacon-glow)" : "url(#beacon-glow)"}
                            className="animate-ping"
                          />

                          {/* Inner Solid Pin Marker */}
                          <circle 
                            cx={bx} 
                            cy={by} 
                            r={isSelectedZone ? "7.5" : "5.5"} 
                            fill={isDry ? "#ef4444" : "#10b981"}
                            stroke="#ffffff"
                            strokeWidth="1.5"
                            className="shadow-md"
                          />

                          {/* Little floating label showing farmer name on hover */}
                          {isSelectedZone && (
                            <g className="pointer-events-none">
                              <rect x={bx - 40} y={by - 27} width="80" height="15" rx="3" fill="#0f172a" stroke="#10b981" strokeWidth="1" />
                              <text x={bx} y={by - 17} textAnchor="middle" fill="#ffffff" fontSize="7" fontWeight="bold">
                                {z.farmerName} • {z.cropSW.split(' ')[1] || 'Zao'}
                              </text>
                            </g>
                          )}
                        </g>
                      );
                    })}
                  </g>
                </svg>
              </div>
            )}

            {/* LEVEL 2: HIGH-RESOLUTION LOCAL SURVEY CADASTRAL GRID */}
            {viewLevel === 'kitalu' && (
              <div className="absolute inset-0 w-full h-full">
                
                {/* Geometrical design details inside local canvas */}
                {overlay === 'moisture' && (
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10 bg-slate-900/90 text-amber-300 font-mono text-[9px] px-3 py-1 rounded-full border border-slate-700 uppercase tracking-widest flex items-center gap-1">
                    <Droplets size={10} className="text-blue-400 animate-bounce" />
                    <span>Live Hydration Saturation Layer Active</span>
                  </div>
                )}

                {/* INTERACTIVE CADASTRAL SURVEYOR SVG OVERLAY */}
                <svg 
                  ref={svgRef}
                  className="absolute inset-0 w-full h-full cursor-crosshair z-20"
                  onMouseMove={handleSvgMouseMove}
                  onClick={handleSvgClick}
                >
                  {/* Draw active farm zones */}
                  {zones.map((z) => {
                    const isActive = activeZone.id === z.id && activeZone.cropId === z.cropId;
                    
                    let fillColor = 'rgba(16, 185, 129, 0.15)'; 
                    let strokeColor = '#10b981';

                    if (overlay === 'moisture') {
                      if (z.status === 'dry') {
                        fillColor = 'rgba(239, 68, 68, 0.25)'; 
                        strokeColor = '#ef4444';
                      } else if (z.status === 'warning') {
                        fillColor = 'rgba(245, 158, 11, 0.25)'; 
                        strokeColor = '#f59e0b';
                      }
                    } else if (overlay === 'crop') {
                      if (z.cropSW.includes('Mahindi')) {
                        fillColor = 'rgba(234, 179, 8, 0.2)';
                        strokeColor = '#eab308';
                      } else if (z.cropSW.includes('Nyanya')) {
                        fillColor = 'rgba(239, 68, 68, 0.2)';
                        strokeColor = '#ef4444';
                      } else if (z.cropSW.includes('Mpunga')) {
                        fillColor = 'rgba(59, 130, 246, 0.2)';
                        strokeColor = '#3b82f6';
                      } else {
                        fillColor = 'rgba(165, 180, 252, 0.2)';
                        strokeColor = '#6366f1';
                      }
                    } else if (overlay === 'ndvi') {
                      if (z.status === 'optimal') {
                        fillColor = 'rgba(16, 185, 129, 0.45)';
                        strokeColor = '#059669';
                      } else {
                        fillColor = 'rgba(220, 38, 38, 0.3)';
                        strokeColor = '#dc2626';
                      }
                    } else if (overlay === 'weather') {
                      fillColor = 'rgba(59, 130, 246, 0.1)';
                      strokeColor = '#60a5fa';
                    }

                    if (isActive) {
                      fillColor = fillColor.replace('0.15', '0.45').replace('0.25', '0.55').replace('0.2', '0.5').replace('0.45', '0.65').replace('0.1', '0.3');
                    }

                    return (
                      <g key={`${z.id}-${z.cropId || ''}`}>
                        {/* Cadastral Polygon Shape */}
                        <polygon
                          points={z.coords.split(' ').map(pair => {
                            const [px, py] = pair.split(',');
                            if (svgRef.current) {
                              const w = svgRef.current.clientWidth || 600;
                              const h = svgRef.current.clientHeight || 360;
                              return `${(Number(px) * w) / 100},${(Number(py) * h) / 100}`;
                            }
                            return `${px},${py}`;
                          }).join(' ')}
                          fill={fillColor}
                          stroke={strokeColor}
                          strokeWidth={isActive ? "3.5" : "1.5"}
                          strokeDasharray={overlay === 'weather' ? "5,3" : "none"}
                          className="transition-all duration-300 hover:fill-opacity-50 cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveZone(z);
                          }}
                        />

                        {/* Interactive Google Map Nodes on Corners */}
                        {isActive && z.coords.split(' ').map((pair, idx) => {
                          const [px, py] = pair.split(',');
                          if (svgRef.current) {
                            const w = svgRef.current.clientWidth;
                            const h = svgRef.current.clientHeight;
                            const cx = (Number(px) * w) / 100;
                            const cy = (Number(py) * h) / 100;
                            return (
                              <circle 
                                key={`corner-${idx}`} 
                                cx={cx} 
                                cy={cy} 
                                r="5" 
                                fill="#ffffff" 
                                stroke={strokeColor} 
                                strokeWidth="3" 
                                className="animate-pulse shadow-md pointer-events-none"
                              />
                            );
                          }
                          return null;
                        })}

                        {/* Beautiful label inside the polygon */}
                        {(() => {
                          const points = z.coords.split(' ').map(pair => pair.split(',').map(Number));
                          const xs = points.map(p => p[0]);
                          const ys = points.map(p => p[1]);
                          const midX = (Math.min(...xs) + Math.max(...xs)) / 2;
                          const midY = (Math.min(...ys) + Math.max(...ys)) / 2;

                          if (svgRef.current) {
                            const w = svgRef.current.clientWidth;
                            const h = svgRef.current.clientHeight;
                            const labelX = (midX * w) / 100;
                            const labelY = (midY * h) / 100;

                            return (
                              <g className="pointer-events-none select-none">
                                <rect 
                                  x={labelX - 45} 
                                  y={labelY - 14} 
                                  width="90" 
                                  height="25" 
                                  rx="6" 
                                  fill="rgba(15, 23, 42, 0.9)" 
                                  stroke={isActive ? strokeColor : "rgba(255, 255, 255, 0.1)"} 
                                  strokeWidth="1"
                                />
                                <text x={labelX} y={labelY - 2} textAnchor="middle" fill="#f8fafc" fontSize="8.5" fontWeight="black">
                                  {z.farmerName}
                                </text>
                                <text 
                                  x={labelX} 
                                  y={labelY + 8} 
                                  textAnchor="middle" 
                                  fill={z.status === 'optimal' ? '#34d399' : z.status === 'warning' ? '#fbbf24' : '#f87171'} 
                                  fontSize="7.5" 
                                  fontFamily="monospace"
                                  fontWeight="extrabold"
                                >
                                  {overlay === 'ndvi' ? `NDVI: 0.${z.status === 'optimal' ? '84' : '45'}` : `${z.moisture}% unyevu`}
                                </text>
                              </g>
                            );
                          }
                          return null;
                        })()}
                      </g>
                    );
                  })}

                  {/* DRAWING CADASTRAL LIVE PREVIEW */}
                  {isDrawing && drawPoints.length > 0 && (
                    <g>
                      <polyline
                        points={drawPoints.map(p => {
                          if (svgRef.current) {
                            const w = svgRef.current.clientWidth;
                            const h = svgRef.current.clientHeight;
                            return `${(p.x * w) / 100},${(p.y * h) / 100}`;
                          }
                          return `${p.x},${p.y}`;
                        }).join(' ')}
                        fill="rgba(59, 130, 246, 0.15)"
                        stroke="#3b82f6"
                        strokeWidth="2.5"
                        strokeDasharray="4,4"
                      />

                      {drawPoints.length > 0 && svgRef.current && (
                        <line
                          x1={(drawPoints[drawPoints.length - 1].x * svgRef.current.clientWidth) / 100}
                          y1={(drawPoints[drawPoints.length - 1].y * svgRef.current.clientHeight) / 100}
                          x2={(cursorPos.x * svgRef.current.clientWidth) / 100}
                          y2={(cursorPos.y * svgRef.current.clientHeight) / 100}
                          stroke="#f87171"
                          strokeWidth="1.5"
                          strokeDasharray="2,2"
                        />
                      )}

                      {drawPoints.map((p, idx) => {
                        if (svgRef.current) {
                          const cx = (p.x * svgRef.current.clientWidth) / 100;
                          const cy = (p.y * svgRef.current.clientHeight) / 100;
                          return (
                            <g key={`draw-pt-${idx}`}>
                              <circle cx={cx} cy={cy} r="5.5" fill="#3b82f6" stroke="#ffffff" strokeWidth="2" />
                              <text x={cx + 8} y={cy - 4} fill="#60a5fa" fontSize="8" fontWeight="bold" fontFamily="monospace">
                                P{idx + 1}
                              </text>
                            </g>
                          );
                        }
                        return null;
                      })}
                    </g>
                  )}

                  {/* RULER LIVE PATH DRAWING & DISTANCE CALCULATION */}
                  {isRulerActive && rulerPoints.length > 0 && (
                    <g>
                      {rulerPoints.map((p, idx) => {
                        if (svgRef.current) {
                          const cx = (p.x * svgRef.current.clientWidth) / 100;
                          const cy = (p.y * svgRef.current.clientHeight) / 100;
                          return (
                            <circle key={`ruler-node-${idx}`} cx={cx} cy={cy} r="6" fill="#3b82f6" stroke="#ffffff" strokeWidth="2.5" />
                          );
                        }
                        return null;
                      })}

                      {/* Line connecting the ruler nodes */}
                      {rulerPoints.length === 2 && svgRef.current && (
                        <g>
                          <line
                            x1={(rulerPoints[0].x * svgRef.current.clientWidth) / 100}
                            y1={(rulerPoints[0].y * svgRef.current.clientHeight) / 100}
                            x2={(rulerPoints[1].x * svgRef.current.clientWidth) / 100}
                            y2={(rulerPoints[1].y * svgRef.current.clientHeight) / 100}
                            stroke="#3b82f6"
                            strokeWidth="3"
                          />
                          {/* Centered label for ruler distance */}
                          {(() => {
                            const x1 = (rulerPoints[0].x * svgRef.current.clientWidth) / 100;
                            const y1 = (rulerPoints[0].y * svgRef.current.clientHeight) / 100;
                            const x2 = (rulerPoints[1].x * svgRef.current.clientWidth) / 100;
                            const y2 = (rulerPoints[1].y * svgRef.current.clientHeight) / 100;
                            const labelX = (x1 + x2) / 2;
                            const labelY = (y1 + y2) / 2;

                            return (
                              <g>
                                <rect x={labelX - 35} y={labelY - 10} width="70" height="18" rx="4" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="1" />
                                <text x={labelX} y={labelY + 2} textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="black" fontFamily="monospace">
                                  {calculateRulerDistance()} m
                                </text>
                              </g>
                            );
                          })()}
                        </g>
                      )}

                      {/* Line from first point to hover cursor */}
                      {rulerPoints.length === 1 && svgRef.current && (
                        <line
                          x1={(rulerPoints[0].x * svgRef.current.clientWidth) / 100}
                          y1={(rulerPoints[0].y * svgRef.current.clientHeight) / 100}
                          x2={(cursorPos.x * svgRef.current.clientWidth) / 100}
                          y2={(cursorPos.y * svgRef.current.clientHeight) / 100}
                          stroke="#60a5fa"
                          strokeWidth="1.5"
                          strokeDasharray="4,4"
                        />
                      )}
                    </g>
                  )}

                </svg>

                {/* COORDINATE RADAR ON THE CORNER */}
                <div className="absolute bottom-2 right-2 z-10 bg-slate-950/80 backdrop-blur-md p-2 rounded-lg border border-slate-800 text-[9px] font-mono font-bold text-slate-300 flex items-center gap-1.5">
                  <Crosshair size={11} className="text-cyan-400 animate-pulse" />
                  <span>X: {cursorPos.x}% | Y: {cursorPos.y}%</span>
                </div>

                {/* WIND FLOW TELEMETRY METRICS IN WEATHER MODE */}
                {overlay === 'weather' && (
                  <div className="absolute bottom-2 left-2 z-10 bg-slate-950/80 backdrop-blur-md p-2.5 rounded-xl border border-slate-800 text-[9px] text-white space-y-1">
                    <p className="font-extrabold text-blue-400 flex items-center gap-1">
                      <Wind size={11} className="animate-spin-slow" />
                      <span>{language === 'SW' ? 'Kasi ya Upepo' : 'Wind Telemetry'}</span>
                    </p>
                    <p>Direction: South-East (SE)</p>
                    <p>Current Speed: {weatherMetrics.wind}</p>
                    <p>Humidity Index: {weatherMetrics.humidity}</p>
                  </div>
                )}

              </div>
            )}
          </div>

          {/* MAP CAPTION / BOT LEVEL INSTRUCTION BAR */}
          <div className="flex flex-wrap justify-between items-center text-[10px] text-slate-400 border-t border-slate-800/80 pt-3 z-10 gap-2">
            <span className="italic flex items-center gap-1.5 text-slate-300">
              <Info size={13} className="text-emerald-500 shrink-0" />
              <span>
                {viewLevel === 'kitaifa' 
                  ? (language === 'SW' ? 'Ramani inaonyesha Mikoa ya Tanzania. Bofya mkoa au doti ya shamba kuona maelezo yake.' : 'Map displays regions of Tanzania. Click a region or glowing farm beacon to query agrarian properties.')
                  : isDrawing 
                    ? (language === 'SW' ? 'Bofya kote kwenye gridi kuongeza pointi za pembe, kisha gonga "Kamilisha" kuhifadhi.' : 'Click around the grid to lock shape vertices, then press "Save Shape".')
                    : isRulerActive
                      ? (language === 'SW' ? 'Bofya maeneo mawili kwenye ramani kupima urefu halisi kwa mita.' : 'Click any two coordinates on the canvas to measure exact field distance in meters.')
                      : (language === 'SW' ? 'Bofya kitalu chochote kuona maelezo ya kina ya udongo au pampu.' : 'Select any sub-plot boundary to adjust solenoid valve configurations.')
                }
              </span>
            </span>
            
            <div className="flex flex-wrap gap-3 font-mono font-bold text-slate-300">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span> 
                Optimal (&gt;50%)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 bg-amber-500 rounded-full"></span> 
                Warning (40-50%)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 bg-red-500 rounded-full"></span> 
                Dry (&lt;40%)
              </span>
            </div>
          </div>

        </div>

        {/* DETAILS & GIS REGIONAL ANALYSIS PANEL (4 COLS) */}
        <div className="lg:col-span-4 bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4 flex flex-col justify-between">
          
          <div className="space-y-4">
            
            {/* VIEW LEVEL 1 SIDEBAR CONTENT: REGIONAL AND NATIONAL INSIGHTS */}
            {viewLevel === 'kitaifa' ? (
              <div className="space-y-4 animate-fade-in">
                {/* Selected Region info title */}
                <div className="border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-1 text-slate-400 text-[10px] font-mono font-extrabold uppercase">
                    <MapPin size={11} className="text-emerald-600" />
                    <span>{language === 'SW' ? 'MKOA ULIOCHAGULIWA:' : 'SELECTED GIS REGION:'}</span>
                  </div>
                  <h3 className="text-lg font-black text-slate-800 tracking-tight mt-0.5">
                    {language === 'SW' 
                      ? `${TANZANIA_REGIONS_DATA.find(r => r.id === selectedRegionId)?.nameSW || 'Morogoro'}` 
                      : `${TANZANIA_REGIONS_DATA.find(r => r.id === selectedRegionId)?.nameEN || 'Morogoro'}`
                    }
                  </h3>
                  <p className="text-slate-500 text-xs mt-1 font-medium">
                    {language === 'SW' 
                      ? `Udongo: ${TANZANIA_REGIONS_DATA.find(r => r.id === selectedRegionId)?.soilSW}` 
                      : `Soil profile: ${TANZANIA_REGIONS_DATA.find(r => r.id === selectedRegionId)?.soilEN}`
                    }
                  </p>
                </div>

                {/* Weather widget for the selected region */}
                <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-extrabold text-slate-500 uppercase text-[9px]">{language === 'SW' ? 'Hali ya Hewa ya Mkoa' : 'Regional Weather Info'}</span>
                    <span className="font-bold text-emerald-600 text-[10px] bg-emerald-50 px-2 py-0.5 rounded-full">Live Satellite</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Sun className="text-amber-500 animate-spin-slow shrink-0" size={24} />
                      <div>
                        <span className="text-xl font-black text-slate-800 font-mono">29.6°C</span>
                        <span className="text-slate-400 text-[9px] block font-bold uppercase">{language === 'SW' ? 'Jua Kali' : 'Clear Sky'}</span>
                      </div>
                    </div>
                    
                    <div className="text-right text-[10px] font-mono font-medium text-slate-500">
                      <p>Rain: {weatherMetrics.rainChance}</p>
                      <p>Humidity: {weatherMetrics.humidity}</p>
                    </div>
                  </div>
                </div>

                {/* List of registered farms in the selected region */}
                <div className="space-y-2.5">
                  <span className="text-slate-400 font-bold uppercase text-[9px] block">
                    {language === 'SW' 
                      ? `Mashamba yaliyopo mkoa huu (${filteredZones.length}):` 
                      : `Registered farms in this region (${filteredZones.length}):`
                    }
                  </span>

                  {filteredZones.length === 0 ? (
                    <div className="p-4 bg-slate-50 border border-dashed rounded-2xl text-center text-xs text-slate-400 font-medium">
                      {language === 'SW' 
                        ? 'Hakuna mashamba yaliyosajiliwa mkoa huu bado. Chora mipaka mipya kusajili!' 
                        : 'No agrarian properties mapped in this region yet. Sketch a custom boundary to register.'
                      }
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                      {filteredZones.map((z) => {
                        const isDry = z.status === 'dry';
                        return (
                          <div 
                            key={`list-${z.id}-${z.cropId || ''}`}
                            onClick={() => setActiveZone(z)}
                            className={`p-3 rounded-xl border transition cursor-pointer flex justify-between items-center text-xs ${
                              activeZone.id === z.id && activeZone.cropId === z.cropId
                                ? 'bg-emerald-50/70 border-emerald-200' 
                                : 'bg-white hover:bg-slate-50 border-slate-100'
                            }`}
                          >
                            <div className="space-y-0.5 min-w-0">
                              <div className="flex items-center gap-1">
                                <span className="font-extrabold text-slate-800 truncate block text-[11px]">{z.nameSW}</span>
                                {z.valves && <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping shrink-0" title="Irrigation running"></span>}
                              </div>
                              <p className="text-slate-500 text-[10px] font-medium flex items-center gap-1">
                                <User size={10} className="text-slate-400 shrink-0" />
                                <span className="truncate">{z.farmerName}</span>
                                <span className="text-slate-300">•</span>
                                <span className="font-extrabold text-slate-700">{z.cropSW}</span>
                              </p>
                            </div>

                            <div className="text-right shrink-0 pl-2">
                              <span className={`px-2 py-0.5 rounded font-black font-mono text-[9px] ${
                                isDry ? 'bg-red-100 text-red-700' : z.status === 'warning' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                              }`}>
                                {z.moisture}% H₂O
                              </span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  zoomIntoKitalu(z);
                                }}
                                className="mt-1.5 text-[9px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-0.5 justify-end"
                              >
                                <span>{language === 'SW' ? 'Zungusha' : 'Zoom'}</span>
                                <ExternalLink size={8} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              
              /* VIEW LEVEL 2: DETAILED CADASTRAL SURVEY INSIGHTS & VALVE AUTOMATIONS */
              <div className="space-y-4 animate-fade-in">
                
                {/* Back to National button */}
                <button
                  onClick={resetToNational}
                  className="px-2.5 py-1 text-slate-500 hover:text-slate-800 text-[10px] font-black uppercase flex items-center gap-1 transition cursor-pointer"
                >
                  ← {language === 'SW' ? 'Rudi Ramani Kuu ya Tanzania' : 'Back to Tanzania Map'}
                </button>

                {/* Field cadastral info title */}
                <div className="border-b border-slate-100 pb-3 flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-1 text-slate-400 text-[10px] font-mono font-extrabold uppercase">
                      <Maximize2 size={11} className="text-emerald-600" />
                      <span>{language === 'SW' ? 'KITALU KILICHOZUNGUSHWA:' : 'CADASTRAL SURVEY DETAILS:'}</span>
                    </div>
                    <h3 className="text-base font-black text-slate-800 tracking-tight mt-0.5">
                      {language === 'SW' ? activeZone.nameSW : activeZone.nameEN}
                    </h3>
                    <p className="text-slate-500 text-[11px] font-medium mt-0.5">
                      {language === 'SW' ? `Mkulima: ${activeZone.farmerName}` : `Farmer: ${activeZone.farmerName}`}
                    </p>
                  </div>

                  {/* Remove boundary button for custom drawn plots */}
                  {activeZone.id > 3 && (
                    <button
                      onClick={() => deleteZone(activeZone.id)}
                      className="p-1.5 hover:bg-rose-50 text-rose-500 rounded-lg transition"
                      title={language === 'SW' ? 'Futa Mipaka' : 'Remove Boundary'}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>

                {/* Detailed local plot metrics */}
                <div className="space-y-3 text-xs">
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 p-2.5 rounded-xl space-y-0.5 border border-slate-100/50">
                      <span className="text-[9px] text-slate-400 font-bold uppercase">{language === 'SW' ? 'Zao Linalolimwa' : 'Cultivated Crop'}</span>
                      <span className="font-extrabold text-slate-800 block text-xs truncate">
                        {language === 'SW' ? activeZone.cropSW : activeZone.cropEN}
                      </span>
                    </div>
                    <div className="bg-slate-50 p-2.5 rounded-xl space-y-0.5 border border-slate-100/50">
                      <span className="text-[9px] text-slate-400 font-bold uppercase">{language === 'SW' ? 'Kipimo cha Eneo' : 'Cadastral Area'}</span>
                      <span className="font-extrabold text-slate-800 block text-xs">
                        {language === 'SW' ? activeZone.sizeSW : activeZone.sizeEN}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 p-2.5 rounded-xl space-y-0.5 border border-slate-100/50">
                      <span className="text-[9px] text-slate-400 font-bold uppercase">{language === 'SW' ? 'Aina ya Udongo' : 'Soil Profile'}</span>
                      <span className="font-bold text-slate-700 block text-xs truncate">
                        {activeZone.soilType}
                      </span>
                    </div>
                    <div className="bg-slate-50 p-2.5 rounded-xl space-y-0.5 border border-slate-100/50">
                      <span className="text-[9px] text-slate-400 font-bold uppercase">{language === 'SW' ? 'Mzunguko (Perimeter)' : 'Perimeter'}</span>
                      <span className="font-bold text-slate-700 block text-xs font-mono">
                        {activeZone.perimeterMeters || 480} m
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 p-2.5 rounded-xl space-y-0.5 border border-slate-100/50">
                      <span className="text-[9px] text-slate-400 font-bold uppercase">GPS COORDINATES</span>
                      <span className="font-mono text-slate-600 block text-[10px] truncate">
                        {activeZone.gps}
                      </span>
                    </div>
                    <div className="bg-slate-50 p-2.5 rounded-xl space-y-0.5 border border-slate-100/50">
                      <span className="text-[9px] text-slate-400 font-bold uppercase">{language === 'SW' ? 'Njia ya Umwagiliaji' : 'Irrigation Method'}</span>
                      <span className="font-bold text-slate-700 block text-xs">
                        {activeZone.irrigationMethod}
                      </span>
                    </div>
                  </div>

                  {/* High Resolution Moisture Reading */}
                  <div className="p-3 rounded-xl border flex items-center justify-between text-xs font-mono font-bold bg-slate-50 border-slate-100">
                    <span className="text-slate-500 uppercase text-[9px]">{language === 'SW' ? 'Unyevu wa Kitalu (Moisture)' : 'Grid Saturation'}</span>
                    <div className="flex items-center gap-1.5">
                      <Droplets size={15} className={activeZone.status === 'optimal' ? 'text-emerald-500' : 'text-red-500 animate-bounce'} />
                      <span className={`text-sm font-black ${
                        activeZone.status === 'optimal' ? 'text-emerald-600' : activeZone.status === 'warning' ? 'text-amber-600' : 'text-red-600'
                      }`}>{activeZone.moisture}%</span>
                    </div>
                  </div>

                  {/* SMS Valve Automation Trigger */}
                  <div className="space-y-1.5 p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-600 text-[9px] uppercase tracking-wider">
                        {language === 'SW' ? 'Hali ya Pampu & Solenoid Valve' : 'Pump Solenoid Valve'}
                      </span>
                      <button
                        onClick={() => toggleValve(activeZone)}
                        className="px-2 py-0.5 bg-white hover:bg-slate-100 text-slate-700 rounded-md text-[9px] font-bold transition flex items-center gap-1 border border-slate-200"
                      >
                        <RefreshCw size={9} className="animate-spin-slow text-emerald-600" />
                        {language === 'SW' ? 'Badili' : 'Toggle'}
                      </button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-500 text-[10px]">{language === 'SW' ? 'Unyevu/Solenoid' : 'Automatic SMS Trigger'}</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                        activeZone.valves 
                          ? 'bg-blue-100 text-blue-800 animate-pulse' 
                          : 'bg-slate-200 text-slate-500'
                      }`}>
                        {activeZone.valves 
                          ? (language === 'SW' ? '💦 INAMWAGILIA' : '💦 ACTIVE DRIP') 
                          : (language === 'SW' ? '⏹️ IMEZIMWA' : '⏹️ INACTIVE')}
                      </span>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* AI DRONE SCANNING MODULE (Common helper across both detailed levels) */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-black text-slate-700 text-xs uppercase tracking-wider flex items-center gap-1 font-mono">
                  <Sparkles size={13} className="text-emerald-600" />
                  {language === 'SW' ? 'AI Drone & Sentinel Flyover' : 'Drone Canopy Diagnostics'}
                </span>
                
                <button
                  onClick={startDroneAnalysis}
                  disabled={droneRunning}
                  className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[9px] font-extrabold flex items-center gap-1 shadow-sm transition disabled:opacity-50 cursor-pointer"
                >
                  <Zap size={10} className="text-amber-400" />
                  {language === 'SW' ? 'Changanua' : 'Flyover Scan'}
                </button>
              </div>

              {droneRunning ? (
                <div className="space-y-1.5 animate-pulse bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="flex justify-between text-[10px] font-bold text-slate-500">
                    <span>🛰️ {language === 'SW' ? 'Droni inakagua uoto wa majani...' : 'Laser mapping canopy chlorophyll...'}</span>
                    <span>{droneProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full transition-all duration-200" style={{ width: `${droneProgress}%` }}></div>
                  </div>
                </div>
              ) : droneReport ? (
                <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-3 text-[11px] space-y-1.5 animate-fade-in text-slate-700">
                  <p className="font-bold text-emerald-800 flex items-center gap-1 text-[11px]">
                    <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                    {language === 'SW' ? 'Ripoti ya Kijani (AI Green Canopy Report):' : 'AI Multispectral Diagnostic Report:'}
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-[10px] font-medium text-slate-600">
                    <div className="bg-white p-1.5 rounded-lg border border-emerald-100">
                      <span className="text-slate-400 block text-[8px] uppercase">{language === 'SW' ? 'Chlorophyll' : 'Leaf Chlorophyll'}</span>
                      <span className="font-black text-slate-800 text-[10px]">{droneReport.chlorophyll}</span>
                    </div>
                    <div className="bg-white p-1.5 rounded-lg border border-emerald-100">
                      <span className="text-slate-400 block text-[8px] uppercase">{language === 'SW' ? 'Nitrogen' : 'Est. Nitrogen'}</span>
                      <span className="font-black text-emerald-700 text-[10px]">{droneReport.nitrogen}</span>
                    </div>
                    <div className="bg-white p-1.5 rounded-lg border border-emerald-100">
                      <span className="text-slate-400 block text-[8px] uppercase">NDVI INDEX</span>
                      <span className="font-black text-emerald-800 text-[10px]">{droneReport.ndviValue}</span>
                    </div>
                    <div className="bg-white p-1.5 rounded-lg border border-emerald-100">
                      <span className="text-slate-400 block text-[8px] uppercase">{language === 'SW' ? 'Mavuno Heka' : 'Yield/Acre Est.'}</span>
                      <span className="font-black text-blue-700 text-[10px]">{droneReport.forecastYield}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-center text-[10px] text-slate-400">
                  {language === 'SW' 
                    ? 'Gonga "Changanua" kufanya uchambuzi wa spectral wa AI Drone.' 
                    : 'Initiate "Flyover Scan" to execute multi-spectral analysis on active plot.'
                  }
                </div>
              )}
            </div>

          </div>
        </div>

      </div>

      {/* DRAW NEW FARM BOUNDARY MODAL FORM */}
      {newFarmModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-fade-in">
            <div className="border-b border-slate-50 pb-2">
              <h3 className="text-base font-black text-slate-800 tracking-tight flex items-center gap-1.5">
                📝 {language === 'SW' ? 'Sajili Mipaka & Taarifa za Shamba' : 'Register Custom Cadastral Boundaries'}
              </h3>
              <p className="text-slate-500 text-[11px] mt-0.5">
                {language === 'SW' ? 'Andika maelezo ya kitalu ulichochora kwenye ramani ya satelaiti.' : 'Specify ownership and soil telemetry properties.'}
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-500">{language === 'SW' ? 'Jina la Eneo / Shamba:' : 'Plot / Area Name:'}</label>
                <input
                  type="text"
                  required
                  placeholder={language === 'SW' ? 'mf: Shamba la Rujewa, Morogoro Kaskazini' : 'e.g., Mbeya Highlands, Morogoro North'}
                  value={newFarmName}
                  onChange={(e) => setNewFarmName(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-bold focus:outline-none focus:border-emerald-500 text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-500">{language === 'SW' ? 'Mkulima (Mmiliki):' : 'Farmer Owner:'}</label>
                  <input
                    type="text"
                    placeholder="mf: Joseph, Rajabu"
                    value={newFarmFarmer}
                    onChange={(e) => setNewFarmFarmer(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-medium focus:outline-none focus:border-emerald-500 text-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-500">{language === 'SW' ? 'Zao Linalolimwa:' : 'Cultivating Crop:'}</label>
                  <select
                    value={newFarmCrop}
                    onChange={(e) => setNewFarmCrop(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-bold focus:outline-none focus:border-emerald-500 text-slate-800"
                  >
                    <option value="🌽 Mahindi">🌽 {language === 'SW' ? 'Mahindi (Maize)' : 'Maize'}</option>
                    <option value="🍅 Nyanya">🍅 {language === 'SW' ? 'Nyanya (Tomatoes)' : 'Tomatoes'}</option>
                    <option value="🌾 Mpunga">🌾 {language === 'SW' ? 'Mpunga (Rice)' : 'Rice Paddy'}</option>
                    <option value="🧅 Vitunguu">🧅 {language === 'SW' ? 'Vitunguu (Onions)' : 'Onions'}</option>
                    <option value="🌱 Muhogo">🌱 {language === 'SW' ? 'Muhogo (Cassava)' : 'Cassava'}</option>
                    <option value="🥑 Parachichi">🥑 {language === 'SW' ? 'Parachichi (Avocado)' : 'Avocado'}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-500">{language === 'SW' ? 'Mkoa nchini Tanzania:' : 'Tanzania Region:'}</label>
                  <select
                    value={newFarmRegion}
                    onChange={(e) => setNewFarmRegion(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-medium focus:outline-none text-slate-800"
                  >
                    {TANZANIA_REGIONS_DATA.map(r => (
                      <option key={r.id} value={r.id}>{language === 'SW' ? r.nameSW : r.nameEN}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-500">{language === 'SW' ? 'Aina ya Udongo:' : 'Soil Type:'}</label>
                  <select
                    value={newFarmSoil}
                    onChange={(e) => setNewFarmSoil(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-medium focus:outline-none text-slate-800"
                  >
                    <option value="Tifutifu (Loamy)">Tifutifu (Loamy)</option>
                    <option value="Mchanga (Sandy)">Mchanga (Sandy)</option>
                    <option value="Mfinyanzi (Clayey)">Mfinyanzi (Clayey)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-500">{language === 'SW' ? 'Chanzo cha Maji:' : 'Water Source:'}</label>
                  <input
                    type="text"
                    value={newFarmWater}
                    onChange={(e) => setNewFarmWater(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-medium focus:outline-none text-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-500">{language === 'SW' ? 'Mbinu ya Umwagiliaji:' : 'Irrigation method:'}</label>
                  <select
                    value={newFarmIrrigation}
                    onChange={(e) => setNewFarmIrrigation(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 font-medium focus:outline-none text-slate-800"
                  >
                    <option value="Drip">Drip</option>
                    <option value="Sprinkler">Sprinkler</option>
                    <option value="Flood">Flood</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-2.5 pt-4 border-t border-slate-50 text-xs">
              <button
                onClick={saveDrawnFarm}
                disabled={!newFarmName}
                className="w-1/2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold disabled:opacity-50 transition cursor-pointer"
              >
                {language === 'SW' ? 'Sajili Shamba' : 'Confirm & Save'}
              </button>
              <button
                onClick={() => setNewFarmModal(false)}
                className="w-1/2 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition cursor-pointer"
              >
                {language === 'SW' ? 'Ghairi' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
