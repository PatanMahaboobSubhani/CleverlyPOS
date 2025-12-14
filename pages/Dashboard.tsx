import React, { useEffect, useState } from 'react';
import { Sale, Expense, Product } from '../types';
import { Card, Button } from '../components/UI';
import { GeminiService } from '../services/gemini';
import { DollarSign, TrendingUp, TrendingDown, ShoppingBag, Sparkles, AlertTriangle, Clock } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { t, Language } from '../services/translations';

interface DashboardProps {
  sales: Sale[];
  expenses: Expense[];
  products: Product[];
  language: Language;
}

export const Dashboard: React.FC<DashboardProps> = ({ sales, expenses, products, language }) => {
  const [insights, setInsights] = useState<string[]>([]);
  const [loadingInsights, setLoadingInsights] = useState(false);

  const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const profit = totalRevenue - totalExpenses;
  const today = new Date().toISOString().split('T')[0];
  const todaysSales = sales.filter(s => s.date.startsWith(today)).reduce((sum, s) => sum + s.total, 0);

  // Alerts logic
  const lowStockItems = products.filter(p => p.stock < 10);
  const expiringItems = products.filter(p => {
    if (!p.expiryDate) return false;
    const expiry = new Date(p.expiryDate);
    const now = new Date();
    const diffTime = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    return diffDays <= 7 && diffDays >= 0; // Expiring within 7 days
  });

  // Chart Data preparation
  const chartData = sales.slice(-10).map((sale, index) => ({
    name: `Order #${index + 1}`,
    amount: sale.total,
  }));

  const generateInsights = async () => {
    setLoadingInsights(true);
    const result = await GeminiService.analyzeSales(sales);
    if (result) {
      setInsights(result);
    }
    setLoadingInsights(false);
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{t('dashboard', language)}</h2>
          <p className="text-slate-500">{t('welcome', language)}</p>
        </div>
        <Button 
          onClick={generateInsights} 
          isLoading={loadingInsights}
          className="bg-gradient-to-r from-violet-600 to-indigo-600 border-0 text-white shadow-md hover:shadow-lg transition-all"
        >
          <Sparkles size={16} className="mr-2" />
          {t('getInsights', language)}
        </Button>
      </div>

      {/* Alerts Section */}
      {(lowStockItems.length > 0 || expiringItems.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           {lowStockItems.length > 0 && (
             <Card className="bg-orange-50 border-orange-100 p-4 flex items-start gap-3">
               <AlertTriangle className="text-orange-600 mt-1" size={20} />
               <div>
                 <h3 className="font-semibold text-orange-900">{t('lowStock', language)}</h3>
                 <p className="text-sm text-orange-800 mt-1">
                   {lowStockItems.length} items are running low on stock.
                 </p>
                 <div className="mt-2 flex flex-wrap gap-2">
                   {lowStockItems.slice(0, 3).map(p => (
                     <span key={p.id} className="text-xs bg-white/50 px-2 py-1 rounded text-orange-800 border border-orange-200">
                       {p.name} ({p.stock})
                     </span>
                   ))}
                   {lowStockItems.length > 3 && <span className="text-xs text-orange-800 pt-1">+{lowStockItems.length - 3} more</span>}
                 </div>
               </div>
             </Card>
           )}
           {expiringItems.length > 0 && (
             <Card className="bg-red-50 border-red-100 p-4 flex items-start gap-3">
               <Clock className="text-red-600 mt-1" size={20} />
               <div>
                 <h3 className="font-semibold text-red-900">{t('expiringStock', language)}</h3>
                 <p className="text-sm text-red-800 mt-1">
                   {expiringItems.length} items expiring within 7 days.
                 </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                   {expiringItems.slice(0, 3).map(p => (
                     <span key={p.id} className="text-xs bg-white/50 px-2 py-1 rounded text-red-800 border border-red-200">
                       {p.name} ({p.expiryDate})
                     </span>
                   ))}
                 </div>
               </div>
             </Card>
           )}
        </div>
      )}

      {/* AI Insights Section */}
      {insights.length > 0 && (
        <Card className="bg-indigo-50 border-indigo-100 p-6 animate-in slide-in-from-top-4">
          <h3 className="text-lg font-semibold text-indigo-900 mb-3 flex items-center">
            <Sparkles size={18} className="mr-2 text-indigo-600" />
            {t('insights', language)}
          </h3>
          <ul className="space-y-2">
            {insights.map((insight, idx) => (
              <li key={idx} className="flex items-start text-indigo-800 text-sm md:text-base">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 mr-2 flex-shrink-0"></span>
                {insight}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard 
          title={t('revenue', language)}
          value={`$${totalRevenue.toFixed(2)}`} 
          icon={<DollarSign size={20} className="text-green-600" />} 
          trend="+12%"
          trendUp={true}
        />
        <StatsCard 
          title={t('totalExpenses', language)}
          value={`$${totalExpenses.toFixed(2)}`} 
          icon={<TrendingDown size={20} className="text-red-600" />} 
          trend="+4%"
          trendUp={false}
        />
        <StatsCard 
          title={t('netProfit', language)}
          value={`$${profit.toFixed(2)}`} 
          icon={<TrendingUp size={20} className="text-blue-600" />} 
          trend="+8%"
          trendUp={true}
        />
        <StatsCard 
          title={t('todaysSales', language)}
          value={`$${todaysSales.toFixed(2)}`} 
          icon={<ShoppingBag size={20} className="text-purple-600" />} 
          subtext={`${sales.filter(s => s.date.startsWith(today)).length} ${t('orders', language)}`}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-6">{t('recentTrend', language)}</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" hide />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#1e293b' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#3b82f6" fillOpacity={1} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">{t('recentTrans', language)}</h3>
          <div className="space-y-4">
            {sales.slice(-5).reverse().map((sale) => (
              <div key={sale.id} className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                    <ShoppingBag size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">Order #{sale.id.slice(-4)}</p>
                    <p className="text-xs text-slate-500">{new Date(sale.date).toLocaleTimeString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-900">+${sale.total.toFixed(2)}</p>
                  <p className="text-xs text-slate-500 capitalize">{sale.paymentMethod}</p>
                </div>
              </div>
            ))}
            {sales.length === 0 && <p className="text-sm text-slate-500 text-center py-4">No recent sales.</p>}
          </div>
        </Card>
      </div>
    </div>
  );
};

const StatsCard: React.FC<{ 
  title: string; 
  value: string; 
  icon: React.ReactNode; 
  trend?: string;
  trendUp?: boolean;
  subtext?: string;
}> = ({ title, value, icon, trend, trendUp, subtext }) => (
  <Card className="p-6 hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between mb-4">
      <div className="p-2 bg-slate-50 rounded-lg">{icon}</div>
      {trend && (
        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
          trendUp ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {trend}
        </span>
      )}
    </div>
    <div>
      <p className="text-sm text-slate-500 font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
      {subtext && <p className="text-xs text-slate-400 mt-1">{subtext}</p>}
    </div>
  </Card>
);
