import React, { useState, useEffect } from 'react';
import { StoreProfile } from '../types';
import { StorageService } from '../services/storage';
import { Card, Button, Input } from '../components/UI';
import { Save, Store, Languages, LogOut } from 'lucide-react';
import { t, Language } from '../services/translations';

interface SettingsProps {
  onLanguageChange?: (lang: Language) => void;
  currentLanguage?: Language;
  onLogout: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ onLanguageChange, currentLanguage = 'en', onLogout }) => {
  const [profile, setProfile] = useState<StoreProfile>({
    name: '',
    currency: '',
    taxRate: 0,
    gstin: '',
    address: '',
    phone: '',
    language: 'en'
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setProfile(StorageService.getProfile());
  }, []);

  const handleSave = () => {
    StorageService.saveProfile(profile);
    if (onLanguageChange && profile.language) {
      onLanguageChange(profile.language);
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{t('settings', currentLanguage)}</h2>
        <p className="text-slate-500 dark:text-slate-400">Manage your store profile and configurations.</p>
      </div>

      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-700">
           <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
             <Store size={24} />
           </div>
           <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{t('storeProfile', currentLanguage)}</h3>
        </div>
        
        <div className="space-y-4">
          <Input 
            label="Store Name" 
            value={profile.name} 
            onChange={e => setProfile({...profile, name: e.target.value})}
            placeholder="e.g. My Supermarket"
          />

          {/* Language Selector */}
          <div className="flex flex-col space-y-1 w-full">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <Languages size={14} /> {t('language', currentLanguage)}
            </label>
            <select 
              className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:border-slate-600 dark:text-white"
              value={profile.language}
              onChange={e => setProfile({...profile, language: e.target.value as Language})}
            >
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
              <option value="te">తెలుగు (Telugu)</option>
              <option value="ur">اردو (Urdu)</option>
              <option value="ml">മലയാളം (Malayalam)</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="mr">मराठी (Marathi)</option>
              <option value="ne">नेपाली (Nepali)</option>
              <option value="bn">বাংলা (Bengali)</option>
              <option value="gu">ગુજરાતી (Gujarati)</option>
              <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
            </select>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input 
                label="GSTIN (Tax ID)" 
                value={profile.gstin || ''} 
                onChange={e => setProfile({...profile, gstin: e.target.value})}
                placeholder="GSTIN Number"
            />
            <Input 
                label="Phone Number" 
                value={profile.phone || ''} 
                onChange={e => setProfile({...profile, phone: e.target.value})}
                placeholder="Official Contact"
            />
          </div>

          <Input 
            label="Address" 
            value={profile.address || ''} 
            onChange={e => setProfile({...profile, address: e.target.value})}
            placeholder="Store Address for receipts"
          />

          <div className="grid grid-cols-2 gap-4">
             <Input 
                label="Currency Symbol" 
                value={profile.currency} 
                onChange={e => setProfile({...profile, currency: e.target.value})}
                className="font-mono"
            />
             <Input 
                label="Default Tax Rate (0.18 = 18%)" 
                type="number" 
                step="0.01"
                value={profile.taxRate} 
                onChange={e => setProfile({...profile, taxRate: parseFloat(e.target.value)})}
            />
          </div>

          <div className="pt-4 flex items-center justify-between">
             <p className="text-sm text-slate-500 dark:text-slate-400">
               These details will appear on your printed receipts and invoices.
             </p>
             <Button onClick={handleSave} className="w-32">
               {saved ? t('saved', currentLanguage) : <><Save size={16} className="mr-2" /> {t('save', currentLanguage)}</>}
             </Button>
          </div>
        </div>
      </Card>

      <Card className="p-6 border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-900/20">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
                <h3 className="text-lg font-semibold text-red-700 dark:text-red-400">Session Management</h3>
                <p className="text-sm text-red-600/80 dark:text-red-400/80">
                    Securely lock your session. You will need to enter your PIN to access the app again.
                </p>
            </div>
            <Button variant="danger" onClick={onLogout} className="w-full md:w-auto">
                <LogOut size={18} className="mr-2" /> Log Out
            </Button>
        </div>
      </Card>
    </div>
  );
};
