
import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AppData, ItemCondition, ItemStatus, HistoryRecord } from '../types';

interface ItemDetailProps {
  data: AppData;
  updateItem: (id: string, updates: Partial<any>) => void;
  deleteItem: (id: string) => void;
}

const ItemDetail: React.FC<ItemDetailProps> = ({ data, updateItem, deleteItem }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isNoteModalOpen, setNoteModalOpen] = useState(false);
  const [noteContent, setNoteContent] = useState('');
  const isAr = data.settings?.language === 'ar';

  const item = data.items.find(i => i.id === id);
  const facility = data.facilities.find(f => f.id === item?.facilityId);
  
  const history = data.history
    .filter(h => h.itemId === id)
    .sort((a, b) => b.timestamp - a.timestamp);

  if (!item) return <div className="p-8 text-center text-slate-400">Not found</div>;

  const handleSendToRepair = () => updateItem(item.id, { status: ItemStatus.UNDER_REPAIR, condition: ItemCondition.DAMAGED });
  const handleReturnFromRepair = () => updateItem(item.id, { status: ItemStatus.IN_STOCK, condition: ItemCondition.REPAIRED });

  return (
    <div className="space-y-8 animate-view">
      <header className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="w-12 h-12 deep-glass rounded-2xl flex items-center justify-center text-slate-400">
          <i className={`fa-solid ${isAr ? 'fa-chevron-right' : 'fa-chevron-left'}`}></i>
        </button>
        <div className="flex space-x-2 rtl:space-x-reverse">
          <Link to={`/items/edit/${item.id}`} className="w-12 h-12 deep-glass rounded-2xl flex items-center justify-center text-sky-500">
            <i className="fa-solid fa-sliders"></i>
          </Link>
          <button onClick={() => confirm('Wipe Entry?') && (deleteItem(item.id), navigate('/items'))} className="w-12 h-12 deep-glass rounded-2xl flex items-center justify-center text-rose-500">
            <i className="fa-solid fa-trash-alt"></i>
          </button>
        </div>
      </header>

      {/* Technical Tag View */}
      <div className="deep-glass rounded-[2.5rem] p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/5 blur-3xl rounded-full" />
        
        <div className="relative z-10 space-y-8">
          <div className="flex justify-between items-start">
             <div>
                <p className="text-[10px] font-black text-sky-500 uppercase tracking-[0.4em] mb-1">{item.category}</p>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter leading-none">{item.name}</h1>
             </div>
             <i className="fa-solid fa-barcode text-4xl text-slate-100 dark:text-slate-800"></i>
          </div>

          <div className="grid grid-cols-2 gap-6 border-y border-slate-100 dark:border-slate-800/50 py-6">
             <div className="space-y-1">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{isAr ? 'المعرف الرقمي' : 'Global ID'}</p>
                <p className="text-sm mono font-bold text-slate-700 dark:text-slate-300 tracking-tight">{item.barcode}</p>
             </div>
             <div className="space-y-1 text-right">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{isAr ? 'حالة التشغيل' : 'Operational'}</p>
                <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase ${
                  item.status === ItemStatus.IN_STOCK ? 'bg-teal-500/10 text-teal-600' : 'bg-sky-500/10 text-sky-600'
                }`}>{item.status}</span>
             </div>
          </div>

          <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-400">
                    <i className="fa-solid fa-server"></i>
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">{isAr ? 'الموقع' : 'HUB ASSIGNMENT'}</p>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{facility?.name || 'Unassigned'}</p>
                  </div>
              </div>
              <Link to={`/transfer/${item.id}`} className="bg-slate-900 dark:bg-slate-50 text-white dark:text-slate-900 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest">
                {isAr ? 'نقل' : 'Move'}
              </Link>
          </div>
        </div>
      </div>

      {/* Logic Actions */}
      <div className="grid grid-cols-2 gap-3">
         <button 
           onClick={item.status === ItemStatus.UNDER_REPAIR ? handleReturnFromRepair : handleSendToRepair}
           className={`p-6 rounded-[2rem] flex flex-col items-center justify-center space-y-2 transition-all active:scale-95 ${
             item.status === ItemStatus.UNDER_REPAIR ? 'bg-teal-500 text-white' : 'bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800'
           }`}
         >
            <i className={`fa-solid ${item.status === ItemStatus.UNDER_REPAIR ? 'fa-check-circle' : 'fa-tools'} text-xl`}></i>
            <span className="text-[10px] font-black uppercase tracking-widest">{item.status === ItemStatus.UNDER_REPAIR ? (isAr ? 'تم الإصلاح' : 'Restore') : (isAr ? 'صيانة' : 'Repair')}</span>
         </button>
         
         <button 
           onClick={() => setNoteModalOpen(true)}
           className="p-6 deep-glass rounded-[2rem] flex flex-col items-center justify-center space-y-2 active:scale-95 transition-all"
         >
            <i className="fa-solid fa-keyboard text-xl text-slate-400"></i>
            <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">{isAr ? 'ملاحظة' : 'Log Note'}</span>
         </button>
      </div>

      {/* Vertical Log */}
      <section className="space-y-4 px-1">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">{isAr ? 'سجل الأمان' : 'Node History'}</h3>
        <div className="space-y-6 border-l border-slate-200 dark:border-slate-800 ml-3 rtl:mr-3 pl-6 rtl:pr-6">
           {history.map((record, idx) => (
             <div key={record.id} className="relative">
                <div className={`absolute top-1 -left-[1.85rem] rtl:-right-[1.85rem] w-3 h-3 rounded-full border-2 border-white dark:border-slate-950 ${idx === 0 ? 'bg-sky-500 shadow-[0_0_8px_rgba(14,165,233,0.6)]' : 'bg-slate-200 dark:bg-slate-800'}`} />
                <div className="space-y-1">
                   <p className="text-[9px] font-black text-slate-400 uppercase mono">{new Date(record.timestamp).toLocaleString()}</p>
                   <p className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-tighter">
                      {record.type} <span className="text-slate-400 mx-1">→</span> <span className="text-sky-500">{record.newValue}</span>
                   </p>
                   {record.note && <p className="text-[11px] text-slate-500 bg-white dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800 mt-2">"{record.note}"</p>}
                </div>
             </div>
           ))}
        </div>
      </section>

      {/* Modal Re-style */}
      {isNoteModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[100] flex items-end">
           <div className="w-full bg-white dark:bg-slate-900 rounded-t-[2.5rem] p-8 space-y-6 animate-view">
              <div className="flex justify-between items-center">
                 <h2 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">{isAr ? 'إضافة سجل' : 'Commit Log'}</h2>
                 <button onClick={() => setNoteModalOpen(false)} className="w-10 h-10 deep-glass rounded-full flex items-center justify-center text-slate-400">
                    <i className="fa-solid fa-times"></i>
                 </button>
              </div>
              <textarea 
                className="w-full h-32 bg-slate-50 dark:bg-slate-950 rounded-2xl p-5 text-sm focus:ring-1 focus:ring-sky-500 outline-none text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                placeholder="Enter log entry..."
                value={noteContent}
                onChange={e => setNoteContent(e.target.value)}
              />
              <button 
                onClick={() => { updateItem(item.id, { note: noteContent }); setNoteModalOpen(false); setNoteContent(''); }}
                className="w-full py-5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black uppercase tracking-widest active:scale-95 transition-all shadow-xl"
              >
                 {isAr ? 'حفظ السجل' : 'Execute Sync'}
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default ItemDetail;
