
import React, { useMemo } from 'react';
import { AppData, ItemCondition, ItemStatus } from '../types';
import { BarChart, Bar, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';

interface DashboardProps {
  data: AppData;
}

const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  const isAr = data.settings?.language === 'ar';

  const stats = useMemo(() => {
    const total = data.items.length;
    const inRepair = data.items.filter(i => i.status === ItemStatus.UNDER_REPAIR).length;
    
    const facilityCounts = data.facilities.map(f => ({
      name: f.name.split(' ')[0],
      count: data.items.filter(i => i.facilityId === f.id).length
    }));

    const conditionData = [
      { name: isAr ? 'جيد' : 'Good', value: data.items.filter(i => i.condition === ItemCondition.GOOD).length, color: '#10b981' },
      { name: isAr ? 'تالف' : 'Damaged', value: data.items.filter(i => i.condition === ItemCondition.DAMAGED).length, color: '#ef4444' },
      { name: isAr ? 'مصلح' : 'Repaired', value: data.items.filter(i => i.condition === ItemCondition.REPAIRED).length, color: '#f59e0b' },
    ];

    return { total, inRepair, facilityCounts, conditionData };
  }, [data, isAr]);

  const recentItems = [...data.items]
    .sort((a, b) => b.lastUpdated - a.lastUpdated)
    .slice(0, 3);

  return (
    <div className="space-y-8 pb-4">
      <header className="px-1">
        <p className="text-[10px] font-extrabold text-blue-600 uppercase tracking-widest mb-1">
          {isAr ? 'نظام تتبع الأصول' : 'Operational Intelligence'}
        </p>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          {isAr ? 'لوحة المعلومات' : 'Global Hub'}
        </h1>
      </header>

      <div className="bento-grid">
        {/* Inventory Total */}
        <div className="bento-item-large bg-white border border-slate-200 p-6 rounded-3xl shadow-sm relative overflow-hidden">
          <div className="absolute top-4 right-4 text-blue-100">
             <i className="fa-solid fa-box-open text-6xl"></i>
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{isAr ? 'إجمالي الأصول' : 'Asset Registry'}</p>
            <div className="flex items-baseline space-x-2">
              <span className="text-5xl font-black text-slate-900 tracking-tighter">{stats.total}</span>
              <span className="text-xs font-bold text-slate-400 uppercase">{isAr ? 'وحدة' : 'units'}</span>
            </div>
          </div>
        </div>

        {/* Maintenance */}
        <div className="card-surface p-6 rounded-3xl flex flex-col justify-between aspect-square">
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
            <i className="fa-solid fa-wrench text-sm"></i>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{isAr ? 'قيد الصيانة' : 'Repairs'}</p>
            <p className="text-3xl font-black text-red-600">{stats.inRepair}</p>
          </div>
        </div>

        {/* Health */}
        <div className="card-surface p-6 rounded-3xl flex flex-col justify-between aspect-square">
          <div className="flex-1 flex items-center justify-center">
             <div className="w-16 h-16">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.conditionData}
                      innerRadius={22}
                      outerRadius={30}
                      paddingAngle={4}
                      dataKey="value"
                      stroke="none"
                    >
                      {stats.conditionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
             </div>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{isAr ? 'الجاهزية' : 'Health'}</p>
            <p className="text-xl font-black text-slate-800">
               {Math.round((data.items.filter(i => i.condition === ItemCondition.GOOD).length / (stats.total || 1)) * 100)}%
            </p>
          </div>
        </div>

        {/* Map Chart */}
        <div className="bento-item-large card-surface p-6 rounded-3xl">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6">
            {isAr ? 'توزيع المواقع' : 'Deployment Map'}
          </h3>
          <div className="h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.facilityCounts}>
                <Bar dataKey="count" radius={[4, 4, 4, 4]} fill="#e2e8f0">
                  {stats.facilityCounts.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? "#2563eb" : "#cbd5e1"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <section className="space-y-4 px-1">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{isAr ? 'آخر النشاطات' : 'Registry Stream'}</h3>
        <div className="space-y-3">
          {recentItems.map(item => (
            <div key={item.id} className="bg-white border border-slate-200 p-4 rounded-2xl flex items-center space-x-4 rtl:space-x-reverse active:bg-slate-50 transition-colors">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs ${
                item.status === ItemStatus.UNDER_REPAIR ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
              }`}>
                <i className={`fa-solid ${item.status === ItemStatus.UNDER_REPAIR ? 'fa-bolt' : 'fa-cube'}`}></i>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-900 truncate text-sm">{item.name}</p>
                <p className="text-[10px] mono font-medium text-slate-400 uppercase tracking-tighter">{item.barcode}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-400">{new Date(item.lastUpdated).toLocaleDateString()}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
