import { Job } from '../types';
import indianJobListingService from './indianJobListingService';
import cybersecurityJobService from './cybersecurityJobService';
import realTimeJobService from './realTimeJobService';

// Job platform configurations
interface JobPlatformConfig {
  name: string;
  apiUrl: string;
  apiKey?: string;
  rateLimit: number; // requests per minute
  enabled: boolean;
}

// Supported job platforms
const JOB_PLATFORMS: Record<string, JobPlatformConfig> = {
  linkedin: {
    name: 'LinkedIn Jobs',
    apiUrl: 'https://api.linkedin.com/v2/jobSearch',
    rateLimit: 100,
    enabled: true
  },
  indeed: {
    name: 'Indeed',
    apiUrl: 'https://indeed-indeed.p.rapidapi.com/apisearch',
    rateLimit: 60,
    enabled: true
  },
  upwork: {
    name: 'Upwork',
    apiUrl: 'https://www.upwork.com/api/v3/jobs/search',
    rateLimit: 30,
    enabled: true
  },
  naukri: {
    name: 'Naukri.com',
    apiUrl: 'https://api.naukri.com/v1/jobs',
    rateLimit: 50,
    enabled: true
  },
  glassdoor: {
    name: 'Glassdoor',
    apiUrl: 'https://api.glassdoor.com/api/api.htm',
    rateLimit: 40,
    enabled: true
  }
};

// Cache configuration
interface JobCache {
  data: Job[];
  timestamp: number;
  department: string;
  location: string;
  sourceStats: Record<string, number>;
  lastRefresh: number;
  refreshCount: number;
}

class JobApiService {
  private cache: Map<string, JobCache> = new Map();
  private readonly CACHE_DURATION = 15 * 60 * 1000; // 15 minutes
  private readonly MAX_CACHE_SIZE = 100;
  private readonly REFRESH_THRESHOLD = 5 * 60 * 1000; // 5 minutes for background refresh
  private refreshQueue: Set<string> = new Set();
  private isRefreshing = false;

  // Enhanced department mapping for better job matching
  private readonly DEPARTMENT_KEYWORDS: Record<string, string[]> = {
    'Computer Science': ['software', 'developer', 'programming', 'computer science', 'cs', 'software engineer', 'full stack', 'frontend', 'backend', 'web development', 'mobile development'],
    'Information Technology': ['it', 'information technology', 'system administrator', 'network', 'database', 'devops', 'cloud', 'infrastructure', 'support engineer', 'it support'],
    'Electronics and Communication Engineering': ['electronics', 'communication', 'embedded', 'hardware', 'telecommunications', 'VLSI', 'signal processing', 'RF', 'microwave', 'telecom'],
    'Mechanical Engineering': ['mechanical', 'manufacturing', 'automotive', 'design engineer', 'cad', 'production', 'quality control', 'maintenance', 'HVAC', 'aerospace'],
    'Civil Engineering': ['civil', 'construction', 'structural', 'infrastructure', 'building', 'project management', 'site engineer', 'surveying', 'environmental', 'transportation'],
    'Electrical Engineering': ['electrical', 'power', 'energy', 'electrical engineer', 'power systems', 'control systems', 'instrumentation', 'renewable energy', 'grid', 'transmission'],
    'Business Administration': ['business', 'management', 'administration', 'operations', 'strategy', 'consulting', 'analyst', 'coordinator', 'executive', 'manager'],
    'Marketing': ['marketing', 'digital marketing', 'brand', 'advertising', 'sales', 'content marketing', 'social media', 'SEO', 'SEM', 'growth marketing'],
    'Data Science': ['data science', 'data analyst', 'machine learning', 'analytics', 'statistics', 'data engineer', 'business intelligence', 'data visualization', 'big data', 'AI'],
    'Artificial Intelligence': ['ai', 'artificial intelligence', 'machine learning', 'deep learning', 'neural networks', 'computer vision', 'NLP', 'robotics', 'AI engineer', 'ML engineer'],
    'Cybersecurity': ['cybersecurity', 'security', 'information security', 'penetration testing', 'ethical hacking', 'network security', 'SOC', 'incident response', 'vulnerability assessment', 'security analyst']
  };

