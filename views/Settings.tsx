
import React, { useRef } from 'react';
import { AppData, AppSettings } from '../types';

interface SettingsProps {
  data: AppData;
  updateSettings: (settings: Partial<AppSettings>) => void;
  importData: (data: AppData) => void;
}

const Settings: React.FC<SettingsProps> = ({ data, updateSettings, importData }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const settings = data.settings || { language: 'en' };
  const isAr = settings.language === 'ar';

  const handleExport = () => {
    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `scan_ledger_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.items && json.facilities) {
          if (confirm(isAr ? 'هل أنت متأكد من الاستيراد؟' : 'Confirm data import?')) {
            importData(json);
          }
        }
      } catch (err) {
        alert("Corrupt file format.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8 pb-10">
      <header className="px-1">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          {isAr ? 'الإدارة' : 'System Admin'}
        </h1>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          {isAr ? 'إعدادات النظام' : 'Environment Controls'}
        </p>
      </header>

      <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 rtl:space-x-reverse">
            <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
              <i className="fa-solid fa-globe text-xl"></i>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">{isAr ? 'اللغة' : 'System Language'}</p>
              <p className="text-[10px] font-medium text-slate-400 uppercase">{isAr ? 'العربية' : 'English (US)'}</p>
            </div>
          </div>
          <select 
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold text-slate-700 outline-none"
            value={settings.language}
            onChange={(e) => updateSettings({ language: e.target.value as 'en' | 'ar' })}
          >
            <option value="en">ENGLISH</option>
            <option value="ar">العربية</option>
          </select>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2">{isAr ? 'البيانات' : 'Data Management'}</h3>
        
        <button 
          onClick={handleExport}
          className="w-full flex items-center justify-between p-4 bg-slate-50 rounded-2xl active:scale-95 transition-transform"
        >
          <div className="flex items-center space-x-4 rtl:space-x-reverse">
             <i className="fa-solid fa-cloud-arrow-down text-blue-600"></i>
             <span className="text-sm font-bold text-slate-700">{isAr ? 'تصدير النسخة' : 'Export Data Ledger'}</span>
          </div>
          <i className="fa-solid fa-chevron-right text-slate-300 text-xs"></i>
        </button>

        <button 
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center justify-between p-4 bg-slate-50 rounded-2xl active:scale-95 transition-transform"
        >
          <div className="flex items-center space-x-4 rtl:space-x-reverse">
             <i className="fa-solid fa-cloud-arrow-up text-blue-600"></i>
             <span className="text-sm font-bold text-slate-700">{isAr ? 'استيراد النسخة' : 'Restore from Backup'}</span>
          </div>
          <i className="fa-solid fa-chevron-right text-slate-300 text-xs"></i>
        </button>
        <input type="file" ref={fileInputRef} onChange={handleImport} accept=".json" className="hidden" />
      </section>
      
      <div className="text-center">
        <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Version 2.5.0-Build</p>
      </div>
    </div>
  );
};

export default Settings;
