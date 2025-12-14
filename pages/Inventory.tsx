import React, { useState } from 'react';
import { Product } from '../types';
import { Button, Input, Card, Modal } from '../components/UI';
import { GeminiService } from '../services/gemini';
import { Plus, Search, Edit2, Sparkles, Package, Calendar } from 'lucide-react';

interface InventoryProps {
  products: Product[];
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
}

export const Inventory: React.FC<InventoryProps> = ({ products, onAddProduct, onUpdateProduct }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isLoadingAI, setIsLoadingAI] = useState(false);

  // Form State
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    category: '',
    price: 0,
    cost: 0,
    stock: 0,
    sku: '',
    description: '',
    barcode: '',
    expiryDate: ''
  });

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.barcode?.includes(searchQuery)
  );

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData(product);
    } else {
      setEditingProduct(null);
      setFormData({ name: '', category: '', price: 0, cost: 0, stock: 0, sku: '', description: '', barcode: '', expiryDate: '' });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.name || !formData.price) return;

    if (editingProduct) {
      onUpdateProduct({ ...editingProduct, ...formData } as Product);
    } else {
      const newProduct: Product = {
        id: Date.now().toString(),
        imageUrl: `https://picsum.photos/200/200?random=${Date.now()}`,
        ...(formData as Product)
      };
      onAddProduct(newProduct);
    }
    setIsModalOpen(false);
  };

  const handleAIFill = async () => {
    if (!formData.name) return;
    setIsLoadingAI(true);
    const result = await GeminiService.enrichProductDetails(formData.name);
    if (result) {
      setFormData(prev => ({
        ...prev,
        description: result.description,
        category: result.category,
        price: result.estimatedPrice || prev.price
      }));
    }
    setIsLoadingAI(false);
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Inventory</h2>
          <p className="text-slate-500">Manage your stock, details, and expirations.</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus size={18} className="mr-2" /> Add Product
        </Button>
      </div>

      <Card className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <Input 
            placeholder="Search by name, SKU, or Barcode..." 
            className="pl-10 max-w-md"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </Card>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase font-semibold text-slate-500">
              <tr>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">SKU / Barcode</th>
                <th className="px-6 py-4 text-right">Price</th>
                <th className="px-6 py-4 text-center">Stock</th>
                <th className="px-6 py-4">Expiry</th>
                <th className="px-6 py-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map(product => (
                <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900 flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-slate-200 overflow-hidden">
                       {product.imageUrl && <img src={product.imageUrl} alt="" className="w-full h-full object-cover"/>}
                    </div>
                    <div>
                      <div>{product.name}</div>
                      <div className="text-xs text-slate-400">{product.category}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs">
                    <div>{product.sku}</div>
                    {product.barcode && <div className="text-slate-400">{product.barcode}</div>}
                  </td>
                  <td className="px-6 py-4 text-right font-medium text-slate-900">${product.price.toFixed(2)}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                      product.stock < 10 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                    }`}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs">
                    {product.expiryDate ? (
                      <span className="flex items-center gap-1">
                         <Calendar size={12} /> {product.expiryDate}
                      </span>
                    ) : <span className="text-slate-300">-</span>}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button onClick={() => handleOpenModal(product)} className="text-slate-400 hover:text-blue-600">
                      <Edit2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    <Package size={48} className="mx-auto mb-2 opacity-20" />
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingProduct ? "Edit Product" : "Add New Product"}
      >
        <div className="space-y-4 pt-2">
          <div className="flex gap-2 items-end">
            <Input 
              label="Product Name" 
              value={formData.name} 
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Nike Air Max"
            />
            <Button 
              variant="secondary" 
              onClick={handleAIFill} 
              disabled={!formData.name || isLoadingAI}
              className="mb-[1px]"
              title="Auto-fill details with AI"
            >
              <Sparkles size={16} className={isLoadingAI ? "animate-spin" : ""} />
            </Button>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Category" 
              value={formData.category} 
              onChange={e => setFormData({ ...formData, category: e.target.value })}
            />
            <Input 
              label="Expiry Date" 
              type="date"
              value={formData.expiryDate} 
              onChange={e => setFormData({ ...formData, expiryDate: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
             <Input 
              label="SKU" 
              value={formData.sku} 
              onChange={e => setFormData({ ...formData, sku: e.target.value })}
             />
             <Input 
              label="Barcode" 
              value={formData.barcode} 
              onChange={e => setFormData({ ...formData, barcode: e.target.value })}
              placeholder="Scan or type..."
             />
          </div>

          <div className="grid grid-cols-3 gap-4">
             <Input 
              label="Price" 
              type="number" 
              value={formData.price} 
              onChange={e => setFormData({ ...formData, price: parseFloat(e.target.value) })}
            />
             <Input 
              label="Cost" 
              type="number" 
              value={formData.cost} 
              onChange={e => setFormData({ ...formData, cost: parseFloat(e.target.value) })}
            />
             <Input 
              label="Stock" 
              type="number" 
              value={formData.stock} 
              onChange={e => setFormData({ ...formData, stock: parseInt(e.target.value) })}
            />
          </div>

          <div className="flex flex-col space-y-1">
            <label className="text-sm font-medium text-slate-700">Description</label>
            <textarea 
              className="w-full rounded-md border border-slate-300 p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              rows={3}
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="pt-4 flex gap-3">
             <Button className="flex-1" onClick={handleSave}>Save Product</Button>
             <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
