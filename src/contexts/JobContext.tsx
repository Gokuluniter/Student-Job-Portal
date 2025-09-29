import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Job } from '../types';

interface JobContextType {
  selectedJob: Job | null;
  setSelectedJob: (job: Job | null) => void;
  jobsCache: Map<string, Job[]>;
  setJobsCache: (key: string, jobs: Job[]) => void;
  getJobById: (id: string) => Job | null;
}

const JobContext = createContext<JobContextType | undefined>(undefined);

interface JobProviderProps {
  children: ReactNode;
}

export const JobProvider: React.FC<JobProviderProps> = ({ children }) => {
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [jobsCache] = useState<Map<string, Job[]>>(new Map());

  const setJobsCache = (key: string, jobs: Job[]) => {
    jobsCache.set(key, jobs);
  };

  const getJobById = (id: string): Job | null => {
    // Search through all cached jobs to find the one with matching ID
    for (const jobs of jobsCache.values()) {
      const job = jobs.find(j => j.id === id);
      if (job) return job;
    }
    return null;
  };

  return (
    <JobContext.Provider value={{
      selectedJob,
      setSelectedJob,
      jobsCache,
      setJobsCache,
      getJobById
    }}>
      {children}
    </JobContext.Provider>
  );
};

export const useJobContext = () => {
  const context = useContext(JobContext);
  if (context === undefined) {
    throw new Error('useJobContext must be used within a JobProvider');
  }
  return context;
};

export default JobContext;
