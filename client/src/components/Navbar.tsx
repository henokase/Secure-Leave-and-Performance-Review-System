import React from 'react';
import { Link } from 'react-router-dom';

const Navbar: React.FC = () => {
  return (
    <nav className="bg-white shadow-sm py-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center">
          <Link to="/" className="text-xl font-bold text-gray-900">
            SLPRS
          </Link>
        </div>
        <div className="flex space-x-4">
          <Link to="/" className="text-blue-600 hover:text-blue-800">Home</Link>
          <Link to="/login" className="text-blue-600 hover:text-blue-800">Login</Link>
          <Link to="/register" className="text-blue-600 hover:text-blue-800">Register</Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;