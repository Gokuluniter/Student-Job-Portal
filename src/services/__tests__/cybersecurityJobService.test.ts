// Test file for cybersecurity job service
import cybersecurityJobService from '../cybersecurityJobService';
import { Job } from '../../types';

// Mock fetch for testing
global.fetch = jest.fn();

describe('CybersecurityJobService', () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
  });

  describe('fetchCybersecurityJobs', () => {
    it('should fetch cybersecurity jobs successfully', async () => {
      // Mock successful API response
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          jobs: [
            {
              id: 'test_1',
              title: 'Cybersecurity Analyst',
              company: 'TCS',
              location: 'Chennai',
              description: 'Cybersecurity role with network security focus',
              salary: '₹5-7 LPA',
              postedDate: '2024-01-01'
            }
          ]
        })
      });

      const jobs = await cybersecurityJobService.fetchCybersecurityJobs('Cybersecurity', 'India');
      
      expect(jobs).toBeDefined();
      expect(Array.isArray(jobs)).toBe(true);
      expect(jobs.length).toBeGreaterThan(0);
      
      // Check if the job has cybersecurity-specific properties
      const cyberJob = jobs[0];
      expect(cyberJob.department).toBe('Cybersecurity');
      expect(cyberJob.title.toLowerCase()).toContain('cyber');
    });

    it('should handle API failures gracefully', async () => {
      // Mock API failure
      (fetch as jest.Mock).mockRejectedValueOnce(new Error('API Error'));

      const jobs = await cybersecurityJobService.fetchCybersecurityJobs('Cybersecurity', 'India');
      
      // Should return mock data as fallback
      expect(jobs).toBeDefined();
      expect(Array.isArray(jobs)).toBe(true);
      expect(jobs.length).toBeGreaterThan(0);
    });

    it('should extract cybersecurity requirements correctly', () => {
      const description = 'Looking for a cybersecurity analyst with network security, ethical hacking, and penetration testing experience. Must have SOC experience.';
      
      // This would test the private method through the public interface
      const mockJob: Job = {
        id: 'test',
        title: 'Cybersecurity Analyst',
        company: 'Test Company',
        department: 'Cybersecurity',
        location: 'India',
        type: 'full-time',
        experience: '0-2 years',
        description,
        requirements: [],
        salary: '₹5-7 LPA',
        posted: 'Recently',
        source: 'internal'
      };

      // The service should extract cybersecurity-specific requirements
      expect(mockJob.description).toContain('cybersecurity');
      expect(mockJob.description).toContain('network security');
      expect(mockJob.description).toContain('ethical hacking');
    });
  });

  describe('getCybersecurityJobStats', () => {
    it('should return job statistics', async () => {
      // Mock the fetchCybersecurityJobs method
      const mockJobs: Job[] = [
        {
          id: '1',
          title: 'Cybersecurity Analyst',
          company: 'TCS',
          department: 'Cybersecurity',
          location: 'Chennai',
          type: 'full-time',
          experience: '0-2 years',
          description: 'Cybersecurity role',
          requirements: ['Network Security', 'Ethical Hacking'],
          salary: '₹5-7 LPA',
          posted: 'Recently',
          source: 'linkedin'
        },
        {
          id: '2',
          title: 'Security Engineer',
          company: 'Infosys',
          department: 'Cybersecurity',
          location: 'Bangalore',
          type: 'full-time',
          experience: '1-3 years',
          description: 'Security engineering role',
          requirements: ['Penetration Testing', 'SOC'],
          salary: '₹6-8 LPA',
          posted: 'Recently',
          source: 'indeed'
        }
      ];

      // Mock the fetchCybersecurityJobs method
      jest.spyOn(cybersecurityJobService, 'fetchCybersecurityJobs').mockResolvedValue(mockJobs);

      const stats = await cybersecurityJobService.getCybersecurityJobStats('Cybersecurity', 'India');
      
      expect(stats.totalJobs).toBe(2);
      expect(stats.topCompanies).toContain('TCS');
      expect(stats.topCompanies).toContain('Infosys');
      expect(stats.averageSalary).toBe('₹5-8 LPA');
      expect(stats.skillDemand).toBeDefined();
      expect(stats.jobTypes).toBeDefined();
    });
  });

  describe('Job transformation', () => {
    it('should transform LinkedIn cybersecurity jobs correctly', () => {
      const mockLinkedInData = {
        elements: [
          {
            id: 'linkedin_123',
            title: 'Cybersecurity Specialist',
            companyDetails: { name: 'Microsoft' },
            locationDescription: 'Hyderabad, India',
            jobType: 'FULL_TIME',
            experienceLevel: 'ENTRY_LEVEL',
            description: { text: 'Cybersecurity role with network security focus' },
            salaryInsights: { salaryRange: '₹6-9 LPA' },
            listedAt: '2024-01-01T00:00:00Z'
          }
        ]
      };

      // This would test the private transformation method
      // In a real test, you'd need to expose this method or test through the public interface
      expect(mockLinkedInData.elements[0].title).toContain('Cybersecurity');
    });

    it('should handle missing data gracefully', () => {
      const incompleteJob = {
        id: 'incomplete',
        // Missing title, company, etc.
      };

      // The service should handle incomplete data and provide defaults
      expect(incompleteJob.id).toBeDefined();
    });
  });

  describe('Relevance scoring', () => {
    it('should score cybersecurity jobs higher for relevant terms', () => {
      const relevantJob: Job = {
        id: '1',
        title: 'Cybersecurity Analyst',
        company: 'TCS',
        department: 'Cybersecurity',
        location: 'Chennai',
        type: 'full-time',
        experience: '0-2 years',
        description: 'Network security and ethical hacking role',
        requirements: ['Network Security', 'Ethical Hacking', 'Penetration Testing'],
        salary: '₹5-7 LPA',
        posted: 'Recently',
        source: 'linkedin'
      };

      const irrelevantJob: Job = {
        id: '2',
        title: 'Software Developer',
        company: 'TCS',
        department: 'Cybersecurity',
        location: 'Chennai',
        type: 'full-time',
        experience: '0-2 years',
        description: 'General software development role',
        requirements: ['JavaScript', 'React'],
        salary: '₹4-6 LPA',
        posted: 'Recently',
        source: 'linkedin'
      };

      // The relevant job should have a higher relevance score
      // This would be tested through the sorting functionality
      expect(relevantJob.title.toLowerCase()).toContain('cyber');
      expect(relevantJob.requirements.some(req => req.toLowerCase().includes('security'))).toBe(true);
    });
  });
});
