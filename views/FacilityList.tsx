
import React, { useState } from 'react';
import { AppData, Facility } from '../types';

interface FacilityListProps {
  data: AppData;
  addFacility: (name: string, location: string) => void;
  deleteFacility: (id: string) => void;
}

const FacilityList: React.FC<FacilityListProps> = ({ data, addFacility, deleteFacility }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newLoc, setNewLoc] = useState('');
  const isAr = data.settings?.language === 'ar';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addFacility(newName, newLoc);
    setIsAdding(false);
    setNewName('');
    setNewLoc('');
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">{isAr ? 'المواقع' : 'Facilities'}</h1>
          <p className="text-sm text-slate-500">{isAr ? 'أماكن تخزين الأصول' : 'Asset storage locations'}</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-indigo-600 text-white w-10 h-10 rounded-full flex items-center justify-center shadow-md active:scale-95 transition-transform"
        >
          <i className="fa-solid fa-plus"></i>
        </button>
      </header>

      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-white p-5 rounded-3xl border-2 border-indigo-100 space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mx-1">{isAr ? 'اسم الموقع' : 'Facility Name'}</label>
            <input
              required
              className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900"
              placeholder={isAr ? 'مثال: المستودع الرئيسي' : 'e.g. East Wing Depot'}
              value={newName}
              onChange={e => setNewName(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mx-1">{isAr ? 'العنوان / الموقع الجغرافي' : 'Address / Geo'}</label>
            <input
              required
              className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900"
              placeholder={isAr ? 'مثال: شارع المستودعات' : 'e.g. 123 Storage Rd'}
              value={newLoc}
              onChange={e => setNewLoc(e.target.value)}
            />
          </div>
          <div className="flex space-x-2 rtl:space-x-reverse pt-2">
            <button type="button" onClick={() => setIsAdding(false)} className="flex-1 py-3 text-sm font-bold text-slate-500">{isAr ? 'إلغاء' : 'Cancel'}</button>
            <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold">{isAr ? 'إضافة الموقع' : 'Add Location'}</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {data.facilities.map(facility => {
          const itemCount = data.items.filter(i => i.facilityId === facility.id).length;
          return (
            <div key={facility.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
              <div className="flex items-center space-x-4 rtl:space-x-reverse">
                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400">
                   <i className="fa-solid fa-building text-lg"></i>
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">{facility.name}</h3>
                  <p className="text-[10px] text-slate-400 uppercase font-medium">{facility.location}</p>
                </div>
              </div>
              <div className="text-right rtl:text-left">
                <p className="text-lg font-bold text-indigo-600">{itemCount}</p>
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">{isAr ? 'أصول' : 'Assets'}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FacilityList;
