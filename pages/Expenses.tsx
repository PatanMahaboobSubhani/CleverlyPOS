import React, { useState } from 'react';
import { Expense } from '../types';
import { Card, Button, Input, Modal } from '../components/UI';
import { Plus, DollarSign, Calendar, Tag } from 'lucide-react';

interface ExpensesProps {
  expenses: Expense[];
  onAddExpense: (expense: Expense) => void;
}

export const Expenses: React.FC<ExpensesProps> = ({ expenses, onAddExpense }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Expense>>({
    description: '',
    amount: 0,
    category: 'General',
    date: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = () => {
    if (!formData.description || !formData.amount) return;
    
    onAddExpense({
      id: Date.now().toString(),
      description: formData.description,
      amount: formData.amount,
      category: formData.category || 'General',
      date: formData.date || new Date().toISOString().split('T')[0]
    });
    
    setIsModalOpen(false);
    setFormData({
        description: '',
        amount: 0,
        category: 'General',
        date: new Date().toISOString().split('T')[0]
    });
  };

  const totalExpenses = expenses.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Expenses</h2>
          <p className="text-slate-500">Track your business spending.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus size={18} className="mr-2" /> Add Expense
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 bg-red-50 border-red-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white rounded-full text-red-600 shadow-sm">
              <DollarSign size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-red-600">Total Expenses</p>
              <h3 className="text-2xl font-bold text-red-900">${totalExpenses.toFixed(2)}</h3>
            </div>
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold text-slate-900">Date</th>
                <th className="px-6 py-4 font-semibold text-slate-900">Description</th>
                <th className="px-6 py-4 font-semibold text-slate-900">Category</th>
                <th className="px-6 py-4 font-semibold text-slate-900 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {expenses.map((expense) => (
                <tr key={expense.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 flex items-center gap-2">
                    <Calendar size={14} className="text-slate-400" />
                    {expense.date}
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900">{expense.description}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-xs font-medium text-slate-800">
                      <Tag size={12} /> {expense.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-medium text-red-600">-${expense.amount.toFixed(2)}</td>
                </tr>
              ))}
              {expenses.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                    No expenses recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Expense">
        <div className="space-y-4 pt-2">
            <Input 
                label="Date" 
                type="date"
                value={formData.date}
                onChange={e => setFormData({...formData, date: e.target.value})} 
            />
            <Input 
                label="Description" 
                placeholder="e.g. Electricity Bill"
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})} 
            />
            <div className="grid grid-cols-2 gap-4">
                <Input 
                    label="Amount" 
                    type="number" 
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={e => setFormData({...formData, amount: parseFloat(e.target.value)})} 
                />
                <div className="flex flex-col space-y-1 w-full">
                    <label className="text-sm font-medium text-slate-700">Category</label>
                    <select 
                        className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={formData.category}
                        onChange={e => setFormData({...formData, category: e.target.value})}
                    >
                        <option>General</option>
                        <option>Utilities</option>
                        <option>Rent</option>
                        <option>Inventory</option>
                        <option>Salaries</option>
                        <option>Marketing</option>
                    </select>
                </div>
            </div>
            <div className="pt-4 flex gap-3">
                <Button className="flex-1" onClick={handleSubmit}>Save Expense</Button>
                <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            </div>
        </div>
      </Modal>
    </div>
  );
};
