import React, { useState } from 'react';
import { Farmer, Crop } from '../types';
import { Search, Plus, Trash2, Phone, MapPin, Calendar, UserX } from 'lucide-react';
import { translations } from '../translations';

interface FarmersListProps {
  farmers: Farmer[];
  crops: Crop[];
  onOpenAddFarmer: () => void;
  onDeleteFarmer: (farmerId: number) => void;
  currentUser?: any;
  language: 'SW' | 'EN';
}

export const FarmersList: React.FC<FarmersListProps> = ({
  farmers,
  crops,
  onOpenAddFarmer,
  onDeleteFarmer,
  currentUser,
  language,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const t = translations[language];

  const filteredFarmers = farmers.filter((farmer) => {
    const searchString = `${farmer.name} ${farmer.phone} ${farmer.region} ${farmer.district} ${farmer.village}`.toLowerCase();
    return searchString.includes(searchTerm.toLowerCase());
  });

  const getFarmerCrops = (farmerId: number) => {
    return crops.filter((crop) => crop.farmerId === farmerId);
  };

  return (
    <div className="space-y-6" id="farmers-list">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">👤 {t.fm_title}</h2>
          <p className="text-slate-500 text-sm">{t.fm_desc}</p>
        </div>
        <button
          id="btn-add-farmer-open"
          onClick={onOpenAddFarmer}
          className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition shadow-sm cursor-pointer"
        >
          <Plus size={18} />
          {t.fm_new_btn}
        </button>
      </div>

      {/* Search Input */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
          <Search size={18} />
        </span>
        <input
          id="search-farmers"
          type="text"
          placeholder={t.fm_search_placeholder}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm transition"
        />
      </div>

      {/* Farmers Grid */}
      {filteredFarmers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="farmers-grid">
          {filteredFarmers.map((farmer) => {
            const farmerCrops = getFarmerCrops(farmer.id);
            return (
              <div
                key={farmer.id}
                id={`farmer-card-${farmer.id}`}
                className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs flex flex-col justify-between hover:border-slate-200 transition"
              >
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">{farmer.name}</h3>
                      <span className="text-slate-400 text-xs font-mono">ID: {farmer.id}</span>
                    </div>
                    {!currentUser?.adminId && (
                      <button
                        id={`btn-delete-farmer-${farmer.id}`}
                        onClick={() => onDeleteFarmer(farmer.id)}
                        title={language === 'SW' ? 'Futa Mkulima' : 'Delete Farmer'}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>

                  <div className="mt-4 space-y-2.5 text-slate-600 text-sm">
                    <div className="flex items-center gap-2">
                      <Phone size={15} className="text-slate-400" />
                      <a href={`tel:${farmer.phone}`} className="hover:text-emerald-700 hover:underline">
                        {farmer.phone || 'N/A'}
                      </a>
                    </div>

                    <div className="flex items-start gap-2">
                      <MapPin size={15} className="text-slate-400 mt-0.5" />
                      <div>
                        <p className="font-medium text-slate-700">
                          {farmer.region}, {farmer.district}
                        </p>
                        <p className="text-xs text-slate-500">
                          {language === 'SW' ? `Kijiji cha ${farmer.village || 'N/A'}` : `Village: ${farmer.village || 'N/A'}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Calendar size={13} />
                      <span>
                        {language === 'SW' ? 'Tarehe ya Usajili: ' : 'Registered Date: '} 
                        {new Date(farmer.registeredDate).toLocaleDateString(language === 'SW' ? 'sw-TZ' : 'en-US')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Crop Tags */}
                <div className="mt-5 pt-4 border-t border-slate-50">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    {language === 'SW' ? `Mazao yanayolimiwa (${farmerCrops.length})` : `Cultivated Crops (${farmerCrops.length})`}
                  </h4>
                  {farmerCrops.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {farmerCrops.map((crop) => (
                        <span
                          key={crop.id}
                          className="text-xs bg-emerald-50 text-emerald-800 font-medium px-2 py-0.5 rounded-md"
                        >
                          {crop.cropName.charAt(0).toUpperCase() + crop.cropName.slice(1)}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">
                      {language === 'SW' ? 'Hakuna mazao bado.' : 'No crops yet.'}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-xl p-12 text-center max-w-md mx-auto" id="no-farmers-box">
          <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserX size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-800">
            {language === 'SW' ? 'Hakuna Mkulima Aliyepatikana' : 'No Farmers Found'}
          </h3>
          <p className="text-slate-500 text-sm mt-1">
            {language === 'SW' ? 'Jaribu kutafuta kwa herufi tofauti au bonyeza "Sajili Mkulima Jipya" hapo juu.' : 'Try a different search query or click "Register New Farmer" above.'}
          </p>
        </div>
      )}
    </div>
  );
};
