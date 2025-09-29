import React, { useState, useEffect } from 'react';
import { MapPin, TrendingUp, Building, Users, Star, RefreshCw, Clock } from 'lucide-react';
import indianJobListingService from '../services/indianJobListingService';

interface TamilNaduJobStatsProps {
  department: string;
}

interface JobStats {
  totalJobs: number;
  topCities: string[];
  averageSalary: string;
  topCompanies: string[];
  skillDemand: Record<string, number>;
  lastUpdated: string;
  activeCompanies: number;
}

const TamilNaduJobStats: React.FC<TamilNaduJobStatsProps> = ({ department }) => {
  const [stats, setStats] = useState<JobStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      
      const jobStats = await indianJobListingService.getTamilNaduJobStats(department);
      setStats(jobStats);
    } catch (err) {
      setError('Failed to fetch job statistics');
      console.error('Error fetching Tamil Nadu job stats:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [department]);

  const handleRefresh = () => {
    fetchStats(true);
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-lg border border-red-200">
        <div className="text-red-600 text-center">
          <p>❌ {error || 'Failed to load job statistics'}</p>
        </div>
      </div>
    );
  }

  const topSkills = Object.entries(stats.skillDemand)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5);

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <MapPin className="w-6 h-6 text-blue-600" />
          <div>
            <h3 className="text-xl font-bold text-gray-900">Tamil Nadu Job Market</h3>
            <span className="text-sm text-gray-500">({department})</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          {stats && (
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <Clock className="w-4 h-4" />
              <span>Updated: {stats.lastUpdated}</span>
            </div>
          )}
          
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {/* Total Jobs */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-medium text-blue-800">Total Jobs</span>
          </div>
          <p className="text-2xl font-bold text-blue-900">{stats.totalJobs}</p>
        </div>

        {/* Average Salary */}
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            <Star className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium text-green-800">Avg Salary</span>
          </div>
          <p className="text-2xl font-bold text-green-900">{stats.averageSalary}</p>
        </div>

        {/* Top Cities */}
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            <MapPin className="w-5 h-5 text-purple-600" />
            <span className="text-sm font-medium text-purple-800">Top Cities</span>
          </div>
          <p className="text-lg font-bold text-purple-900">{stats.topCities.length}</p>
          <p className="text-xs text-purple-700">Active locations</p>
        </div>

        {/* Top Companies */}
        <div className="bg-orange-50 p-4 rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            <Building className="w-5 h-5 text-orange-600" />
            <span className="text-sm font-medium text-orange-800">Companies</span>
          </div>
          <p className="text-lg font-bold text-orange-900">{stats.activeCompanies}</p>
          <p className="text-xs text-orange-700">Hiring actively</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Cities */}
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
            <MapPin className="w-5 h-5 mr-2 text-blue-600" />
            Top Cities in Tamil Nadu
            <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
              Live Data
            </span>
          </h4>
          <div className="space-y-2">
            {stats.topCities.map((city, index) => (
              <div key={city} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-gray-700">{city}</span>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                </div>
                <span className="text-sm text-gray-500">#{index + 1}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Companies */}
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
            <Building className="w-5 h-5 mr-2 text-orange-600" />
            Top Hiring Companies
            <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
              Live Data
            </span>
          </h4>
          <div className="space-y-2">
            {stats.topCompanies.map((company, index) => (
              <div key={company} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-gray-700">{company}</span>
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                </div>
                <span className="text-sm text-gray-500">#{index + 1}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Skill Demand */}
      {topSkills.length > 0 && (
        <div className="mt-6">
          <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
            <Users className="w-5 h-5 mr-2 text-green-600" />
            In-Demand Skills
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {topSkills.map(([skill, count]) => (
              <div key={skill} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span className="font-medium text-gray-700 capitalize">{skill}</span>
                <div className="flex items-center space-x-2">
                  <div className="w-16 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full" 
                      style={{ width: `${(count / Math.max(...Object.values(stats.skillDemand))) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tamil Nadu Focus */}
      <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg border border-blue-200">
        <div className="flex items-center space-x-2 mb-2">
          <MapPin className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-800">Tamil Nadu Advantage</span>
        </div>
        <p className="text-sm text-blue-700">
          🏭 Major IT hubs: Chennai, Coimbatore, Madurai<br/>
          🎓 Top engineering colleges and universities<br/>
          💼 Growing startup ecosystem<br/>
          🌟 Government initiatives for job creation
        </p>
      </div>
    </div>
  );
};

export default TamilNaduJobStats;
