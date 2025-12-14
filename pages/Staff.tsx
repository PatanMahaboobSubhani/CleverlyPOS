import React, { useState } from 'react';
import { Staff } from '../types';
import { Card, Button, Input, Modal, Badge } from '../components/UI';
import { UserPlus, Users, Phone, Shield } from 'lucide-react';

interface StaffProps {
  staffList: Staff[];
  onAddStaff: (staff: Staff) => void;
}

export const StaffPage: React.FC<StaffProps> = ({ staffList, onAddStaff }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Staff>>({
    name: '',
    role: 'cashier',
    phone: ''
  });

  const handleSubmit = () => {
    if (!formData.name) return;
    onAddStaff({
      id: Date.now().toString(),
      name: formData.name,
      role: formData.role as any,
      phone: formData.phone
    });
    setIsModalOpen(false);
    setFormData({ name: '', role: 'cashier', phone: '' });
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Staff Management</h2>
          <p className="text-slate-500">Manage user access and roles.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <UserPlus size={18} className="mr-2" /> Add Staff member
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {staffList.map((staff) => (
          <Card key={staff.id} className="p-6 flex items-start gap-4 hover:shadow-md transition-all">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
              <Users size={24} />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg text-slate-900">{staff.name}</h3>
              <div className="flex flex-wrap gap-2 mt-2">
                <Badge color={staff.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}>
                  <Shield size={12} className="mr-1 inline" /> {staff.role}
                </Badge>
                {staff.phone && (
                   <span className="text-xs text-slate-500 flex items-center bg-slate-50 px-2 py-1 rounded-full">
                     <Phone size={12} className="mr-1" /> {staff.phone}
                   </span>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Staff Member">
        <div className="space-y-4 pt-2">
            <Input 
                label="Full Name" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})} 
            />
            <Input 
                label="Phone Number" 
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})} 
            />
            <div className="flex flex-col space-y-1 w-full">
                <label className="text-sm font-medium text-slate-700">Role</label>
                <select 
                    className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.role}
                    onChange={e => setFormData({...formData, role: e.target.value as any})}
                >
                    <option value="cashier">Cashier</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Admin</option>
                </select>
            </div>
            <div className="pt-4 flex gap-3">
                <Button className="flex-1" onClick={handleSubmit}>Add Member</Button>
                <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            </div>
        </div>
      </Modal>
    </div>
  );
};
