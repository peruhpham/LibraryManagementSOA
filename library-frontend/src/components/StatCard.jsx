import React from 'react';

const StatCard = ({ label, value, color }) => {
  const colorMap = {
    indigo: 'text-indigo-600 bg-indigo-50 border-indigo-100',
    emerald: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    rose: 'text-rose-600 bg-rose-50 border-rose-100',
    amber: 'text-amber-600 bg-amber-50 border-amber-100'
  };

  return (
    <div className={`p-6 rounded-2xl border ${colorMap[color]} shadow-sm`}>
      <p className="text-sm font-bold opacity-80 uppercase tracking-wider mb-2">{label}</p>
      <h3 className="text-4xl font-extrabold">{value}</h3>
    </div>
  );
};

export default StatCard;