import { useState, useEffect, useCallback } from 'react';
import { Job } from '../types';
import jobApiService from '../services/jobApiService';
import { useJobContext } from '../contexts/JobContext';

interface UseJobsResult {
  jobs: Job[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  stats: { 
    total: number; 
    bySource: Record<string, number>; 
    cacheInfo: {
      lastRefresh: number;
      refreshCount: number;
      age: number;
      isStale: boolean;
    } | null;
  };
}

export const useJobs = (department: string, location: string = 'India'): UseJobsResult => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setJobsCache } = useJobContext();

  const fetchJobs = useCallback(async () => {
    if (!department) return;

    setLoading(true);
    setError(null);

    try {
      const fetchedJobs = await jobApiService.fetchJobsFromAllPlatforms(department, location);
      setJobs(fetchedJobs);
      // Cache the jobs in context for later retrieval
      setJobsCache(`${department}_${location}`, fetchedJobs);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch jobs';
      setError(errorMessage);
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  }, [department, location, setJobsCache]);

  const refetch = useCallback(async () => {
    // Clear cache before refetching
    jobApiService.clearCache(department);
    await fetchJobs();
  }, [department, fetchJobs]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const stats = jobApiService.getJobStats(department);

  return {
    jobs,
    loading,
    error,
    refetch,
    stats
  };
};

export default useJobs;
