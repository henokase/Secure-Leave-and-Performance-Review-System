import React from 'react';
import { useAuthContext } from '../contexts/AuthContext';

const Dashboard: React.FC = () => {
  const { user } = useAuthContext();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 mb-2">Dashboard</h1>

      {user && (
        <div className="mb-4 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
          <h2 className="text-sm font-semibold text-blue-900 mb-1">Welcome, {user.username}!</h2>
          <p className="text-xs text-blue-800">Role: {user.role} | Clearance: {user.clearance}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 mb-1">Pending leave requests</h2>
          <p className="text-3xl font-bold text-blue-600">5</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 mb-1">Performance reviews due</h2>
          <p className="text-3xl font-bold text-emerald-600">3</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 mb-1">Team members</h2>
          <p className="text-3xl font-bold text-purple-600">12</p>
        </div>
      </div>

      <div className="pt-4">
        <h2 className="text-lg font-semibold text-slate-900 mb-3">Quick actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white shadow-sm hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50">
            Submit leave request
          </button>
          <button className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium text-white shadow-sm hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50">
            View performance reviews
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;