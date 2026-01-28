
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AppData, ItemCondition, ItemStatus } from '../types';

interface ItemListProps {
  data: AppData;
}

const ItemList: React.FC<ItemListProps> = ({ data }) => {
  const [filter, setFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const isAr = data.settings?.language === 'ar';

  const filteredItems = useMemo(() => {
    return data.items.filter(item => {
      const searchLower = filter.toLowerCase();
      return (item.name.toLowerCase().includes(searchLower) || item.barcode.includes(filter)) &&
             (statusFilter === 'ALL' || item.status === statusFilter);
    });
  }, [data.items, filter, statusFilter]);

  return (
    <div className="space-y-6 pb-4">
      <header className="px-1">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          {isAr ? 'الأصول المسجلة' : 'Asset Ledger'}
        </h1>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          {filteredItems.length} {isAr ? 'عنصر' : 'records indexed'}
        </p>
      </header>

      {/* Modern Field Search */}
      <div className="relative px-1">
        <i className="fa-solid fa-magnifying-glass absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
        <input
          type="text"
          placeholder={isAr ? "البحث عن أصل..." : "Quick lookup..."}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-6 text-sm font-medium outline-none focus:ring-1 focus:ring-blue-600 transition-all text-slate-900"
        />
      </div>

      {/* Segmented Controls */}
      <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide px-1">
        {['ALL', ...Object.values(ItemStatus)].map(status => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`whitespace-nowrap px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-tight transition-all ${
              statusFilter === status 
                ? 'bg-slate-900 text-white' 
                : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            {status === 'ALL' ? (isAr ? 'الكل' : 'All') : status}
          </button>
        ))}
      </div>

      {/* Professional List Stream */}
      <div className="space-y-3">
        {filteredItems.map(item => (
          <Link
            key={item.id}
            to={`/items/${item.id}`}
            className="block card-surface p-5 rounded-2xl active:bg-slate-50 transition-colors"
          >
            <div className="flex justify-between items-start">
              <div className="space-y-1.5">
                <div className="flex items-center space-x-2 rtl:space-x-reverse">
                   <span className={`w-2 h-2 rounded-full ${
                     item.condition === ItemCondition.GOOD ? 'bg-emerald-500' :
                     item.condition === ItemCondition.DAMAGED ? 'bg-red-500' : 'bg-amber-500'
                   }`} />
                   <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{item.category}</p>
                </div>
                <h3 className="font-bold text-slate-900 text-base">{item.name}</h3>
                <p className="text-[10px] mono font-bold text-blue-600 uppercase">{item.barcode}</p>
              </div>
              
              <div className={`text-[8px] font-black px-2 py-0.5 rounded-md uppercase border ${
                  item.status === ItemStatus.IN_STOCK ? 'border-emerald-200 text-emerald-600' :
                  item.status === ItemStatus.UNDER_REPAIR ? 'border-red-200 text-red-600' : 'border-slate-200 text-slate-500'
               }`}>
                  {item.status}
               </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default ItemList;
