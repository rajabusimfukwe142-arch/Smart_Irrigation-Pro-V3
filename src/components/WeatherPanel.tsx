import React, { useState } from 'react';
import { WeatherData } from '../types';
import { CloudRain, Droplets, Wind, Compass, RotateCw, Map } from 'lucide-react';
import { translations } from '../translations';

interface WeatherPanelProps {
  weather: WeatherData;
  onRefreshWeather: (lat?: number, lon?: number) => Promise<void>;
  isRefreshing: boolean;
  language: 'SW' | 'EN';
}

const TANZANIA_HUBS = [
  { name: 'Arusha', lat: -3.386, lon: 36.683, descSW: 'Kanda ya Kaskazini (Mboga, Kahawa, Maua)', descEN: 'Northern Zone (Vegetables, Coffee, Flowers)' },
  { name: 'Dar es Salaam', lat: -6.792, lon: 39.208, descSW: 'Kanda ya Pwani (Mihogo, Mbogamboga, Nazi)', descEN: 'Coastal Zone (Cassava, Vegetables, Coconut)' },
  { name: 'Dodoma', lat: -6.163, lon: 35.751, descSW: 'Kanda ya Kati (Alizeti, Zabibu, Mtama)', descEN: 'Central Zone (Sunflower, Grape, Sorghum)' },
  { name: 'Geita', lat: -2.871, lon: 32.228, descSW: 'Kanda ya Ziwa (Mpunga, Mihogo, Pamba)', descEN: 'Lake Zone (Rice, Cassava, Cotton)' },
  { name: 'Iringa', lat: -7.785, lon: 35.686, descSW: 'Nyanda za Juu Kusini (Mahindi, Chai, Viazi)', descEN: 'Southern Highlands (Maize, Tea, Potatoes)' },
  { name: 'Kagera', lat: -1.334, lon: 31.812, descSW: 'Kanda ya Ziwa (Kahawa, Ndizi, Mihogo)', descEN: 'Lake Zone (Coffee, Banana, Cassava)' },
  { name: 'Katavi', lat: -6.347, lon: 31.066, descSW: 'Kanda ya Magharibi (Mpunga, Mahindi, Tumbaku)', descEN: 'Western Zone (Rice, Maize, Tobacco)' },
  { name: 'Kigoma', lat: -4.882, lon: 29.626, descSW: 'Kanda ya Magharibi (Michikichi, Muhogo, Maharage)', descEN: 'Western Zone (Oil Palm, Cassava, Beans)' },
  { name: 'Kilimanjaro', lat: -3.344, lon: 37.337, descSW: 'Kanda ya Kaskazini (Kahawa, Ndizi, Mboga)', descEN: 'Northern Zone (Coffee, Banana, Vegetables)' },
  { name: 'Lindi', lat: -9.996, lon: 39.714, descSW: 'Kanda ya Kusini (Korosho, Mihogo, Alizeti)', descEN: 'Southern Zone (Cashew, Cassava, Sunflower)' },
  { name: 'Manyara', lat: -4.316, lon: 35.811, descSW: 'Kanda ya Kaskazini (Nafaka, Vitunguu, Alizeti)', descEN: 'Northern Zone (Cereal, Onion, Sunflower)' },
  { name: 'Mara', lat: -1.503, lon: 33.805, descSW: 'Kanda ya Ziwa (Mihogo, Mtama, Mahindi)', descEN: 'Lake Zone (Cassava, Sorghum, Maize)' },
  { name: 'Mbeya', lat: -8.900, lon: 33.450, descSW: 'Nyanda za Juu Kusini (Mpunga, Ndizi, Parachichi)', descEN: 'Southern Highlands (Rice, Banana, Avocado)' },
  { name: 'Morogoro', lat: -6.827, lon: 37.659, descSW: 'Kanda ya Mashariki (Mpunga, Mahindi, Miwa)', descEN: 'Eastern Zone (Rice, Maize, Sugar Cane)' },
  { name: 'Mtwara', lat: -10.274, lon: 40.181, descSW: 'Kanda ya Kusini (Korosho, Mihogo, Ufuta)', descEN: 'Southern Zone (Cashew, Cassava, Sesame)' },
  { name: 'Mwanza', lat: -2.516, lon: 32.900, descSW: 'Kanda ya Ziwa (Mpunga, Pamba, Mihogo)', descEN: 'Lake Zone (Rice, Cotton, Cassava)' },
  { name: 'Njombe', lat: -9.336, lon: 34.771, descSW: 'Nyanda za Juu Kusini (Viazi mviringo, Chai)', descEN: 'Southern Highlands (Round Potatoes, Tea)' },
  { name: 'Pwani', lat: -6.833, border: '38.933', descSW: 'Kanda ya Pwani (Korosho, Nazi, Mihogo)', descEN: 'Coastal Zone (Cashew, Coconut, Cassava)' },
  { name: 'Rukwa', lat: -7.954, lon: 31.621, descSW: 'Kanda ya Magharibi (Mahindi, Mpunga, Maharage)', descEN: 'Western Zone (Maize, Rice, Beans)' },
  { name: 'Ruvuma', lat: -10.683, lon: 35.650, descSW: 'Nyanda za Juu Kusini (Kahawa, Mahindi, Tumbaku)', descEN: 'Southern Highlands (Coffee, Maize, Tobacco)' },
  { name: 'Shinyanga', lat: -3.664, lon: 33.421, descSW: 'Kanda ya Ziwa (Pamba, Mpunga, Alizeti)', descEN: 'Lake Zone (Cotton, Rice, Sunflower)' },
  { name: 'Simiyu', lat: -2.716, lon: 34.028, descSW: 'Kanda ya Ziwa (Pamba, Mtama, Alizeti)', descEN: 'Lake Zone (Cotton, Sorghum, Sunflower)' },
  { name: 'Singida', lat: -4.816, lon: 34.742, descSW: 'Kanda ya Kati (Alizeti, Vitunguu, Uwele)', descEN: 'Central Zone (Sunflower, Onion, Millet)' },
  { name: 'Songwe', lat: -9.117, lon: 32.750, descSW: 'Nyanda za Juu Kusini (Kahawa, Mpunga, Mahindi)', descEN: 'Southern Highlands (Coffee, Rice, Maize)' },
  { name: 'Tabora', lat: -5.016, lon: 32.800, descSW: 'Kanda ya Magharibi (Tumbaku, Karanga, Asali)', descEN: 'Western Zone (Tobacco, Peanuts, Honey)' },
  { name: 'Tanga', lat: -5.068, lon: 39.100, descSW: 'Kanda ya Kaskazini-Mashariki (Matunda, Chai, Katani)', descEN: 'North-Eastern Zone (Fruits, Tea, Sisal)' },
  { name: 'Zanzibar (Unguja)', lat: -6.165, lon: 39.198, descSW: 'Kanda ya Visiwani (Karafuu, Viungo, Mboga)', descEN: 'Zanzibar Island (Cloves, Spices, Vegetables)' },
  { name: 'Pemba', lat: -5.215, lon: 39.758, descSW: 'Kanda ya Visiwani (Karafuu, Mpunga, Mihogo)', descEN: 'Pemba Island (Cloves, Rice, Cassava)' }
];

