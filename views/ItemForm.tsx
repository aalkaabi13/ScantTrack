
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { AppData, Item, ItemCondition, ItemStatus } from '../types';

interface ItemFormProps {
  data: AppData;
  addItem: (item: Omit<Item, 'id' | 'dateAdded' | 'lastUpdated'>) => boolean;
  updateItem: (id: string, updates: Partial<Item>) => boolean;
}

const ItemForm: React.FC<ItemFormProps> = ({ data, addItem, updateItem }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const scannedCode = query.get('barcode') || '';
  
  const isEditing = !!id;
  const existingItem = data.items.find(i => i.id === id);
  const isAr = data.settings?.language === 'ar';

  const [showErrorModal, setShowErrorModal] = useState(false);
  const [duplicateItem, setDuplicateItem] = useState<Item | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    barcode: scannedCode,
    serialNumber: scannedCode, 
    condition: ItemCondition.GOOD,
    status: ItemStatus.IN_STOCK,
    facilityId: data.facilities[0]?.id || ''
  });

  const quickCategories = [
    { en: 'Electronics', ar: 'إلكترونيات' },
    { en: 'Network', ar: 'شبكات' },
    { en: 'IT Hardware', ar: 'أجهزة تقنية' },
    { en: 'Furniture', ar: 'أثاث' },
    { en: 'Tools', ar: 'أدوات' },
    { en: 'Medical', ar: 'معدات طبية' },
    { en: 'Safety Gear', ar: 'معدات سلامة' }
  ];

  useEffect(() => {
    if (isEditing && existingItem) {
      setFormData({
        name: existingItem.name,
        category: existingItem.category,
        barcode: existingItem.barcode,
        serialNumber: existingItem.serialNumber,
        condition: existingItem.condition,
        status: existingItem.status,
        facilityId: existingItem.facilityId
      });
    } else if (scannedCode) {
      setFormData(prev => ({
        ...prev,
        barcode: scannedCode,
        serialNumber: scannedCode
      }));
    }
  }, [isEditing, existingItem, scannedCode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const existing = data.items.find(item => 
      (item.barcode === formData.barcode || item.serialNumber === formData.serialNumber) && item.id !== id
    );

    if (existing) {
      setDuplicateItem(existing);
      setShowErrorModal(true);
      return;
    }

    let success = false;
    if (isEditing) {
      success = updateItem(id!, formData);
    } else {
      success = addItem(formData);
    }
    if (success) {
      navigate('/items');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <header className="flex items-center space-x-4 rtl:space-x-reverse">
        <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-600">
          <i className={`fa-solid ${isAr ? 'fa-chevron-right' : 'fa-chevron-left'}`}></i>
        </button>
        <h1 className="text-xl font-bold text-slate-900">
          {isEditing ? (isAr ? 'تعديل الأصل' : 'Edit Asset') : (isAr ? 'أصل جديد' : 'New Asset')}
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mx-1">{isAr ? 'اسم الأصل' : 'Asset Name'}</label>
          <input
            required
            type="text"
            className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm text-slate-900"
            placeholder={isAr ? 'مثال: لابتوب ديل' : 'e.g. Dell Latitude 5420'}
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
          />
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mx-1">{isAr ? 'الرقم التسلسلي / الباركود' : 'Serial Number / Barcode'}</label>
          <div className="relative flex items-center">
            <input
              required
              type="text"
              className={`w-full bg-white border border-slate-200 rounded-2xl p-4 ${isAr ? 'pl-12' : 'pr-12'} text-sm focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm text-slate-900`}
              placeholder="SN-XXXX-XXXX"
              value={formData.barcode}
              onChange={e => setFormData({...formData, barcode: e.target.value, serialNumber: e.target.value})}
            />
            <Link 
              to="/scan"
              className={`absolute ${isAr ? 'left-3' : 'right-3'} w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center active:scale-90 transition-transform`}
            >
              <i className="fa-solid fa-camera"></i>
            </Link>
          </div>
          <p className="text-[9px] text-slate-400 mt-1 mx-1 italic">{isAr ? 'يُستخدم هذا المعرف للبحث والمسح الضوئي.' : 'This ID is used for both searching and scanning.'}</p>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mx-1">{isAr ? 'الفئة' : 'Category'}</label>
          <div className="flex space-x-2 rtl:space-x-reverse overflow-x-auto pb-1 scrollbar-hide">
            {quickCategories.map(cat => (
              <button
                key={cat.en}
                type="button"
                onClick={() => setFormData({...formData, category: cat.en})}
                className={`whitespace-nowrap px-3 py-1.5 rounded-full text-[10px] font-bold uppercase transition-all border ${
                  formData.category === cat.en 
                  ? 'bg-indigo-600 border-indigo-600 text-white' 
                  : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                {isAr ? cat.ar : cat.en}
              </button>
            ))}
          </div>
          <input
            required
            type="text"
            className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm text-slate-900"
            placeholder={isAr ? 'أو اكتب فئة مخصصة...' : 'Or type custom category...'}
            value={formData.category}
            onChange={e => setFormData({...formData, category: e.target.value})}
          />
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mx-1">{isAr ? 'الموقع المخصص' : 'Assigned Facility'}</label>
          <select
            className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm appearance-none text-slate-900"
            value={formData.facilityId}
            onChange={e => setFormData({...formData, facilityId: e.target.value})}
          >
            {data.facilities.map(f => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mx-1">{isAr ? 'الحالة الفنية' : 'Condition'}</label>
            <select
                className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm text-slate-900"
                value={formData.condition}
                onChange={e => setFormData({...formData, condition: e.target.value as ItemCondition})}
            >
                {Object.values(ItemCondition).map(c => <option key={c} value={c}>{isAr && c === 'Good' ? 'ممتاز' : isAr && c === 'Damaged' ? 'تالف' : isAr && c === 'Repaired' ? 'تم إصلاحه' : c}</option>)}
            </select>
            </div>
            <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mx-1">{isAr ? 'الحالة التشغيلية' : 'Status'}</label>
            <select
                className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm text-slate-900"
                value={formData.status}
                onChange={e => setFormData({...formData, status: e.target.value as ItemStatus})}
            >
                {Object.values(ItemStatus).map(s => <option key={s} value={s}>{isAr && s === 'In Stock' ? 'متوفر' : isAr && s === 'Assigned to Facility' ? 'مخصص' : isAr && s === 'Under Repair' ? 'قيد الإصلاح' : s}</option>)}
            </select>
            </div>
        </div>

        <button 
          type="submit"
          className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg active:scale-[0.98] transition-all"
        >
          {isEditing ? (isAr ? 'حفظ التغييرات' : 'Save Changes') : (isAr ? 'تسجيل الأصل' : 'Register Asset')}
        </button>
      </form>

      {/* Error Popup Modal */}
      {showErrorModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-6">
          <div className="bg-white w-full max-w-sm rounded-[2rem] p-8 space-y-6 shadow-2xl animate-in fade-in zoom-in duration-300">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center text-rose-600">
                <i className="fa-solid fa-triangle-exclamation text-3xl"></i>
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-black text-slate-800">
                  {isAr ? 'تنبيه: عنصر مكرر' : 'Duplicate Found'}
                </h2>
                <p className="text-sm text-slate-500">
                  {isAr 
                    ? `الرقم "${formData.barcode}" مسجل بالفعل لـ "${duplicateItem?.name}".` 
                    : `The ID "${formData.barcode}" is already registered to "${duplicateItem?.name}".`}
                </p>
              </div>
            </div>
            
            <div className="flex flex-col space-y-2">
              <button 
                onClick={() => {
                  if (duplicateItem) navigate(`/items/${duplicateItem.id}`);
                }}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl text-sm font-bold shadow-lg active:scale-[0.98] transition-all"
              >
                {isAr ? 'عرض العنصر الموجود' : 'View Existing Asset'}
              </button>
              <button 
                onClick={() => setShowErrorModal(false)}
                className="w-full py-4 bg-slate-100 text-slate-600 rounded-2xl text-sm font-bold active:scale-[0.98] transition-all"
              >
                {isAr ? 'تغيير الرقم' : 'Change ID'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemForm;
