import React from 'react';
import { LayoutDashboard, BookOpen, Users, History } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const NavItem = ({ id, icon: Icon, label }) => (
    <button 
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center space-x-3 p-4 rounded-xl transition-all font-medium ${
        activeTab === id 
        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
      }`}
    >
      <Icon size={20} />
      <span>{label}</span>
    </button>
  );

  return (
    <aside className="w-64 bg-white border-r border-slate-200 p-6 flex flex-col space-y-2">
      <div className="flex items-center space-x-3 px-4 mb-10">
        <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">L</div>
        <span className="text-xl font-bold tracking-tight text-slate-800">Library Hub</span>
      </div>
      
      <NavItem id="dashboard" icon={LayoutDashboard} label="Tổng quan" />
      <NavItem id="books" icon={BookOpen} label="Quản lý sách" />
      <NavItem id="readers" icon={Users} label="Độc giả" />
      <NavItem id="loans" icon={History} label="Mượn & Trả" />
    </aside>
  );
};

export default Sidebar;