export const WeatherPanel: React.FC<WeatherPanelProps> = ({
  weather,
  onRefreshWeather,
  isRefreshing,
  language,
}) => {
  const [selectedHubIndex, setSelectedHubIndex] = useState<number>(13); // Morogoro default
  const t = translations[language];

  const handleHubSelect = async (index: number) => {
    setSelectedHubIndex(index);
    const hub = TANZANIA_HUBS[index];
    await onRefreshWeather(hub.lat, hub.lon);
  };

  const getForecastIcon = (rainAmount: number) => {
    if (rainAmount > 8) return '🌧️';
    if (rainAmount > 2) return '🌦️';
    if (rainAmount > 0) return '🌦️';
    return '☀️';
  };

  // Select 6 featured agricultural hubs for quick action
  const FEATURED_INDICES = [2, 13, 0, 12, 15, 8]; // Dodoma, Morogoro, Arusha, Mbeya, Mwanza, Kilimanjaro

  return (
    <div className="space-y-6" id="weather-panel">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">🌦️ {t.wt_title}</h2>
          <p className="text-slate-500 text-sm">{t.wt_desc}</p>
        </div>
        <button
          id="btn-refresh-weather"
          onClick={() => handleHubSelect(selectedHubIndex)}
          disabled={isRefreshing}
          className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition shadow-sm disabled:opacity-50 cursor-pointer"
        >
          <RotateCw size={18} className={isRefreshing ? 'animate-spin' : ''} />
          {isRefreshing ? (language === 'SW' ? 'Inatafuta...' : 'Fetching...') : t.wt_refresh}
        </button>
      </div>

      {/* Featured Quick Selector Grid & Complete Dropdown */}
      <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4">
        <div>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">
            {language === 'SW' ? 'Vituo Vikubwa vya Kilimo (Featured Hubs)' : 'Major Agricultural Hubs (Featured)'}
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3" id="hub-selector">
            {FEATURED_INDICES.map((hubIdx) => {
              const hub = TANZANIA_HUBS[hubIdx];
              const isSelected = selectedHubIndex === hubIdx;
              return (
                <button
                  key={hub.name}
                  id={`hub-option-${hubIdx}`}
                  onClick={() => handleHubSelect(hubIdx)}
                  className={`p-3.5 rounded-xl border text-left flex flex-col justify-between transition cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-md'
                      : 'bg-white border-slate-200/60 hover:bg-slate-100/50 text-slate-700'
                  }`}
                >
                  <span className="text-xs font-extrabold leading-tight">{hub.name}</span>
                  <span className={`text-[9px] mt-1 line-clamp-1 ${isSelected ? 'text-emerald-100' : 'text-slate-400'}`}>
                    {hub.name === 'Dodoma' 
                      ? (language === 'SW' ? 'Makao Makuu' : 'Capital Hub') 
                      : (language === 'SW' ? 'Kituo Kikuu' : 'Core Center')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dropdown for ALL regions */}
        <div className="pt-2 border-t border-slate-200/60 flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <label className="text-xs font-black text-slate-500 uppercase tracking-wider shrink-0">
            {language === 'SW' ? '🔎 Chagua Mkoa wowote wa Tanzania:' : '🔎 Select any region in Tanzania:'}
          </label>
          <select
            value={selectedHubIndex}
            onChange={(e) => handleHubSelect(Number(e.target.value))}
            className="flex-1 w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 font-bold"
          >
            {TANZANIA_HUBS.map((hub, i) => (
              <option key={hub.name} value={i}>
                🇹🇿 {hub.name} — {language === 'SW' ? hub.descSW : hub.descEN}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Stats panel */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="md:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 uppercase tracking-widest font-bold">
              {language === 'SW' ? 'Kituo cha utabiri' : 'Observation Center'}
            </span>
            <h3 className="text-xl font-extrabold text-slate-800">{TANZANIA_HUBS[selectedHubIndex].name}</h3>
            <p className="text-slate-500 text-xs">
              Lat: {TANZANIA_HUBS[selectedHubIndex].lat}, Lon: {TANZANIA_HUBS[selectedHubIndex].lon}
            </p>
          </div>

          <div className="flex items-center gap-4 py-3">
            <span className="text-5xl">🌡️</span>
            <div>
              <h4 className="text-4xl font-black text-slate-800 font-mono">{weather.temperature}°C</h4>
              <p className="text-xs text-slate-400 font-medium">{t.wt_temp}</p>
            </div>
          </div>

          <div className="text-xs bg-slate-50 p-3 rounded-xl text-slate-500 flex items-center gap-2">
            <Compass size={14} className="text-emerald-600 shrink-0" />
            <span>
              {language === 'SW' 
                ? `Mionzi ya jua inasoma: ${weather.solarRadiation} MJ/m² leo.` 
                : `Solar irradiance measures: ${weather.solarRadiation} MJ/m² today.`}
            </span>
          </div>
        </div>

        {/* Climate Metrics cards */}
        <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between" id="metric-humidity">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg w-10 h-10 flex items-center justify-center">
              <Droplets size={20} />
            </div>
            <div className="mt-6">
              <span className="text-xs text-slate-400 font-semibold uppercase">{t.wt_humidity}</span>
              <h4 className="text-2xl font-black text-slate-800 font-mono mt-1">{weather.humidity}%</h4>
              <p className="text-slate-400 text-xs mt-1">
                {language === 'SW' ? 'Kiwango cha mvuke hewani' : 'Water vapor saturation'}
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between" id="metric-wind">
            <div className="p-2.5 bg-teal-50 text-teal-600 rounded-lg w-10 h-10 flex items-center justify-center">
              <Wind size={20} />
            </div>
            <div className="mt-6">
              <span className="text-xs text-slate-400 font-semibold uppercase">{t.wt_wind}</span>
              <h4 className="text-2xl font-black text-slate-800 font-mono mt-1">{weather.windSpeed} km/h</h4>
              <p className="text-slate-400 text-xs mt-1">
                {language === 'SW' ? 'Kasi ya uvukizaji majani' : 'Crop transpiration speed'}
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between" id="metric-rain">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg w-10 h-10 flex items-center justify-center">
              <CloudRain size={20} />
            </div>
            <div className="mt-6">
              <span className="text-xs text-slate-400 font-semibold uppercase">{t.wt_rain_today}</span>
              <h4 className="text-2xl font-black text-slate-800 font-mono mt-1">{weather.rainfall} mm</h4>
              <p className="text-slate-400 text-xs mt-1">
                {language === 'SW' ? 'Kiasi cha maji ya mvua' : 'Accumulated precipitation'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 7-day forecast table */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs" id="forecast-panel">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Map size={18} className="text-emerald-600" />
          {t.wt_forecast}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
          {weather.forecast.map((rain, i) => {
            const date = new Date();
            date.setDate(date.getDate() + i);
            const localeCode = language === 'SW' ? 'sw-TZ' : 'en-US';
            const dayName = date.toLocaleDateString(localeCode, { weekday: 'short' });
            const dayNum = date.toLocaleDateString(localeCode, { day: 'numeric', month: 'short' });

            return (
              <div
                key={i}
                className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-center flex flex-col justify-between space-y-2 hover:bg-slate-100/50 transition"
              >
                <div>
                  <p className="text-slate-700 text-xs font-bold capitalize">{dayName}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{dayNum}</p>
                </div>
                <span className="text-2xl my-1 block">{getForecastIcon(rain)}</span>
                <div>
                  <p className="text-xs font-extrabold text-slate-800 font-mono">{rain.toFixed(1)} mm</p>
                  <span className="text-[9px] font-semibold uppercase text-slate-400 font-mono">
                    {language === 'SW' ? 'Mvua' : 'Rain'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
