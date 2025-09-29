import React from 'react';
import { Briefcase, User } from 'lucide-react';

interface HeaderProps {
  currentStudent?: { name: string; department: string };
  onProfileClick?: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentStudent, onProfileClick }) => {
  return (
    <header className="bg-white shadow-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-blue-600 rounded-lg">
              <Briefcase className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">JobLaunch</h1>
              <p className="text-xs text-gray-500">Student Career Portal</p>
            </div>
          </div>
          
          {currentStudent && (
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{currentStudent.name}</p>
                <p className="text-xs text-gray-500">{currentStudent.department}</p>
              </div>
              <button
                onClick={onProfileClick}
                className="flex items-center justify-center w-8 h-8 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
              >
                <User className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;