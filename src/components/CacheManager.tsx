import React, { useState, useEffect } from 'react';
import { Database, RefreshCw, Trash2, Clock, TrendingUp } from 'lucide-react';
import jobApiService from '../services/jobApiService';

interface CacheStatus {
  size: number;
  entries: Array<{
    key: string;
    age: number;
    refreshCount: number;
  }>;
}

const CacheManager: React.FC = () => {
  const [cacheStatus, setCacheStatus] = useState<CacheStatus | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const updateCacheStatus = () => {
    const status = jobApiService.getCacheStatus();
    setCacheStatus(status);
  };

  useEffect(() => {
    updateCacheStatus();
    const interval = setInterval(updateCacheStatus, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    try {
      await jobApiService.refreshAllCachedData();
      updateCacheStatus();
    } catch (error) {
      console.error('Failed to refresh cache:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleClearCache = () => {
    jobApiService.clearCache();
    updateCacheStatus();
  };

  const handlePreloadPopular = async () => {
    setIsRefreshing(true);
    try {
      await jobApiService.preloadPopularDepartments();
      updateCacheStatus();
    } catch (error) {
      console.error('Failed to preload popular departments:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const formatAge = (ageMs: number): string => {
    const minutes = Math.floor(ageMs / 60000);
    const seconds = Math.floor((ageMs % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  };

  if (!cacheStatus) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Database className="w-6 h-6 text-blue-600" />
          <h3 className="text-xl font-semibold text-gray-900">Cache Manager</h3>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handlePreloadPopular}
            disabled={isRefreshing}
            className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
          >
            Preload Popular
          </button>
          <button
            onClick={handleRefreshAll}
            disabled={isRefreshing}
            className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh All
          </button>
          <button
            onClick={handleClearCache}
            className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700 flex items-center gap-1"
          >
            <Trash2 className="w-4 h-4" />
            Clear All
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Database className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Cache Size</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{cacheStatus.size}</div>
          <div className="text-sm text-gray-500">entries</div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Oldest Entry</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {cacheStatus.entries.length > 0 
              ? formatAge(Math.max(...cacheStatus.entries.map(e => e.age)))
              : 'N/A'
            }
          </div>
          <div className="text-sm text-gray-500">age</div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Total Refreshes</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {cacheStatus.entries.reduce((sum, entry) => sum + entry.refreshCount, 0)}
          </div>
          <div className="text-sm text-gray-500">refreshes</div>
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="font-medium text-gray-900">Cache Entries</h4>
        {cacheStatus.entries.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Database className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No cached entries</p>
          </div>
        ) : (
          <div className="space-y-2">
            {cacheStatus.entries.map((entry) => (
              <div key={entry.key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{entry.key}</div>
                  <div className="text-sm text-gray-500">
                    Age: {formatAge(entry.age)} • Refreshes: {entry.refreshCount}
                  </div>
                </div>
                <button
                  onClick={() => {
                    jobApiService.clearCache(entry.key.split('_')[0]);
                    updateCacheStatus();
                  }}
                  className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200"
                >
                  Clear
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CacheManager;
