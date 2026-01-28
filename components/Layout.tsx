
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AppData } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  data: AppData;
}

const Layout: React.FC<LayoutProps> = ({ children, data }) => {
  const location = useLocation();
  const isAr = data.settings?.language === 'ar';

  const navItems = [
    { path: '/', label: isAr ? 'الرئيسية' : 'Summary', icon: 'fa-chart-simple' },
    { path: '/items', label: isAr ? 'المخزون' : 'Assets', icon: 'fa-boxes-stacked' },
    { path: '/facilities', label: isAr ? 'المواقع' : 'Locations', icon: 'fa-map-pin' },
    { path: '/settings', label: isAr ? 'الإعدادات' : 'Admin', icon: 'fa-user-gear' },
  ];

  return (
    <div className="flex flex-col min-h-screen max-w-md mx-auto relative transition-colors duration-500 pb-32">
      <main className="flex-1 overflow-y-auto px-5 pt-8 animate-view">
        {children}
      </main>

      {/* Professional Nav Dock */}
      <div className="fixed bottom-0 left-0 right-0 z-50 max-w-md mx-auto">
        <nav className="h-20 nav-dock flex items-center justify-around px-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center justify-center w-16 h-16 transition-colors duration-200 ${
                  isActive ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <i className={`fa-solid ${item.icon} text-lg mb-1`}></i>
                <span className="text-[10px] font-bold uppercase tracking-tighter">
                  {item.label}
                </span>
              </Link>
            );
          })}
          
          <div className="w-px h-8 bg-slate-200 mx-1" />
          
          <Link
            to="/scan"
            className="w-14 h-14 btn-primary rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-all"
          >
            <i className="fa-solid fa-expand text-xl"></i>
          </Link>
        </nav>
      </div>
    </div>
  );
};

export default Layout;
