import React from 'react';
import { useAuthContext } from '../contexts/AuthContext';

const Dashboard: React.FC = () => {
  const { user } = useAuthContext();

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      
      {user && (
        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <h2 className="text-xl font-semibold mb-2">Welcome, {user.username}!</h2>
          <p className="text-gray-600">Role: {user.role} | Clearance: {user.clearance}</p>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-2">Pending Leave Requests</h2>
          <p className="text-3xl font-bold text-blue-600">5</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-2">Performance Reviews Due</h2>
          <p className="text-3xl font-bold text-green-600">3</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-2">Team Members</h2>
          <p className="text-3xl font-bold text-purple-600">12</p>
        </div>
      </div>
      
      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button className="bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 transition duration-300">
            Submit Leave Request
          </button>
          <button className="bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 transition duration-300">
            View Performance Reviews
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;