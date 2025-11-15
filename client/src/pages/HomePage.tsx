import React from 'react';

const HomePage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-6">
          Secure Leave and Performance Review System
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          A comprehensive HR management solution with enterprise-grade security features
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">Leave Management</h2>
          <p className="text-gray-600 mb-4">
            Streamline your leave request process with our intuitive system. Employees can easily 
            submit leave requests, view their balance, and track approval status.
          </p>
          <ul className="list-disc list-inside text-gray-600 space-y-2">
            <li>Multiple leave types (vacation, sick, personal, etc.)</li>
            <li>Automated approval workflows</li>
            <li>Real-time balance tracking</li>
            <li>Calendar integration</li>
          </ul>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">Performance Reviews</h2>
          <p className="text-gray-600 mb-4">
            Conduct effective performance evaluations with our comprehensive review system. 
            Set goals, track progress, and provide meaningful feedback.
          </p>
          <ul className="list-disc list-inside text-gray-600 space-y-2">
            <li>Goal setting and tracking</li>
            <li>360-degree feedback</li>
            <li>Performance analytics</li>
            <li>Custom evaluation forms</li>
          </ul>
        </div>
      </div>

      <div className="bg-blue-50 p-8 rounded-lg mb-12">
        <h2 className="text-2xl font-semibold mb-4 text-gray-800">Enterprise Security Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🔒</span>
            </div>
            <h3 className="text-xl font-medium mb-2">Multi-Factor Authentication</h3>
            <p className="text-gray-600">
              Enhanced security with TOTP-based two-factor authentication
            </p>
          </div>
          <div className="text-center">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🛡️</span>
            </div>
            <h3 className="text-xl font-medium mb-2">Role-Based Access Control</h3>
            <p className="text-gray-600">
              Fine-grained permissions based on user roles and clearance levels
            </p>
          </div>
          <div className="text-center">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📊</span>
            </div>
            <h3 className="text-xl font-medium mb-2">Audit Logging</h3>
            <p className="text-gray-600">
              Comprehensive activity tracking for compliance and security monitoring
            </p>
          </div>
        </div>
      </div>

      <div className="text-center py-8">
        <h2 className="text-2xl font-semibold mb-4 text-gray-800">Get Started Today</h2>
        <p className="text-gray-600 mb-6">
          Join hundreds of organizations that trust our secure HR management platform
        </p>
        <div className="flex justify-center space-x-4">
          <a 
            href="/register" 
            className="bg-blue-600 text-white px-6 py-3 rounded-md font-medium hover:bg-blue-700 transition duration-300"
          >
            Create Account
          </a>
          <a 
            href="/login" 
            className="border border-blue-600 text-blue-600 px-6 py-3 rounded-md font-medium hover:bg-blue-50 transition duration-300"
          >
            Sign In
          </a>
        </div>
      </div>
    </div>
  );
};

export default HomePage;