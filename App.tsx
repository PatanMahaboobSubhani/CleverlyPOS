import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { POS } from './pages/POS';
import { Inventory } from './pages/Inventory';
import { Expenses } from './pages/Expenses';
import { StaffPage } from './pages/Staff';
import { Settings } from './pages/Settings';
import { Auth } from './pages/Auth';
import { View, Product, Sale, Expense, Staff } from './types';
import { StorageService } from './services/storage';
import { Language } from './services/translations';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    // Check if user exists and is not locked
    const user = StorageService.getUser();
    
    // We don't automatically set isAuthenticated to true here because 
    // we want to force PIN entry on every refresh/reload as per "user has to log in every time"
    // However, if there is NO user at all, we show auth screen.
    // If there IS a user, we still show Auth screen (at PIN_LOGIN step handled inside Auth component).
    
    // Load data from storage on mount
    setProducts(StorageService.getProducts());
    setSales(StorageService.getSales());
    setExpenses(StorageService.getExpenses());
    setStaffList(StorageService.getStaff());
    
    // Load language preference
    const profile = StorageService.getProfile();
    if (profile.language) {
      setLanguage(profile.language);
    }
  }, []);

  const handleAuthenticated = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  const handleCompleteSale = (sale: Sale) => {
    StorageService.saveSale(sale);
    setSales(prev => [...prev, sale]);
    // Refresh products as stock changes
    setProducts(StorageService.getProducts());
    setCurrentView('dashboard');
  };

  const handleAddProduct = (product: Product) => {
    const updated = [...products, product];
    StorageService.saveProducts(updated);
    setProducts(updated);
  };

  const handleUpdateProduct = (product: Product) => {
    const updated = products.map(p => p.id === product.id ? product : p);
    StorageService.saveProducts(updated);
    setProducts(updated);
  };

  const handleAddExpense = (expense: Expense) => {
    StorageService.saveExpense(expense);
    setExpenses(prev => [...prev, expense]);
  };

  const handleAddStaff = (staff: Staff) => {
    const updated = [...staffList, staff];
    StorageService.saveStaff(updated);
    setStaffList(updated);
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard sales={sales} expenses={expenses} products={products} language={language} />;
      case 'pos':
        return <POS products={products} onCompleteSale={handleCompleteSale} />;
      case 'inventory':
        return <Inventory products={products} onAddProduct={handleAddProduct} onUpdateProduct={handleUpdateProduct} />;
      case 'expenses':
        return <Expenses expenses={expenses} onAddExpense={handleAddExpense} />;
      case 'staff':
        return <StaffPage staffList={staffList} onAddStaff={handleAddStaff} />;
      case 'settings':
        return <Settings onLanguageChange={setLanguage} currentLanguage={language} onLogout={handleLogout} />;
      case 'reports':
         return (
            <div className="p-8 flex items-center justify-center h-full text-slate-400">
                <div className="text-center">
                    <p className="text-xl font-bold mb-2">Advanced Reports</p>
                    <p>Coming in next update</p>
                </div>
            </div>
        );
      default:
        return <Dashboard sales={sales} expenses={expenses} products={products} language={language} />;
    }
  };

  if (!isAuthenticated) {
    return <Auth onAuthenticated={handleAuthenticated} />;
  }

  return (
    <Layout currentView={currentView} onNavigate={setCurrentView} language={language}>
      {renderView()}
    </Layout>
  );
};

export default App;
