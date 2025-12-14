import React, { useState, useEffect, useRef } from 'react';
import { Product, CartItem, Sale, ParkedOrder, StoreProfile } from '../types';
import { Button, Input, Card, Modal, Badge } from '../components/UI';
import { StorageService } from '../services/storage';
import { ShoppingCart, Plus, Minus, Trash2, Search, CreditCard, Banknote, Smartphone, Check, PauseCircle, PlayCircle, Printer, ScanBarcode, Share2, Zap, Mail } from 'lucide-react';

interface POSProps {
  products: Product[];
  onCompleteSale: (sale: Sale) => void;
}

export const POS: React.FC<POSProps> = ({ products, onCompleteSale }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isParkedModalOpen, setIsParkedModalOpen] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [lastSale, setLastSale] = useState<Sale | null>(null);
  const [parkedOrders, setParkedOrders] = useState<ParkedOrder[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<Sale['paymentMethod']>('cash');
  const [storeProfile, setStoreProfile] = useState<StoreProfile | null>(null);
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setParkedOrders(StorageService.getParkedOrders());
    setStoreProfile(StorageService.getProfile());
  }, []);

  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];
  
  const filteredProducts = products.filter(p => {
    const term = searchQuery.toLowerCase();
    const matchesSearch = p.name.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term) || p.barcode?.includes(term);
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, quantity: Math.max(0, item.quantity + delta) };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery) {
        // Try to find exact match for barcode or SKU
        const exactMatch = products.find(p => p.barcode === searchQuery || p.sku === searchQuery);
        if (exactMatch) {
            addToCart(exactMatch);
            setSearchQuery('');
        }
    }
  };

  const handleParkOrder = () => {
    if (cart.length === 0) return;
    const order: ParkedOrder = {
        id: Date.now().toString(),
        savedAt: new Date().toISOString(),
        note: `Order #${Date.now().toString().slice(-4)}`,
        items: cart
    };
    StorageService.saveParkedOrder(order);
    setParkedOrders(prev => [...prev, order]);
    setCart([]);
  };

  const handleResumeOrder = (order: ParkedOrder) => {
    setCart(order.items);
    StorageService.removeParkedOrder(order.id);
    setParkedOrders(prev => prev.filter(o => o.id !== order.id));
    setIsParkedModalOpen(false);
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const taxRate = storeProfile?.taxRate || 0.18;
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  const handleCheckout = () => {
    const sale: Sale = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      items: [...cart],
      subtotal,
      tax,
      discount: 0,
      total,
      paymentMethod,
    };
    onCompleteSale(sale);
    setLastSale(sale);
    setCart([]);
    setCustomerPhone('');
    setCustomerEmail('');
    setIsCheckoutOpen(false);
    setIsReceiptModalOpen(true);
  };

  const handlePrint = () => {
    window.print();
  };

  const getReceiptContent = () => {
    if (!lastSale || !storeProfile) return '';
    let text = `*${storeProfile.name}* - Receipt #${lastSale.id.slice(-4)}\n`;
    text += `Date: ${new Date(lastSale.date).toLocaleDateString()}\n`;
    text += `--------------------------------\n`;
    lastSale.items.forEach(item => {
        text += `${item.name} x${item.quantity} : ${storeProfile.currency}${(item.price * item.quantity).toFixed(2)}\n`;
    });
    text += `--------------------------------\n`;
    text += `Total: *${storeProfile.currency}${lastSale.total.toFixed(2)}*\n`;
    text += `Thank you for shopping!`;
    return text;
  };

  const handleWhatsAppShare = () => {
    const text = getReceiptContent();
    const url = customerPhone
        ? `https://wa.me/${customerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`
        : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleEmailShare = () => {
    const text = getReceiptContent().replace(/\*/g, ''); // Remove markdown for email
    const subject = `Receipt from ${storeProfile?.name} - Order #${lastSale?.id.slice(-4)}`;
    const url = customerEmail
        ? `mailto:${customerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`
        : `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="flex h-full flex-col md:flex-row overflow-hidden bg-slate-50 dark:bg-slate-950">
      {/* Product List Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Search & Filter Bar */}
        <div className="p-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm z-10">
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <Input 
                ref={searchInputRef}
                placeholder="Search Product, SKU or Scan Barcode..." 
                className="pl-10" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
              />
               <button 
                onClick={() => searchInputRef.current?.focus()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900 rounded"
                title="Scan Barcode (Focus)"
               >
                 <ScanBarcode size={20} />
               </button>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                    selectedCategory === cat 
                      ? 'bg-slate-900 text-white dark:bg-blue-600' 
                      : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredProducts.map(product => (
              <Card 
                key={product.id} 
                className="flex flex-col cursor-pointer hover:shadow-lg transition-all active:scale-95 overflow-hidden group"
              >
                <div 
                  className="h-32 bg-slate-200 dark:bg-slate-700 relative overflow-hidden"
                  onClick={() => addToCart(product)}
                >
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  ) : (
                    <div className="flex items-center justify-center h-full text-slate-400">No Image</div>
                  )}
                  <div className="absolute top-2 right-2">
                    <Badge color={product.stock < 10 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}>
                      {product.stock}
                    </Badge>
                  </div>
                </div>
                <div className="p-3 flex flex-col flex-1" onClick={() => addToCart(product)}>
                  <h3 className="font-semibold text-slate-900 dark:text-white truncate">{product.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 truncate">{product.category}</p>
                  <div className="mt-auto flex justify-between items-center">
                    <span className="font-bold text-blue-600 dark:text-blue-400">{storeProfile?.currency}{product.price.toFixed(2)}</span>
                    <button className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center hover:bg-blue-100 dark:hover:bg-blue-900">
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          {filteredProducts.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
              <Search size={48} className="mb-4 opacity-20" />
              <p>No products found.</p>
            </div>
          )}
        </div>
      </div>

      {/* Cart Sidebar */}
      <div className="w-full md:w-96 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-xl flex flex-col h-[40vh] md:h-full z-20">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
          <h2 className="font-bold text-lg flex items-center gap-2 dark:text-white">
            <ShoppingCart size={20} /> Current Order
          </h2>
          <div className="flex items-center gap-2">
             <button 
                onClick={() => setIsParkedModalOpen(true)}
                className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-full relative"
                title="View Parked Orders"
             >
                <PauseCircle size={20} />
                {parkedOrders.length > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full"></span>}
             </button>
             <Badge color="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">{cart.length} items</Badge>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
              <p>Cart is empty</p>
              <p className="text-sm">Tap products to add</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex items-center gap-3 animate-in slide-in-from-right-2 duration-200">
                <div className="w-12 h-12 rounded-md bg-slate-100 dark:bg-slate-800 flex-shrink-0 overflow-hidden">
                   {item.imageUrl && <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm truncate dark:text-slate-200">{item.name}</h4>
                  <p className="text-xs text-slate-500">{storeProfile?.currency}{item.price.toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 rounded-lg p-1">
                  <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded-md shadow-sm transition-all dark:text-slate-300"><Minus size={14} /></button>
                  <span className="text-sm font-semibold w-6 text-center dark:text-white">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded-md shadow-sm transition-all dark:text-slate-300"><Plus size={14} /></button>
                </div>
                <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-600 p-1">
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800">
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
              <span>Subtotal</span>
              <span>{storeProfile?.currency}{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
              <span>Tax ({(taxRate * 100).toFixed(0)}%)</span>
              <span>{storeProfile?.currency}{tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-700">
              <span>Total</span>
              <span>{storeProfile?.currency}{total.toFixed(2)}</span>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2">
             <Button 
                variant="secondary" 
                className="col-span-1 border border-slate-300 dark:border-slate-600" 
                onClick={handleParkOrder}
                disabled={cart.length === 0}
                title="Park Order"
             >
                <PauseCircle size={18} />
             </Button>
             <Button 
                className="col-span-3 h-12 text-lg shadow-blue-200 dark:shadow-none" 
                disabled={cart.length === 0}
                onClick={() => setIsCheckoutOpen(true)}
            >
                <Zap size={18} className="mr-2 fill-current" /> Pay {storeProfile?.currency}{total.toFixed(2)}
            </Button>
          </div>
        </div>
      </div>

      <Modal isOpen={isCheckoutOpen} onClose={() => setIsCheckoutOpen(false)} title="Complete Payment">
        <div className="space-y-6">
          <div className="text-center py-6 bg-slate-50 dark:bg-slate-800 rounded-lg">
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Total Amount</p>
            <h2 className="text-4xl font-bold text-slate-900 dark:text-white">{storeProfile?.currency}{total.toFixed(2)}</h2>
          </div>
          
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">Select Payment Method</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'cash', label: 'Cash', icon: Banknote },
                { id: 'card', label: 'Card', icon: CreditCard },
                { id: 'upi', label: 'UPI / Digital', icon: Smartphone },
                { id: 'other', label: 'Other', icon: Check },
              ].map((method) => (
                <button
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id as any)}
                  className={`flex items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all ${
                    paymentMethod === method.id 
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:border-blue-500 dark:text-blue-300' 
                      : 'border-slate-100 hover:border-slate-200 bg-white text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <method.icon size={20} />
                  <span className="font-medium">{method.label}</span>
                </button>
              ))}
            </div>
          </div>

          <Button className="w-full h-12 text-lg" onClick={handleCheckout}>
            Confirm Payment
          </Button>
        </div>
      </Modal>

      <Modal isOpen={isParkedModalOpen} onClose={() => setIsParkedModalOpen(false)} title="Parked Orders">
        <div className="space-y-4 max-h-[60vh] overflow-y-auto">
            {parkedOrders.length === 0 && <p className="text-center text-slate-500 py-4">No parked orders.</p>}
            {parkedOrders.map(order => (
                <div key={order.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700">
                    <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{order.note}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(order.savedAt).toLocaleString()}</p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{order.items.length} items</p>
                    </div>
                    <Button size="sm" onClick={() => handleResumeOrder(order)}>
                        <PlayCircle size={16} className="mr-1" /> Resume
                    </Button>
                </div>
            ))}
        </div>
      </Modal>

      <Modal isOpen={isReceiptModalOpen} onClose={() => setIsReceiptModalOpen(false)} title="Transaction Complete">
         <div className="text-center space-y-4">
             <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto">
                 <Check size={32} />
             </div>
             <h3 className="text-xl font-bold text-slate-900 dark:text-white">Payment Successful!</h3>
             <p className="text-slate-500 dark:text-slate-400">Order #{lastSale?.id.slice(-4)} completed.</p>
             
             <div className="space-y-3 my-4 text-left p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <Input 
                    label="Customer Phone (for WhatsApp)" 
                    placeholder="e.g. 919999999999" 
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    type="tel"
                />
                <Input 
                    label="Customer Email" 
                    placeholder="customer@example.com" 
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    type="email"
                />
             </div>

             <div className="grid grid-cols-3 gap-3 pt-2">
                 <Button onClick={handlePrint} variant="outline" className="col-span-1">
                    <Printer size={18} />
                 </Button>
                 <Button onClick={handleWhatsAppShare} className="bg-green-600 hover:bg-green-700 text-white border-none col-span-1">
                    <Share2 size={18} />
                 </Button>
                 <Button onClick={handleEmailShare} variant="secondary" className="col-span-1">
                    <Mail size={18} />
                 </Button>
                 <Button className="col-span-3" onClick={() => setIsReceiptModalOpen(false)}>
                    New Order
                 </Button>
             </div>

             {/* Hidden Printable Area */}
             <div className="hidden print:block fixed inset-0 bg-white z-[100] p-8 text-left text-black">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold uppercase tracking-wider">{storeProfile?.name}</h1>
                    <p className="text-sm">{storeProfile?.address}</p>
                    <p className="text-sm">Tel: {storeProfile?.phone}</p>
                    {storeProfile?.gstin && <p className="text-sm font-bold mt-1">GSTIN: {storeProfile.gstin}</p>}
                </div>
                <div className="border-b border-black pb-2 mb-2 flex justify-between text-sm">
                    <span>Order: #{lastSale?.id}</span>
                    <span>{new Date().toLocaleString()}</span>
                </div>
                <table className="w-full mb-4 text-sm">
                    <thead>
                        <tr className="border-b border-black">
                            <th className="text-left py-1">Item</th>
                            <th className="text-right py-1">Qty</th>
                            <th className="text-right py-1">Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        {lastSale?.items.map(item => (
                            <tr key={item.id}>
                                <td className="py-1">{item.name}</td>
                                <td className="text-right py-1">{item.quantity}</td>
                                <td className="text-right py-1">{storeProfile?.currency}{(item.price * item.quantity).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className="border-t border-black pt-2 space-y-1 text-right font-mono text-sm">
                    <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>{storeProfile?.currency}{lastSale?.subtotal.toFixed(2)}</span>
                    </div>
                    {/* Simplified GST Logic for visual receipt */}
                    <div className="flex justify-between">
                        <span>CGST ({(taxRate * 50).toFixed(0)}%)</span>
                        <span>{storeProfile?.currency}{(lastSale?.tax ? lastSale.tax / 2 : 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>SGST ({(taxRate * 50).toFixed(0)}%)</span>
                        <span>{storeProfile?.currency}{(lastSale?.tax ? lastSale.tax / 2 : 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg border-t border-dashed border-black pt-2 mt-2">
                        <span>Total</span>
                        <span>{storeProfile?.currency}{lastSale?.total.toFixed(2)}</span>
                    </div>
                </div>
                <div className="text-center mt-8 text-sm">
                    <p>Thank you for shopping with us!</p>
                </div>
             </div>
         </div>
      </Modal>
    </div>
  );
};
