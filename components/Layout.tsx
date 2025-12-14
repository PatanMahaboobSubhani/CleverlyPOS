import React, { useEffect, useState } from 'react';
import { View } from '../types';
import { LayoutDashboard, ShoppingCart, Package, DollarSign, PieChart, Menu, LogOut, Users, Settings, Sun, Moon, X } from 'lucide-react';
import { t, Language } from '../services/translations';

interface LayoutProps {
  currentView: View;
  onNavigate: (view: View) => void;
  children: React.ReactNode;
  language: Language;
}

export const Layout: React.FC<LayoutProps> = ({ currentView, onNavigate, children, language }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Check initial dark mode preference
    if (document.documentElement.classList.contains('dark')) {
      setIsDarkMode(true);
    }
  }, []);

  const toggleDarkMode = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      setIsDarkMode(true);
    }
  };

  const navItems = [
    { id: 'dashboard', label: t('dashboard', language), icon: LayoutDashboard },
    { id: 'pos', label: t('pos', language), icon: ShoppingCart },
    { id: 'inventory', label: t('inventory', language), icon: Package },
    { id: 'expenses', label: t('expenses', language), icon: DollarSign },
    { id: 'staff', label: t('staff', language), icon: Users },
    { id: 'reports', label: t('reports', language), icon: PieChart },
    { id: 'settings', label: t('settings', language), icon: Settings },
  ];

  // Primary mobile navigation items
  const bottomNavItems = [
    { id: 'dashboard', label: t('home', language), icon: LayoutDashboard },
    { id: 'pos', label: t('billing', language), icon: ShoppingCart },
    { id: 'inventory', label: t('stock', language), icon: Package },
    { id: 'expenses', label: t('expense', language), icon: DollarSign },
  ];

  const handleNav = (view: View) => {
    onNavigate(view);
    setIsMobileMenuOpen(false);
  };

  const isMoreActive = !bottomNavItems.find(item => item.id === currentView);

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden transition-colors duration-200">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-300 border-r border-slate-800 z-10">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">C</span>
            </div>
            CleverlyPOS
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNav(item.id as View)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                currentView === item.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800">
           <button 
             onClick={toggleDarkMode}
             className="flex items-center gap-3 px-4 py-3 w-full rounded-lg hover:bg-slate-800 hover:text-white transition-all text-left mb-2"
           >
             {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
             <span className="font-medium">{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
           </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full w-full relative">
        {/* Mobile Header - Minimal */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 z-20 shadow-sm">
          <div className="flex items-center gap-2 font-bold text-lg text-slate-900 dark:text-white">
             <div className="w-7 h-7 bg-blue-600 rounded-md flex items-center justify-center">
              <span className="text-white font-bold text-sm">C</span>
            </div>
            CleverlyPOS
          </div>
          <button onClick={toggleDarkMode} className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
               {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto bg-slate-50 dark:bg-slate-950 transition-colors duration-200 pb-20 md:pb-0">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center px-2 h-16 z-30 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          {bottomNavItems.map(item => (
            <button 
              key={item.id}
              onClick={() => handleNav(item.id as View)}
              className={`flex-1 flex flex-col items-center justify-center h-full space-y-1 active:scale-95 transition-transform ${
                currentView === item.id 
                  ? 'text-blue-600 dark:text-blue-400' 
                  : 'text-slate-500 dark:text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'
              }`}
            >
              <item.icon size={20} strokeWidth={currentView === item.id ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          ))}
          {/* More Menu Button */}
          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className={`flex-1 flex flex-col items-center justify-center h-full space-y-1 active:scale-95 transition-transform ${
              isMoreActive || isMobileMenuOpen
                ? 'text-blue-600 dark:text-blue-400' 
                : 'text-slate-500 dark:text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'
            }`}
          >
            <Menu size={20} strokeWidth={isMoreActive || isMobileMenuOpen ? 2.5 : 2} />
            <span className="text-[10px] font-medium">{t('menu', language)}</span>
          </button>
        </div>

        {/* Mobile "More" Drawer */}
        {isMobileMenuOpen && (
          <div className="absolute inset-0 z-40 md:hidden">
            {/* Backdrop */}
            <div 
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200"
              onClick={() => setIsMobileMenuOpen(false)}
            ></div>
            
            {/* Drawer Content */}
            <div className="absolute right-0 top-0 bottom-0 w-3/4 max-w-sm bg-white dark:bg-slate-900 shadow-2xl animate-in slide-in-from-right duration-200 flex flex-col">
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                 <h2 className="font-bold text-lg text-slate-900 dark:text-white">{t('menu', language)}</h2>
                 <button 
                   onClick={() => setIsMobileMenuOpen(false)} 
                   className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                 >
                   <X size={24} />
                 </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2">Apps</p>
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id as View)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      currentView === item.id 
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 font-medium' 
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <item.icon size={20} />
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="p-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center font-bold text-blue-700 dark:text-blue-300">
                    S
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="font-medium text-slate-900 dark:text-white truncate">Store Admin</p>
                    <p className="text-xs text-slate-500 dark:text-slate-500">manager@store.com</p>
                  </div>
                  <LogOut size={18} className="text-slate-400" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};