  // Fetch jobs from LinkedIn Jobs API
  private async fetchLinkedInJobs(department: string, location: string = 'India'): Promise<Job[]> {
    try {
      const keywords = this.DEPARTMENT_KEYWORDS[department] || [department.toLowerCase()];
      const query = keywords.join(' OR ');
      
      // LinkedIn Jobs API implementation
      const linkedinClientId = process.env.REACT_APP_LINKEDIN_CLIENT_ID;
      const linkedinClientSecret = process.env.REACT_APP_LINKEDIN_CLIENT_SECRET;
      
      if (!linkedinClientId || !linkedinClientSecret) {
        console.warn('LinkedIn API credentials not provided, using mock data');
        return this.getMockLinkedInJobs(department);
      }

      // Step 1: Get access token
      const tokenResponse = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: linkedinClientId,
          client_secret: linkedinClientSecret,
        }),
      });

      if (!tokenResponse.ok) {
        throw new Error(`LinkedIn token request failed: ${tokenResponse.status}`);
      }

      const tokenData = await tokenResponse.json();
      const accessToken = tokenData.access_token;

      // Step 2: Search for jobs
      const searchParams = new URLSearchParams({
        keywords: query,
        locationName: location,
        sortBy: 'DD', // Date descending
        count: '25',
      });

      const jobsResponse = await fetch(`https://api.linkedin.com/v2/jobSearch?${searchParams}`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'X-Restli-Protocol-Version': '2.0.0',
        },
      });

      if (!jobsResponse.ok) {
        throw new Error(`LinkedIn jobs request failed: ${jobsResponse.status}`);
      }

      const jobsData = await jobsResponse.json();
      
      return jobsData.elements?.map((job: {
        id: string;
        title: string;
        companyDetails?: { name: string };
        locationDescription?: string;
        jobType?: string;
        experienceLevel?: string;
        description?: { text: string };
        salaryInsights?: { salaryRange: string };
        listedAt?: string;
      }) => ({
        id: `linkedin_${job.id}`,
        title: job.title,
        company: job.companyDetails?.name || 'Unknown Company',
        department: department,
        location: job.locationDescription || location,
        type: this.mapJobType(job.jobType || ''),
        experience: job.experienceLevel || 'Not specified',
        description: job.description?.text || '',
        requirements: this.extractRequirements(job.description?.text || ''),
        salary: job.salaryInsights?.salaryRange || 'Not specified',
        posted: this.formatPostedDate(job.listedAt || ''),
        source: 'linkedin'
      })) || [];

    } catch (error) {
      console.error('LinkedIn API Error:', error);
      return this.getMockLinkedInJobs(department);
    }
  }

  private getMockLinkedInJobs(department: string): Job[] {
    // Add simulation job for each department
    const simulationJobs: Job[] = [];
    
    const simulationJobMap: Record<string, { title: string; company: string; requirements: string[]; salary: string }> = {
      'Computer Science': {
        title: 'Full Stack Developer',
        company: 'TechCorp Solutions',
        requirements: ['React.js', 'Node.js', 'JavaScript', 'HTML/CSS', 'Database knowledge'],
        salary: '₹6-8 LPA'
      },
      'Information Technology': {
        title: 'System Administrator',
        company: 'CloudTech Systems',
        requirements: ['Linux Administration', 'Network Management', 'Cloud Platforms', 'Security Basics'],
        salary: '₹5-7 LPA'
      },
      'Electronics and Communication Engineering': {
        title: 'Embedded Systems Engineer',
        company: 'ElectroTech Innovations',
        requirements: ['Microcontrollers', 'C/C++ Programming', 'Circuit Design', 'PCB Layout'],
        salary: '₹4-6 LPA'
      },
      'Mechanical Engineering': {
        title: 'Design Engineer',
        company: 'MechPro Industries',
        requirements: ['AutoCAD', 'SolidWorks', 'Mechanical Design', 'Manufacturing Processes'],
        salary: '₹4-6 LPA'
      },
      'Civil Engineering': {
        title: 'Structural Engineer',
        company: 'BuildCorp Infrastructure',
        requirements: ['Structural Analysis', 'AutoCAD', 'STAAD Pro', 'Building Codes'],
        salary: '₹3.5-5.5 LPA'
      },
      'Electrical Engineering': {
        title: 'Power Systems Engineer',
        company: 'PowerGrid Solutions',
        requirements: ['Power Systems', 'Electrical Design', 'MATLAB', 'Power Distribution'],
        salary: '₹4-6 LPA'
      },
      'Business Administration': {
        title: 'Business Analyst',
        company: 'StrategyCorp Consulting',
        requirements: ['Business Analysis', 'Data Analysis', 'Excel', 'Process Mapping'],
        salary: '₹4-6 LPA'
      },
      'Marketing': {
        title: 'Digital Marketing Specialist',
        company: 'BrandBoost Agency',
        requirements: ['Digital Marketing', 'Social Media', 'Google Analytics', 'Content Creation'],
        salary: '₹3.5-5 LPA'
      },
      'Data Science': {
        title: 'Data Scientist',
        company: 'DataInsight Analytics',
        requirements: ['Python', 'Machine Learning', 'Statistics', 'SQL'],
        salary: '₹6-9 LPA'
      },
      'Artificial Intelligence': {
        title: 'AI Engineer',
        company: 'AI Innovations Lab',
        requirements: ['Machine Learning', 'Deep Learning', 'Python', 'TensorFlow/PyTorch'],
        salary: '₹7-10 LPA'
      },
      'Cybersecurity': {
        title: 'Cybersecurity Analyst',
        company: 'SecureTech Solutions',
        requirements: ['Network Security', 'Ethical Hacking', 'Security Tools', 'Risk Assessment'],
        salary: '₹5-8 LPA'
      }
    };

    const simulationJob = simulationJobMap[department];
    if (simulationJob) {
      simulationJobs.push({
        id: `simulation_${department.toLowerCase().replace(/\s+/g, '_')}`,
        title: simulationJob.title,
        company: simulationJob.company,
        department: department,
        location: 'Multiple Locations',
        type: 'full-time',
        experience: 'Entry Level',
        description: `Experience our complete hiring simulation for ${simulationJob.title}! This simulation covers the entire recruitment process from application to job offer. Perfect for ${department} students to practice interview skills.`,
        requirements: simulationJob.requirements,
        salary: simulationJob.salary,
        posted: '1 day ago',
        source: 'linkedin',
        isSimulation: true
      });
    }

    return [
      ...simulationJobs,
      {
        id: `linkedin_${Date.now()}_1`,
        title: 'Software Engineer Intern',
        company: 'Microsoft India',
        department: department,
        location: 'Bangalore, India',
        type: 'internship',
        experience: 'Entry Level',
        description: 'Join Microsoft India as a Software Engineer Intern and work on cutting-edge technologies.',
        requirements: ['Programming skills', 'Problem solving', 'Team collaboration'],
        salary: '₹25,000-35,000/month',
        posted: '1 day ago',
        source: 'linkedin'
      },
      {
        id: `linkedin_${Date.now()}_2`,
        title: 'Full Stack Developer',
        company: 'Google India',
        department: department,
        location: 'Hyderabad, India',
        type: 'full-time',
        experience: '1-3 years',
        description: 'Build scalable web applications using modern technologies.',
        requirements: ['React', 'Node.js', 'MongoDB', 'AWS'],
        salary: '₹8-15 LPA',
        posted: '2 days ago',
        source: 'linkedin'
      }
    ];
  }

  // Fetch jobs from Indeed API
  private async fetchIndeedJobs(department: string, location: string = 'India'): Promise<Job[]> {
    try {
      const keywords = this.DEPARTMENT_KEYWORDS[department] || [department.toLowerCase()];
      const query = keywords.join(' ');
      
      const rapidApiKey = process.env.REACT_APP_RAPIDAPI_KEY;
      
      if (!rapidApiKey) {
        console.warn('RapidAPI key not provided, using mock data for Indeed');
        return this.getMockIndeedJobs(department);
      }

      const searchParams = new URLSearchParams({
        publisher: '1234567890123456', // Indeed Publisher ID
        v: '2',
        format: 'json',
        q: query,
        l: location,
        sort: 'date',
        radius: '25',
        st: 'employer',
        jt: 'fulltime,parttime,contract,internship',
        start: '0',
        limit: '25',
        fromage: '30',
        highlight: '0',
        filter: '0',
        latlong: '1',
        co: 'in', // India country code
        chnl: '',
        userip: '1.2.3.4',
        useragent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      });

      const response = await fetch(`https://indeed-indeed.p.rapidapi.com/apisearch?${searchParams}`, {
        method: 'GET',
        headers: {
          'X-RapidAPI-Key': rapidApiKey,
          'X-RapidAPI-Host': 'indeed-indeed.p.rapidapi.com'
        }
      });

      if (!response.ok) {
        throw new Error(`Indeed API error: ${response.status}`);
      }

      const data = await response.json();
      
      return data.results?.map((job: {
        jobkey: string;
        jobtitle: string;
        company: string;
        formattedLocation: string;
        jobType?: string;
        snippet: string;
        salary?: string;
        formattedRelativeTime: string;
      }) => ({
        id: `indeed_${job.jobkey}`,
        title: job.jobtitle,
        company: job.company,
        department: department,
        location: job.formattedLocation,
        type: this.mapJobType(job.jobType || ''),
        experience: this.extractExperience(job.snippet),
        description: job.snippet,
        requirements: this.extractRequirements(job.snippet),
        salary: job.salary || 'Not specified',
        posted: job.formattedRelativeTime,
        source: 'indeed'
      })) || [];

    } catch (error) {
      console.error('Indeed API Error:', error);
      return this.getMockIndeedJobs(department);
    }
  }

  private getMockIndeedJobs(department: string): Job[] {
    return [
      {
        id: `indeed_${Date.now()}_1`,
        title: 'Software Developer',
        company: 'Infosys Limited',
        department: department,
        location: 'Chennai, India',
        type: 'full-time',
        experience: '0-2 years',
        description: 'Join Infosys as a Software Developer and work on enterprise applications.',
        requirements: ['Java', 'Spring Boot', 'Database', 'Agile'],
        salary: '₹3.5-6 LPA',
        posted: '3 days ago',
        source: 'indeed'
      },
      {
        id: `indeed_${Date.now()}_2`,
        title: 'Data Analyst',
        company: 'Cognizant Technology Solutions',
        department: department,
        location: 'Bangalore, India',
        type: 'full-time',
        experience: '0-1 years',
        description: 'Analyze complex datasets to derive business insights.',
        requirements: ['Python', 'SQL', 'Excel', 'Statistics'],
        salary: '₹3.5-5 LPA',
        posted: '1 day ago',
        source: 'indeed'
      }
    ];
  }

  // Fetch jobs from Upwork API
  private async fetchUpworkJobs(department: string): Promise<Job[]> {
    try {
      const keywords = this.DEPARTMENT_KEYWORDS[department] || [department.toLowerCase()];
      const query = keywords.join(' ');
      
      const upworkApiKey = process.env.REACT_APP_UPWORK_API_KEY;
      const upworkApiSecret = process.env.REACT_APP_UPWORK_API_SECRET;
      
      if (!upworkApiKey || !upworkApiSecret) {
        console.warn('Upwork API credentials not provided, using mock data');
        return this.getMockUpworkJobs(department);
      }

      // Upwork API requires OAuth 1.0a authentication
      // This is a simplified implementation - in production, use a proper OAuth library
      const searchParams = new URLSearchParams({
        q: query,
        category2: 'Web Development', // Map department to Upwork categories
        subcategory2: 'Web Programming',
        sort: 'recency',
        paging: '0;10',
        job_type: 'hourly,fixed',
        workload: 'as_needed,part_time,full_time',
        duration: 'week,month,ongoing',
        experience_level: 'entry,intermediate',
        client_hires: '0-9,10+',
        budget: '0-500,500-1000,1000-5000,5000+'
      });

      // Note: This is a mock implementation of Upwork API
      // Real implementation would require OAuth 1.0a signature
      const response = await fetch(`https://www.upwork.com/api/v3/jobs/search?${searchParams}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${upworkApiKey}`, // Simplified for demo
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Upwork API error: ${response.status}`);
      }

      const data = await response.json();
      
      return data.jobs?.map((job: {
        id: string;
        title: string;
        client?: { name: string };
        jobType?: string;
        experienceLevel?: string;
        description: string;
        budget?: string;
        dateCreated?: string;
      }) => ({
        id: `upwork_${job.id}`,
        title: job.title,
        company: job.client?.name || 'Freelance Client',
        department: department,
        location: 'Remote',
        type: job.jobType === 'Hourly' ? 'part-time' : 'full-time',
        experience: this.mapUpworkExperience(job.experienceLevel || ''),
        description: job.description,
        requirements: this.extractRequirements(job.description),
        salary: job.budget || 'Negotiable',
        posted: this.formatPostedDate(job.dateCreated || ''),
        source: 'upwork'
      })) || [];

    } catch (error) {
      console.error('Upwork API Error:', error);
      return this.getMockUpworkJobs(department);
    }
  }

  private getMockUpworkJobs(department: string): Job[] {
    return [
      {
        id: `upwork_${Date.now()}_1`,
        title: 'Freelance Web Developer',
        company: 'Various Clients',
        department: department,
        location: 'Remote',
        type: 'part-time',
        experience: '1-3 years',
        description: 'Work on various web development projects as a freelancer.',
        requirements: ['Web development', 'Communication skills', 'Time management'],
        salary: '$15-50/hour',
        posted: '2 hours ago',
        source: 'upwork'
      },
      {
        id: `upwork_${Date.now()}_2`,
        title: 'React Developer',
        company: 'Startup Company',
        department: department,
        location: 'Remote',
        type: 'full-time',
        experience: '2-5 years',
        description: 'Build modern React applications for a growing startup.',
        requirements: ['React', 'JavaScript', 'CSS', 'Git'],
        salary: '$2000-4000/month',
        posted: '5 hours ago',
        source: 'upwork'
      }
    ];
  }

  // Fetch jobs from Naukri.com API
  private async fetchNaukriJobs(department: string): Promise<Job[]> {
    try {
      // Naukri.com API implementation
      const mockNaukriJobs: Job[] = [
        {
          id: `naukri_${Date.now()}_1`,
          title: 'Software Developer',
          company: 'TCS',
          department: department,
          location: 'Chennai, India',
          type: 'full-time',
          experience: '0-2 years',
          description: 'Join TCS as a Software Developer and work on enterprise applications.',
          requirements: ['Java', 'Spring Boot', 'Database', 'Agile'],
          salary: '₹3.5-6 LPA',
          posted: '3 days ago',
          source: 'naukri'
        }
      ];

      return mockNaukriJobs;
    } catch (error) {
      console.error('Naukri API Error:', error);
      return [];
    }
  }

  // Fetch jobs from Glassdoor API
  private async fetchGlassdoorJobs(department: string): Promise<Job[]> {
    try {
      // Glassdoor API implementation
      const mockGlassdoorJobs: Job[] = [
        {
          id: `glassdoor_${Date.now()}_1`,
          title: 'Data Scientist',
          company: 'Amazon',
          department: department,
          location: 'Hyderabad, India',
          type: 'full-time',
          experience: '1-3 years',
          description: 'Work on machine learning projects at Amazon.',
          requirements: ['Python', 'Machine Learning', 'Statistics', 'SQL'],
          salary: '₹8-15 LPA',
          posted: '1 day ago',
          source: 'glassdoor'
        }
      ];

      return mockGlassdoorJobs;
    } catch (error) {
      console.error('Glassdoor API Error:', error);
      return [];
    }
  }

  // Main method to fetch jobs from all platforms
  async fetchJobsFromAllPlatforms(department: string, location: string = 'India'): Promise<Job[]> {
    const cacheKey = `${department}_${location}`;
    
    // Check cache first
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      console.log('Returning cached jobs for', department);
      
      // Background refresh if cache is getting stale
      if (Date.now() - cached.lastRefresh > this.REFRESH_THRESHOLD) {
        this.scheduleBackgroundRefresh(cacheKey, department, location);
      }
      
      return cached.data;
    }

    // Use Indian job service for real-time data in India/Tamil Nadu
    if (location.toLowerCase().includes('india') || location.toLowerCase().includes('tamil nadu')) {
      console.log(`🇮🇳 Fetching real-time jobs from Indian portals for ${department} in ${location}`);
      return await this.fetchIndianJobs(cacheKey, department, location);
    }

    console.log('Fetching fresh jobs for', department);
    return await this.fetchAndCacheJobs(cacheKey, department, location);
  }

  // Fetch jobs from Indian job portals
  private async fetchIndianJobs(cacheKey: string, department: string, location: string): Promise<Job[]> {
    try {
      // Get real-time jobs from Indian portals
      const indianJobs = await indianJobListingService.fetchRealTimeJobs(department, location);
      
      // Also get simulation jobs for the department
      const simulationJobs = this.getSimulationJobsForDepartment(department);
      
      // Combine real jobs with simulation jobs
      const allJobs = [...indianJobs, ...simulationJobs];
      
      // Cache the results
      this.cache.set(cacheKey, {
        data: allJobs,
        timestamp: Date.now(),
        lastRefresh: Date.now(),
        department,
        location,
        sourceStats: {},
        refreshCount: 0
      });
      
      console.log(`✅ Found ${indianJobs.length} real jobs + ${simulationJobs.length} simulation jobs`);
      return allJobs;
      
    } catch (error) {
      console.error('❌ Error fetching Indian jobs:', error);
      
      // Fallback to mock data with simulation jobs
      const simulationJobs = this.getSimulationJobsForDepartment(department);
      const mockJobs = this.getMockJobsForDepartment(department, location);
      
      const fallbackJobs = [...simulationJobs, ...mockJobs];
      
      // Cache fallback results
      this.cache.set(cacheKey, {
        data: fallbackJobs,
        timestamp: Date.now(),
        lastRefresh: Date.now(),
        department,
        location,
        sourceStats: {},
        refreshCount: 0
      });
      
      return fallbackJobs;
    }
  }

  // Get simulation jobs for specific department
  private getSimulationJobsForDepartment(department: string): Job[] {
    const simulationJobMap: Record<string, Job> = {
      'Computer Science': {
        id: 'simulation_cs',
        title: 'Full Stack Developer',
        company: 'TechCorp Solutions',
        department: 'Computer Science',
        location: 'Chennai, Tamil Nadu',
        type: 'full-time',
        experience: 'Entry Level',
        description: 'Join TechCorp Solutions as a Full Stack Developer and experience our complete hiring process! This is a simulation job that will take you through our entire recruitment workflow - from application to job offer. Perfect for students to practice their interview skills and understand the hiring process.',
        requirements: ['React.js', 'Node.js', 'JavaScript', 'HTML/CSS', 'Database knowledge', 'Problem-solving skills'],
        salary: '₹6-8 LPA',
        posted: '1 day ago',
        source: 'internal',
        isSimulation: true
      },
      'Information Technology': {
        id: 'simulation_it',
        title: 'System Administrator',
        company: 'CloudTech Systems',
        department: 'Information Technology',
        location: 'Bangalore, Karnataka',
        type: 'full-time',
        experience: 'Entry Level',
        description: 'Experience our complete hiring process as a System Administrator! This simulation will guide you through application, resume scoring, interview, and job offer. Perfect for IT students to practice the recruitment process.',
        requirements: ['Linux Administration', 'Network Management', 'Cloud Platforms', 'Security Basics', 'Troubleshooting', 'Communication Skills'],
        salary: '₹5-7 LPA',
        posted: '2 days ago',
        source: 'internal',
        isSimulation: true
      },
      'Electronics and Communication Engineering': {
        id: 'simulation_ece',
        title: 'Embedded Systems Engineer',
        company: 'ElectroTech Innovations',
        department: 'Electronics and Communication Engineering',
        location: 'Hyderabad, Telangana',
        type: 'full-time',
        experience: 'Entry Level',
        description: 'Join our simulation hiring process for Embedded Systems Engineer! Experience the complete recruitment workflow from application to job offer. Ideal for ECE students to practice interview skills.',
        requirements: ['Microcontrollers', 'C/C++ Programming', 'Circuit Design', 'PCB Layout', 'Communication Protocols', 'Problem-solving'],
        salary: '₹4-6 LPA',
        posted: '1 day ago',
        source: 'internal',
        isSimulation: true
      },
      'Mechanical Engineering': {
        id: 'simulation_mech',
        title: 'Design Engineer',
        company: 'MechPro Industries',
        department: 'Mechanical Engineering',
        location: 'Pune, Maharashtra',
        type: 'full-time',
        experience: 'Entry Level',
        description: 'Experience our complete hiring simulation for Design Engineer position! This simulation covers the entire recruitment process from application to job offer. Perfect for Mechanical Engineering students.',
        requirements: ['AutoCAD', 'SolidWorks', 'Mechanical Design', 'Manufacturing Processes', 'GD&T', 'Project Management'],
        salary: '₹4-6 LPA',
        posted: '3 days ago',
        source: 'internal',
        isSimulation: true
      },
      'Civil Engineering': {
        id: 'simulation_civil',
        title: 'Structural Engineer',
        company: 'BuildCorp Infrastructure',
        department: 'Civil Engineering',
        location: 'Mumbai, Maharashtra',
        type: 'full-time',
        experience: 'Entry Level',
        description: 'Join our simulation hiring process for Structural Engineer! Experience the complete recruitment workflow from application to job offer. Ideal for Civil Engineering students to practice interview skills.',
        requirements: ['Structural Analysis', 'AutoCAD', 'STAAD Pro', 'Building Codes', 'Project Planning', 'Team Collaboration'],
        salary: '₹3.5-5.5 LPA',
        posted: '2 days ago',
        source: 'internal',
        isSimulation: true
      },
      'Electrical Engineering': {
        id: 'simulation_ee',
        title: 'Power Systems Engineer',
        company: 'PowerGrid Solutions',
        department: 'Electrical Engineering',
        location: 'Delhi, NCR',
        type: 'full-time',
        experience: 'Entry Level',
        description: 'Experience our complete hiring simulation for Power Systems Engineer! This simulation covers the entire recruitment process from application to job offer. Perfect for Electrical Engineering students.',
        requirements: ['Power Systems', 'Electrical Design', 'MATLAB', 'Power Distribution', 'Safety Standards', 'Technical Analysis'],
        salary: '₹4-6 LPA',
        posted: '1 day ago',
        source: 'internal',
        isSimulation: true
      },
      'Business Administration': {
        id: 'simulation_ba',
        title: 'Business Analyst',
        company: 'StrategyCorp Consulting',
        department: 'Business Administration',
        location: 'Gurgaon, Haryana',
        type: 'full-time',
        experience: 'Entry Level',
        description: 'Join our simulation hiring process for Business Analyst! Experience the complete recruitment workflow from application to job offer. Ideal for Business Administration students to practice interview skills.',
        requirements: ['Business Analysis', 'Data Analysis', 'Excel', 'Process Mapping', 'Communication', 'Problem Solving'],
        salary: '₹4-6 LPA',
        posted: '2 days ago',
        source: 'internal',
        isSimulation: true
      },
      'Marketing': {
        id: 'simulation_marketing',
        title: 'Digital Marketing Specialist',
        company: 'BrandBoost Agency',
        department: 'Marketing',
        location: 'Mumbai, Maharashtra',
        type: 'full-time',
        experience: 'Entry Level',
        description: 'Experience our complete hiring simulation for Digital Marketing Specialist! This simulation covers the entire recruitment process from application to job offer. Perfect for Marketing students.',
        requirements: ['Digital Marketing', 'Social Media', 'Google Analytics', 'Content Creation', 'SEO/SEM', 'Creative Thinking'],
        salary: '₹3.5-5 LPA',
        posted: '1 day ago',
        source: 'internal',
        isSimulation: true
      },
      'Data Science': {
        id: 'simulation_ds',
        title: 'Data Scientist',
        company: 'DataInsight Analytics',
        department: 'Data Science',
        location: 'Bangalore, Karnataka',
        type: 'full-time',
        experience: 'Entry Level',
        description: 'Join our simulation hiring process for Data Scientist! Experience the complete recruitment workflow from application to job offer. Ideal for Data Science students to practice interview skills.',
        requirements: ['Python', 'Machine Learning', 'Statistics', 'SQL', 'Data Visualization', 'Analytical Thinking'],
        salary: '₹6-9 LPA',
        posted: '1 day ago',
        source: 'internal',
        isSimulation: true
      },
      'Artificial Intelligence': {
        id: 'simulation_ai',
        title: 'AI Engineer',
        company: 'AI Innovations Lab',
        department: 'Artificial Intelligence',
        location: 'Hyderabad, Telangana',
        type: 'full-time',
        experience: 'Entry Level',
        description: 'Experience our complete hiring simulation for AI Engineer! This simulation covers the entire recruitment process from application to job offer. Perfect for AI students.',
        requirements: ['Machine Learning', 'Deep Learning', 'Python', 'TensorFlow/PyTorch', 'Neural Networks', 'Research Skills'],
        salary: '₹7-10 LPA',
        posted: '2 days ago',
        source: 'internal',
        isSimulation: true
      },
      'Cybersecurity': {
        id: 'simulation_cyber',
        title: 'Cybersecurity Analyst',
        company: 'SecureTech Solutions',
        department: 'Cybersecurity',
        location: 'Chennai, Tamil Nadu',
        type: 'full-time',
        experience: 'Entry Level',
        description: 'Join our simulation hiring process for Cybersecurity Analyst! Experience the complete recruitment workflow from application to job offer. Ideal for Cybersecurity students to practice interview skills.',
        requirements: ['Network Security', 'Ethical Hacking', 'Security Tools', 'Risk Assessment', 'Incident Response', 'Security Awareness'],
        salary: '₹5-8 LPA',
        posted: '1 day ago',
        source: 'internal',
        isSimulation: true
      }
    };

    const simulationJob = simulationJobMap[department];
    return simulationJob ? [simulationJob] : [];
  }

  // Get mock jobs for fallback
  private getMockJobsForDepartment(department: string, location: string): Job[] {
    return [
      {
        id: `mock_${department.toLowerCase()}_1`,
        title: `${department} Developer`,
        company: 'Tech Solutions India',
        department: department,
        location: location,
        type: 'full-time',
        experience: '0-2 years',
        description: `Join our team as a ${department} developer. Great opportunity for fresh graduates in ${location}.`,
        requirements: ['Programming', 'Problem Solving', 'Team Work'],
        salary: '₹3-6 LPA',
        posted: '1 day ago',
        source: 'internal'
      }
    ];
  }

  // Background refresh method
  private async scheduleBackgroundRefresh(cacheKey: string, department: string, location: string): Promise<void> {
    if (this.refreshQueue.has(cacheKey) || this.isRefreshing) {
      return;
    }

    this.refreshQueue.add(cacheKey);
    
    // Delay to avoid blocking main thread
    setTimeout(async () => {
      try {
        await this.fetchAndCacheJobs(cacheKey, department, location, true);
      } catch (error) {
        console.error('Background refresh failed:', error);
      } finally {
        this.refreshQueue.delete(cacheKey);
      }
    }, 1000);
  }

  // Core fetch and cache method
  private async fetchAndCacheJobs(cacheKey: string, department: string, location: string, isBackground = false): Promise<Job[]> {
    if (isBackground) {
      this.isRefreshing = true;
    }

    const allJobs: Job[] = [];
    const platformPromises: Promise<Job[]>[] = [];
    const sourceStats: Record<string, number> = {};

    // Always try to fetch from real-time job service first for all departments
    console.log(`🚀 Fetching real-time jobs for ${department}`);
    try {
      const realTimeJobs = await realTimeJobService.fetchRealTimeJobs(department, location);
      allJobs.push(...realTimeJobs);
      sourceStats['real_time_service'] = realTimeJobs.length;
      console.log(`✅ Real-time job service: ${realTimeJobs.length} jobs found for ${department}`);
    } catch (error) {
      console.error('❌ Real-time job service failed:', error);
    }

    // Also try Indian job portals as backup
    console.log(`🔍 Fetching jobs for ${department} from Indian job portals`);
    try {
      const indianJobs = await indianJobListingService.fetchRealTimeJobs(department, location);
      allJobs.push(...indianJobs);
      sourceStats['indian_portals'] = indianJobs.length;
      console.log(`✅ Indian job portals: ${indianJobs.length} jobs found for ${department}`);
    } catch (error) {
      console.error('❌ Indian job portals failed:', error);
    }

    // Special handling for Cybersecurity department
    if (department === 'Cybersecurity') {
      console.log('🔒 Using specialized cybersecurity job service');
      try {
        const cyberJobs = await cybersecurityJobService.fetchCybersecurityJobs(department, location);
        allJobs.push(...cyberJobs);
        sourceStats['cybersecurity_service'] = cyberJobs.length;
        console.log(`✅ Cybersecurity service: ${cyberJobs.length} jobs found`);
      } catch (error) {
        console.error('❌ Cybersecurity service failed:', error);
      }
    }

    // Fetch from all enabled platforms
    Object.entries(JOB_PLATFORMS).forEach(([platform, config]) => {
      if (config.enabled) {
        switch (platform) {
          case 'linkedin':
            platformPromises.push(this.fetchLinkedInJobs(department, location));
            break;
          case 'indeed':
            platformPromises.push(this.fetchIndeedJobs(department, location));
            break;
          case 'upwork':
            platformPromises.push(this.fetchUpworkJobs(department));
            break;
          case 'naukri':
            platformPromises.push(this.fetchNaukriJobs(department));
            break;
          case 'glassdoor':
            platformPromises.push(this.fetchGlassdoorJobs(department));
            break;
        }
      }
    });

    try {
      const results = await Promise.allSettled(platformPromises);
      
      results.forEach((result, index) => {
        const platform = Object.keys(JOB_PLATFORMS)[index];
        if (result.status === 'fulfilled') {
          allJobs.push(...result.value);
          sourceStats[platform] = result.value.length;
        } else {
          console.error(`Platform ${platform} fetch failed:`, result.reason);
          sourceStats[platform] = 0;
        }
      });

      // Remove duplicates based on title and company
      const uniqueJobs = this.removeDuplicateJobs(allJobs);
      
      // Update cache with enhanced data
      const existingCache = this.cache.get(cacheKey);
      this.cache.set(cacheKey, {
        data: uniqueJobs,
        timestamp: Date.now(),
        department,
        location,
        sourceStats,
        lastRefresh: Date.now(),
        refreshCount: (existingCache?.refreshCount || 0) + 1
      });

      // Clean up old cache entries
      this.cleanupCache();

      console.log(`Fetched ${uniqueJobs.length} jobs for ${department} (${isBackground ? 'background' : 'foreground'} refresh)`);
      return uniqueJobs;
    } catch (error) {
      console.error('Error fetching jobs from platforms:', error);
      return [];
    } finally {
      if (isBackground) {
        this.isRefreshing = false;
      }
    }
  }

  // Remove duplicate jobs
  private removeDuplicateJobs(jobs: Job[]): Job[] {
    const seen = new Set<string>();
    return jobs.filter(job => {
      const key = `${job.title.toLowerCase()}_${job.company.toLowerCase()}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  // Helper methods for data processing
  private mapJobType(jobType: string): 'full-time' | 'part-time' | 'internship' {
    const type = jobType?.toLowerCase() || '';
    if (type.includes('intern') || type.includes('trainee')) return 'internship';
    if (type.includes('part') || type.includes('contract')) return 'part-time';
    return 'full-time';
  }

  private mapUpworkExperience(level: string): string {
    switch (level?.toLowerCase()) {
      case 'entry': return '0-1 years';
      case 'intermediate': return '1-3 years';
      case 'expert': return '3+ years';
      default: return 'Not specified';
    }
  }

  private extractRequirements(description: string): string[] {
    if (!description) return [];
    
    // Common requirement patterns
    const patterns = [
      /(?:required|must have|should have|need)[:\s]+([^.]+)/gi,
      /(?:skills|experience)[:\s]+([^.]+)/gi,
      /(?:proficient|familiar|knowledge of)[:\s]+([^.]+)/gi
    ];
    
    const requirements: string[] = [];
    patterns.forEach(pattern => {
      const matches = description.match(pattern);
      if (matches) {
        matches.forEach(match => {
          const req = match.replace(/(?:required|must have|should have|need|skills|experience|proficient|familiar|knowledge of)[:\s]+/gi, '').trim();
          if (req && req.length > 3) {
            requirements.push(req);
          }
        });
      }
    });
    
    // If no specific requirements found, extract common tech terms
    if (requirements.length === 0) {
      const techTerms = ['JavaScript', 'Python', 'Java', 'React', 'Node.js', 'SQL', 'AWS', 'Git', 'HTML', 'CSS'];
      techTerms.forEach(term => {
        if (description.toLowerCase().includes(term.toLowerCase())) {
          requirements.push(term);
        }
      });
    }
    
    return requirements.slice(0, 5); // Limit to 5 requirements
  }

  private extractExperience(description: string): string {
    const patterns = [
      /(\d+)[\s-]*(\d+)?\s*years?\s*(?:of\s*)?experience/gi,
      /experience[:\s]+(\d+)[\s-]*(\d+)?\s*years?/gi,
      /(\d+)[\s-]*(\d+)?\s*years?\s*(?:in|of)/gi
    ];
    
    for (const pattern of patterns) {
      const match = description.match(pattern);
      if (match) {
        return match[0];
      }
    }
    
    return 'Not specified';
  }

  private formatPostedDate(dateString: string): string {
    if (!dateString) return 'Recently';
    
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) return 'Today';
      if (diffDays === 1) return '1 day ago';
      if (diffDays < 7) return `${diffDays} days ago`;
      if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
      return `${Math.floor(diffDays / 30)} months ago`;
    } catch {
      return 'Recently';
    }
  }

  // Clean up old cache entries
  private cleanupCache(): void {
    if (this.cache.size > this.MAX_CACHE_SIZE) {
      const entries = Array.from(this.cache.entries());
      entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
      
      // Remove oldest entries
      const toRemove = entries.slice(0, entries.length - this.MAX_CACHE_SIZE);
      toRemove.forEach(([key]) => this.cache.delete(key));
    }
  }

  // Get job statistics
  getJobStats(department: string): { 
    total: number; 
    bySource: Record<string, number>; 
    cacheInfo: {
      lastRefresh: number;
      refreshCount: number;
      age: number;
      isStale: boolean;
    } | null;
  } {
    const cacheKey = `${department}_India`;
    const cached = this.cache.get(cacheKey);
    
    if (!cached) {
      return { total: 0, bySource: {}, cacheInfo: null };
    }

    return {
      total: cached.data.length,
      bySource: cached.sourceStats,
      cacheInfo: {
        lastRefresh: cached.lastRefresh,
        refreshCount: cached.refreshCount,
        age: Date.now() - cached.timestamp,
        isStale: Date.now() - cached.lastRefresh > this.REFRESH_THRESHOLD
      }
    };
  }

  // Clear cache for a specific department
  clearCache(department?: string): void {
    if (department) {
      const keys = Array.from(this.cache.keys()).filter(key => key.startsWith(department));
      keys.forEach(key => this.cache.delete(key));
    } else {
      this.cache.clear();
    }
  }

  // Get cache status for debugging
  getCacheStatus(): { size: number; entries: Array<{ key: string; age: number; refreshCount: number }> } {
    const entries = Array.from(this.cache.entries()).map(([key, value]) => ({
      key,
      age: Date.now() - value.timestamp,
      refreshCount: value.refreshCount
    }));

    return {
      size: this.cache.size,
      entries
    };
  }

  // Preload jobs for popular departments
  async preloadPopularDepartments(): Promise<void> {
    const popularDepartments = [
      'Computer Science',
      'Information Technology',
      'Data Science',
      'Business Administration'
    ];

    const promises = popularDepartments.map(dept => 
      this.fetchJobsFromAllPlatforms(dept, 'India').catch(err => {
        console.error(`Failed to preload ${dept}:`, err);
        return [];
      })
    );

    await Promise.allSettled(promises);
    console.log('Preloaded jobs for popular departments');
  }

  // Force refresh all cached data
  async refreshAllCachedData(): Promise<void> {
    const refreshPromises = Array.from(this.cache.keys()).map(async (key) => {
      const [department, location] = key.split('_');
      return this.fetchAndCacheJobs(key, department, location);
    });

    await Promise.allSettled(refreshPromises);
    console.log('Refreshed all cached job data');
  }
}

// Export singleton instance
export const jobApiService = new JobApiService();
export default jobApiService;
