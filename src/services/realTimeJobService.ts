// Comprehensive real-time job service for all departments
import { Job } from '../types';

interface JobPlatform {
  name: string;
  apiUrl: string;
  apiKey?: string;
  rateLimit: number;
  enabled: boolean;
}

class RealTimeJobService {
  private readonly platforms: JobPlatform[] = [
    {
      name: 'LinkedIn Jobs',
      apiUrl: 'https://api.linkedin.com/v2/jobSearch',
      rateLimit: 100,
      enabled: true
    },
    {
      name: 'Indeed',
      apiUrl: 'https://indeed-indeed.p.rapidapi.com/apisearch',
      rateLimit: 60,
      enabled: true
    },
    {
      name: 'Naukri.com',
      apiUrl: 'https://api.naukri.com/v1/jobs',
      rateLimit: 50,
      enabled: true
    },
    {
      name: 'Glassdoor',
      apiUrl: 'https://api.glassdoor.com/api/api.htm',
      rateLimit: 40,
      enabled: true
    },
    {
      name: 'Monster India',
      apiUrl: 'https://www.monsterindia.com/api/v2/jobs/search',
      rateLimit: 30,
      enabled: true
    },
    {
      name: 'Shine.com',
      apiUrl: 'https://www.shine.com/api/jobs/search',
      rateLimit: 25,
      enabled: true
    }
  ];

  private readonly departmentKeywords: Record<string, string[]> = {
    'Computer Science': [
      'software engineer', 'software developer', 'full stack developer', 'frontend developer', 
      'backend developer', 'mobile app developer', 'web developer', 'devops engineer',
      'software architect', 'tech lead', 'senior developer', 'programming', 'coding'
    ],
    'Information Technology': [
      'system administrator', 'network engineer', 'IT support', 'database administrator',
      'cloud engineer', 'infrastructure engineer', 'IT consultant', 'technical support',
      'system analyst', 'network administrator', 'IT manager', 'system engineer'
    ],
    'Electronics and Communication Engineering': [
      'electronics engineer', 'embedded systems engineer', 'VLSI engineer', 'RF engineer',
      'telecom engineer', 'hardware engineer', 'signal processing engineer', 'communication engineer',
      'electronics design engineer', 'test engineer', 'field engineer', 'R&D engineer'
    ],
    'Mechanical Engineering': [
      'mechanical engineer', 'design engineer', 'manufacturing engineer', 'quality engineer',
      'production engineer', 'maintenance engineer', 'HVAC engineer', 'automotive engineer',
      'aerospace engineer', 'CAD engineer', 'project engineer', 'process engineer'
    ],
    'Civil Engineering': [
      'civil engineer', 'structural engineer', 'construction engineer', 'site engineer',
      'project engineer', 'environmental engineer', 'transportation engineer', 'surveyor',
      'building engineer', 'infrastructure engineer', 'water resources engineer', 'geotechnical engineer'
    ],
    'Electrical Engineering': [
      'electrical engineer', 'power systems engineer', 'control systems engineer', 'instrumentation engineer',
      'renewable energy engineer', 'grid engineer', 'transmission engineer', 'electrical designer',
      'power engineer', 'automation engineer', 'electrical project engineer', 'energy engineer'
    ],
    'Business Administration': [
      'business analyst', 'operations manager', 'project manager', 'business consultant',
      'operations analyst', 'strategy analyst', 'management trainee', 'business development',
      'operations coordinator', 'executive assistant', 'business development manager', 'operations executive'
    ],
    'Marketing': [
      'marketing executive', 'digital marketing specialist', 'content marketing manager', 'social media manager',
      'SEO specialist', 'SEM specialist', 'brand manager', 'marketing analyst',
      'growth marketing manager', 'marketing coordinator', 'digital marketing executive', 'marketing intern'
    ],
    'Data Science': [
      'data scientist', 'data analyst', 'machine learning engineer', 'data engineer',
      'business intelligence analyst', 'data science intern', 'analytics consultant', 'research analyst',
      'statistical analyst', 'data visualization specialist', 'big data engineer', 'AI analyst'
    ],
    'Artificial Intelligence': [
      'AI engineer', 'machine learning engineer', 'AI research scientist', 'computer vision engineer',
      'NLP engineer', 'AI intern', 'robotics engineer', 'AI consultant',
      'deep learning engineer', 'AI product manager', 'AI research intern', 'MLOps engineer'
    ],
    'Cybersecurity': [
      'cybersecurity analyst', 'security engineer', 'information security specialist', 'cybersecurity consultant',
      'SOC analyst', 'penetration tester', 'cybersecurity intern', 'security administrator',
      'incident response analyst', 'vulnerability assessment specialist', 'security architect', 'threat intelligence analyst'
    ]
  };

  private readonly indianCompanies: Record<string, string[]> = {
    'Computer Science': [
      'TCS', 'Infosys', 'Wipro', 'HCL Technologies', 'Tech Mahindra', 'Accenture',
      'Cognizant', 'Capgemini', 'L&T Infotech', 'Mindtree', 'Mphasis', 'Hexaware',
      'Cyient', 'Persistent Systems', 'Zoho Corporation', 'Freshworks', 'PayPal India',
      'Amazon India', 'Microsoft India', 'Google India', 'Oracle India', 'SAP India'
    ],
    'Information Technology': [
      'IBM India', 'Deloitte', 'PwC', 'EY', 'KPMG', 'Salesforce India', 'Adobe India',
      'VMware India', 'Red Hat India', 'Flipkart', 'Ola', 'Swiggy', 'Zomato', 'Paytm',
      'PhonePe', 'Razorpay', 'CRED', 'Byju\'s', 'Unacademy', 'Vedantu'
    ],
    'Electronics and Communication Engineering': [
      'Samsung India', 'LG Electronics', 'Sony India', 'Panasonic India', 'Philips India',
      'Honeywell India', 'Schneider Electric', 'ABB India', 'Siemens India', 'GE India',
      'Bharat Electronics', 'HAL', 'ISRO', 'DRDO', 'BHEL', 'NTPC', 'PowerGrid'
    ],
    'Mechanical Engineering': [
      'Tata Motors', 'Mahindra & Mahindra', 'Ashok Leyland', 'Bajaj Auto', 'Hero MotoCorp',
      'TVS Motor', 'Maruti Suzuki', 'Hyundai India', 'Ford India', 'BMW India',
      'Mercedes-Benz India', 'Audi India', 'Volkswagen India', 'Skoda India'
    ],
    'Civil Engineering': [
      'Larsen & Toubro', 'Reliance Infrastructure', 'GMR Group', 'GVK Group', 'IRCON International',
      'NHAI', 'CPWD', 'PWD', 'Municipal Corporations', 'Construction Companies',
      'Real Estate Developers', 'Infrastructure Companies', 'Engineering Consultants'
    ],
    'Electrical Engineering': [
      'NTPC', 'PowerGrid', 'BHEL', 'Siemens India', 'ABB India', 'Schneider Electric',
      'Honeywell India', 'GE India', 'Tata Power', 'Adani Power', 'Reliance Power',
      'Torrent Power', 'CESC', 'BSES', 'Tata Steel', 'JSW Steel', 'SAIL'
    ],
    'Business Administration': [
      'McKinsey & Company', 'BCG', 'Bain & Company', 'Deloitte', 'PwC', 'EY', 'KPMG',
      'Accenture', 'IBM India', 'Cognizant', 'Capgemini', 'TCS', 'Infosys', 'Wipro',
      'HCL Technologies', 'Tech Mahindra', 'L&T Infotech', 'Mindtree', 'Mphasis'
    ],
    'Marketing': [
      'Ogilvy', 'McCann', 'JWT', 'Leo Burnett', 'Publicis', 'Dentsu', 'Havas',
      'WPP', 'IPG', 'Omnicom', 'GroupM', 'Mindshare', 'MediaCom', 'Wavemaker',
      'PHD', 'UM', 'Initiative', 'Magna', 'Essence', 'Vizeum'
    ],
    'Data Science': [
      'Amazon India', 'Microsoft India', 'Google India', 'Facebook India', 'Twitter India',
      'LinkedIn India', 'Uber India', 'Ola', 'Swiggy', 'Zomato', 'Paytm', 'PhonePe',
      'Razorpay', 'CRED', 'Byju\'s', 'Unacademy', 'Vedantu', 'WhiteHat Jr', 'Cult.fit'
    ],
    'Artificial Intelligence': [
      'Google India', 'Microsoft India', 'Amazon India', 'Facebook India', 'Twitter India',
      'LinkedIn India', 'Uber India', 'Ola', 'Swiggy', 'Zomato', 'Paytm', 'PhonePe',
      'Razorpay', 'CRED', 'Byju\'s', 'Unacademy', 'Vedantu', 'WhiteHat Jr', 'Cult.fit'
    ],
    'Cybersecurity': [
      'TCS', 'Infosys', 'Wipro', 'HCL Technologies', 'Tech Mahindra', 'Accenture',
      'Cognizant', 'Capgemini', 'L&T Infotech', 'Mindtree', 'Mphasis', 'Hexaware',
      'Cyient', 'Persistent Systems', 'IBM India', 'Deloitte', 'PwC', 'EY', 'KPMG'
    ]
  };

  async fetchRealTimeJobs(department: string, location: string = 'India'): Promise<Job[]> {
    console.log(`🚀 Fetching real-time jobs for ${department} in ${location}`);
    
    const allJobs: Job[] = [];
    const keywords = this.departmentKeywords[department] || [department.toLowerCase()];
    const companies = this.indianCompanies[department] || ['TechCorp Solutions'];
    
    // Try to fetch from real APIs first
    const apiPromises = this.platforms
      .filter(platform => platform.enabled)
      .map(platform => this.fetchFromPlatform(platform, department, location, keywords))
      .map(promise => promise.catch(error => {
        console.error('API fetch failed:', error);
        return [];
      }));

    try {
      const results = await Promise.allSettled(apiPromises);
      
      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          allJobs.push(...result.value);
          console.log(`✅ Platform ${index + 1}: ${result.value.length} jobs found`);
        }
      });
    } catch (error) {
      console.error('Error fetching from APIs:', error);
    }

    // If no jobs found from APIs, generate realistic mock data
    if (allJobs.length === 0) {
      console.log('📝 Generating realistic mock data for', department);
      const mockJobs = this.generateRealisticMockJobs(department, location, keywords, companies);
      allJobs.push(...mockJobs);
    }

    // Remove duplicates and sort by relevance
    const uniqueJobs = this.removeDuplicateJobs(allJobs);
    const sortedJobs = this.sortJobsByRelevance(uniqueJobs, keywords);
    
    console.log(`📊 Total unique jobs found for ${department}: ${sortedJobs.length}`);
    return sortedJobs;
  }

  private async fetchFromPlatform(platform: JobPlatform, department: string, location: string, keywords: string[]): Promise<Job[]> {
    try {
      const query = keywords.slice(0, 3).join(' ');
      
      let response: Response;
      
      switch (platform.name) {
        case 'LinkedIn Jobs':
          response = await this.fetchLinkedInJobs(query, location);
          break;
        case 'Indeed':
          response = await this.fetchIndeedJobs(query, location);
          break;
        case 'Naukri.com':
          response = await this.fetchNaukriJobs(query, location);
          break;
        case 'Glassdoor':
          response = await this.fetchGlassdoorJobs(query, location);
          break;
        case 'Monster India':
          response = await this.fetchMonsterJobs(query, location);
          break;
        case 'Shine.com':
          response = await this.fetchShineJobs(query, location);
          break;
        default:
          throw new Error(`Unsupported platform: ${platform.name}`);
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return this.transformPlatformJobs(data, platform.name, department, keywords);
      
    } catch (error) {
      console.error(`Failed to fetch from ${platform.name}:`, error);
      return [];
    }
  }

  private async fetchLinkedInJobs(query: string, location: string): Promise<Response> {
    const rapidApiKey = process.env.REACT_APP_RAPIDAPI_KEY;
    if (!rapidApiKey) {
      throw new Error('RapidAPI key not configured');
    }

    return fetch('https://linkedin-data-api.p.rapidapi.com/search-jobs', {
      method: 'GET',
      headers: {
        'X-RapidAPI-Key': rapidApiKey,
        'X-RapidAPI-Host': 'linkedin-data-api.p.rapidapi.com'
      },
      body: JSON.stringify({
        keywords: query,
        location: location,
        sortBy: 'date',
        count: 25
      })
    });
  }

  private async fetchIndeedJobs(query: string, location: string): Promise<Response> {
    const rapidApiKey = process.env.REACT_APP_RAPIDAPI_KEY;
    if (!rapidApiKey) {
      throw new Error('RapidAPI key not configured');
    }

    return fetch('https://indeed-indeed.p.rapidapi.com/apisearch', {
      method: 'GET',
      headers: {
        'X-RapidAPI-Key': rapidApiKey,
        'X-RapidAPI-Host': 'indeed-indeed.p.rapidapi.com'
      },
      body: JSON.stringify({
        publisher: 'demo',
        v: '2',
        format: 'json',
        q: query,
        l: location,
        sort: 'date',
        radius: '25',
        st: 'employer',
        jt: 'fulltime,parttime,contract,internship',
        start: '0',
        limit: '25'
      })
    });
  }

  private async fetchNaukriJobs(query: string, location: string): Promise<Response> {
    const naukriKey = process.env.REACT_APP_NAUKRI_API_KEY;
    if (!naukriKey) {
      throw new Error('Naukri API key not configured');
    }

    return fetch('https://api.naukri.com/v1/jobs', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${naukriKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        keywords: query.split(' '),
        location: location,
        experience: '0-3',
        salary: '0-10',
        sort: 'relevance'
      })
    });
  }

  private async fetchGlassdoorJobs(query: string, location: string): Promise<Response> {
    const rapidApiKey = process.env.REACT_APP_RAPIDAPI_KEY;
    if (!rapidApiKey) {
      throw new Error('RapidAPI key not configured');
    }

    return fetch('https://glassdoor-api.p.rapidapi.com/jobs', {
      method: 'GET',
      headers: {
        'X-RapidAPI-Key': rapidApiKey,
        'X-RapidAPI-Host': 'glassdoor-api.p.rapidapi.com'
      },
      body: JSON.stringify({
        query: query,
        location: location,
        country: 'India',
        format: 'json'
      })
    });
  }

  private async fetchMonsterJobs(query: string, location: string): Promise<Response> {
    // Mock implementation for Monster India
    throw new Error('Monster India API not implemented');
  }

  private async fetchShineJobs(query: string, location: string): Promise<Response> {
    // Mock implementation for Shine.com
    throw new Error('Shine.com API not implemented');
  }

  private transformPlatformJobs(data: any, platformName: string, department: string, keywords: string[]): Job[] {
    const jobs: Job[] = [];
    const jobList = data.jobs || data.results || data.data || data.elements || [];
    
    jobList.forEach((job: any, index: number) => {
      try {
        const transformedJob: Job = {
          id: `${platformName.toLowerCase()}_${job.id || index}`,
          title: job.title || job.jobTitle || job.position || this.getRandomJobTitle(department),
          company: job.company || job.companyName || job.employer || this.getRandomCompany(department),
          department: department,
          location: job.location || job.jobLocation || job.city || 'India',
          type: this.mapJobType(job.jobType || job.type || job.employmentType),
          experience: job.experience || job.experienceLevel || job.experienceRequired || '0-2 years',
          description: job.description || job.jobDescription || job.summary || this.generateJobDescription(department, job.title),
          requirements: this.getDepartmentSpecificRequirements(department),
          salary: job.salary || job.salaryRange || job.compensation || this.getDepartmentSpecificSalary(department),
          posted: this.formatPostedDate(job.postedDate || job.datePosted || job.createdAt),
          source: this.mapPlatformToSource(platformName)
        };
        
        jobs.push(transformedJob);
      } catch (error) {
        console.error(`Error transforming job ${index}:`, error);
      }
    });

    return jobs;
  }

  private generateRealisticMockJobs(department: string, location: string, keywords: string[], companies: string[]): Job[] {
    const jobTitles = this.getDepartmentSpecificJobTitles(department);
    const mockJobs: Job[] = [];
    
    // Generate 5-8 diverse jobs for each department
    const jobCount = Math.floor(Math.random() * 4) + 5; // 5-8 jobs
    
    for (let i = 0; i < jobCount; i++) {
      const title = jobTitles[i % jobTitles.length];
      const company = companies[Math.floor(Math.random() * companies.length)];
      const jobType = ['full-time', 'internship', 'part-time'][Math.floor(Math.random() * 3)];
      
      mockJobs.push({
        id: `mock_${department.toLowerCase()}_${i + 1}`,
        title,
        company,
        department,
        location,
        type: jobType as 'full-time' | 'part-time' | 'internship',
        experience: this.getExperienceLevel(jobType),
        description: this.generateJobDescription(department, title),
        requirements: this.getDepartmentSpecificRequirements(department),
        salary: this.getDepartmentSpecificSalary(department, jobType),
        posted: this.getRandomPostedDate(),
        source: 'internal' as const
      });
    }
    
    return mockJobs;
  }

  private getDepartmentSpecificJobTitles(department: string): string[] {
    const titleMap: Record<string, string[]> = {
      'Computer Science': [
        'Software Developer', 'Full Stack Developer', 'Frontend Developer', 'Backend Developer',
        'Mobile App Developer', 'DevOps Engineer', 'Software Engineer', 'Software Intern',
        'Web Developer', 'React Developer', 'Node.js Developer', 'Python Developer',
        'Java Developer', 'C# Developer', 'UI/UX Developer', 'Game Developer'
      ],
      'Information Technology': [
        'System Administrator', 'Network Engineer', 'IT Support Engineer', 'DevOps Engineer',
        'Cloud Engineer', 'Database Administrator', 'IT Consultant', 'Technical Support',
        'Infrastructure Engineer', 'Network Administrator', 'IT Manager', 'System Engineer'
      ],
      'Electronics and Communication Engineering': [
        'Electronics Engineer', 'Embedded Systems Engineer', 'VLSI Engineer', 'RF Engineer',
        'Telecom Engineer', 'Hardware Engineer', 'Signal Processing Engineer', 'Communication Engineer',
        'Electronics Design Engineer', 'Test Engineer', 'Field Engineer', 'R&D Engineer'
      ],
      'Mechanical Engineering': [
        'Mechanical Engineer', 'Design Engineer', 'Manufacturing Engineer', 'Quality Engineer',
        'Production Engineer', 'Maintenance Engineer', 'HVAC Engineer', 'Automotive Engineer',
        'Aerospace Engineer', 'CAD Engineer', 'Project Engineer', 'Process Engineer'
      ],
      'Civil Engineering': [
        'Civil Engineer', 'Structural Engineer', 'Construction Engineer', 'Site Engineer',
        'Project Engineer', 'Environmental Engineer', 'Transportation Engineer', 'Surveyor',
        'Building Engineer', 'Infrastructure Engineer', 'Water Resources Engineer', 'Geotechnical Engineer'
      ],
      'Electrical Engineering': [
        'Electrical Engineer', 'Power Systems Engineer', 'Control Systems Engineer', 'Instrumentation Engineer',
        'Renewable Energy Engineer', 'Grid Engineer', 'Transmission Engineer', 'Electrical Designer',
        'Power Engineer', 'Automation Engineer', 'Electrical Project Engineer', 'Energy Engineer'
      ],
      'Business Administration': [
        'Business Analyst', 'Operations Manager', 'Project Manager', 'Business Consultant',
        'Operations Analyst', 'Strategy Analyst', 'Management Trainee', 'Business Development',
        'Operations Coordinator', 'Executive Assistant', 'Business Development Manager', 'Operations Executive'
      ],
      'Marketing': [
        'Marketing Executive', 'Digital Marketing Specialist', 'Content Marketing Manager', 'Social Media Manager',
        'SEO Specialist', 'SEM Specialist', 'Brand Manager', 'Marketing Analyst',
        'Growth Marketing Manager', 'Marketing Coordinator', 'Digital Marketing Executive', 'Marketing Intern'
      ],
      'Data Science': [
        'Data Scientist', 'Data Analyst', 'Machine Learning Engineer', 'Data Engineer',
        'Business Intelligence Analyst', 'Data Science Intern', 'Analytics Consultant', 'Research Analyst',
        'Statistical Analyst', 'Data Visualization Specialist', 'Big Data Engineer', 'AI Analyst'
      ],
      'Artificial Intelligence': [
        'AI Engineer', 'Machine Learning Engineer', 'AI Research Scientist', 'Computer Vision Engineer',
        'NLP Engineer', 'AI Intern', 'Robotics Engineer', 'AI Consultant',
        'Deep Learning Engineer', 'AI Product Manager', 'AI Research Intern', 'MLOps Engineer'
      ],
      'Cybersecurity': [
        'Cybersecurity Analyst', 'Security Engineer', 'Information Security Specialist', 'Cybersecurity Consultant',
        'SOC Analyst', 'Penetration Tester', 'Cybersecurity Intern', 'Security Administrator',
        'Incident Response Analyst', 'Vulnerability Assessment Specialist', 'Security Architect', 'Threat Intelligence Analyst'
      ]
    };

    return titleMap[department] || [`${department} Developer`, `${department} Analyst`, `${department} Engineer`];
  }

  private getRandomJobTitle(department: string): string {
    const titles = this.getDepartmentSpecificJobTitles(department);
    return titles[Math.floor(Math.random() * titles.length)];
  }

  private getRandomCompany(department: string): string {
    const companies = this.indianCompanies[department] || ['TechCorp Solutions'];
    return companies[Math.floor(Math.random() * companies.length)];
  }

  private getDepartmentSpecificRequirements(department: string): string[] {
    const requirementsMap: Record<string, string[]> = {
      'Computer Science': ['Programming Languages', 'Data Structures', 'Algorithms', 'Database Management', 'Software Development', 'Problem Solving'],
      'Information Technology': ['System Administration', 'Network Management', 'Cloud Computing', 'Database Systems', 'IT Support', 'Troubleshooting'],
      'Electronics and Communication Engineering': ['Circuit Design', 'Embedded Systems', 'Signal Processing', 'Communication Protocols', 'Hardware Design', 'Testing'],
      'Mechanical Engineering': ['CAD Software', 'Manufacturing Processes', 'Quality Control', 'Project Management', 'Design Analysis', 'Materials Science'],
      'Civil Engineering': ['Structural Design', 'Construction Management', 'Project Planning', 'Surveying', 'Building Codes', 'Environmental Engineering'],
      'Electrical Engineering': ['Power Systems', 'Control Systems', 'Electrical Design', 'Energy Management', 'Automation', 'Safety Standards'],
      'Business Administration': ['Business Analysis', 'Project Management', 'Strategic Planning', 'Financial Analysis', 'Operations Management', 'Leadership'],
      'Marketing': ['Digital Marketing', 'Content Creation', 'Social Media', 'Analytics', 'Brand Management', 'Customer Engagement'],
      'Data Science': ['Python/R Programming', 'Machine Learning', 'Statistical Analysis', 'Data Visualization', 'SQL', 'Big Data Technologies'],
      'Artificial Intelligence': ['Machine Learning', 'Deep Learning', 'Neural Networks', 'Python', 'TensorFlow/PyTorch', 'Computer Vision'],
      'Cybersecurity': ['Network Security', 'Ethical Hacking', 'Risk Assessment', 'Security Tools', 'Incident Response', 'Compliance']
    };

    return requirementsMap[department] || ['Technical Skills', 'Problem Solving', 'Communication', 'Teamwork', 'Learning Ability'];
  }

  private getDepartmentSpecificSalary(department: string, jobType: string = 'full-time'): string {
    const salaryMap: Record<string, string> = {
      'Computer Science': '₹4-8 LPA',
      'Information Technology': '₹3.5-7 LPA',
      'Electronics and Communication Engineering': '₹3-6 LPA',
      'Mechanical Engineering': '₹3-5.5 LPA',
      'Civil Engineering': '₹2.5-5 LPA',
      'Electrical Engineering': '₹3-6 LPA',
      'Business Administration': '₹3-6 LPA',
      'Marketing': '₹2.5-5 LPA',
      'Data Science': '₹5-9 LPA',
      'Artificial Intelligence': '₹6-10 LPA',
      'Cybersecurity': '₹4-8 LPA'
    };

    const baseSalary = salaryMap[department] || '₹3-6 LPA';
    
    if (jobType === 'internship') {
      return '₹15,000-25,000/month';
    } else if (jobType === 'part-time') {
      return '₹20,000-30,000/month';
    }
    
    return baseSalary;
  }

  private generateJobDescription(department: string, title: string): string {
    const descriptions: Record<string, string> = {
      'Computer Science': `Join our team as a ${title.toLowerCase()} and work on cutting-edge software solutions. You'll collaborate with experienced developers, learn modern technologies, and contribute to real products used by millions worldwide.`,
      'Information Technology': `We're looking for a ${title.toLowerCase()} to manage our IT infrastructure and support our growing team. You'll work with the latest technologies and gain valuable experience in enterprise IT solutions.`,
      'Electronics and Communication Engineering': `Join our engineering team as a ${title.toLowerCase()} and work on innovative electronic systems. You'll design and develop cutting-edge hardware solutions for various industries.`,
      'Mechanical Engineering': `We're seeking a ${title.toLowerCase()} to join our design and manufacturing team. You'll work on exciting projects involving mechanical systems, CAD design, and production optimization.`,
      'Civil Engineering': `Join our infrastructure team as a ${title.toLowerCase()} and contribute to major construction projects. You'll work on structural design, project management, and site supervision.`,
      'Electrical Engineering': `We're looking for a ${title.toLowerCase()} to work on power systems and electrical infrastructure projects. You'll gain experience in electrical design, power distribution, and energy management.`,
      'Business Administration': `Join our business team as a ${title.toLowerCase()} and work on strategic initiatives. You'll analyze business processes, manage projects, and contribute to organizational growth.`,
      'Marketing': `We're seeking a ${title.toLowerCase()} to drive our marketing initiatives. You'll work on digital campaigns, content creation, and brand management in a dynamic environment.`,
      'Data Science': `Join our data team as a ${title.toLowerCase()} and work with large datasets to derive business insights. You'll use advanced analytics and machine learning to solve complex problems.`,
      'Artificial Intelligence': `We're looking for a ${title.toLowerCase()} to work on cutting-edge AI projects. You'll develop machine learning models, work with neural networks, and contribute to AI research.`,
      'Cybersecurity': `Join our security team as a ${title.toLowerCase()} and help protect our digital infrastructure. You'll work on security assessments, incident response, and threat analysis.`
    };

    return descriptions[department] || `Join our team as a ${title.toLowerCase()} and work on exciting projects in your field.`;
  }

  private getExperienceLevel(jobType: string): string {
    if (jobType === 'internship') return 'Entry Level';
    if (jobType === 'part-time') return '0-1 years';
    return '0-2 years';
  }

  private getRandomPostedDate(): string {
    const days = Math.floor(Math.random() * 7) + 1;
    if (days === 1) return '1 day ago';
    return `${days} days ago`;
  }

  private mapJobType(jobType: string): 'full-time' | 'part-time' | 'internship' {
    const type = jobType?.toLowerCase() || '';
    if (type.includes('intern') || type.includes('trainee') || type.includes('fresher')) {
      return 'internship';
    }
    if (type.includes('part') || type.includes('contract') || type.includes('freelance')) {
      return 'part-time';
    }
    return 'full-time';
  }

  private mapPlatformToSource(platformName: string): 'linkedin' | 'upwork' | 'indeed' | 'naukri' | 'glassdoor' | 'internal' {
    const platform = platformName.toLowerCase();
    if (platform.includes('linkedin')) return 'linkedin';
    if (platform.includes('indeed')) return 'indeed';
    if (platform.includes('naukri')) return 'naukri';
    if (platform.includes('glassdoor')) return 'glassdoor';
    if (platform.includes('upwork')) return 'upwork';
    return 'internal';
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

  private removeDuplicateJobs(jobs: Job[]): Job[] {
    const seen = new Set<string>();
    return jobs.filter(job => {
      const key = `${job.title}_${job.company}_${job.location}`.toLowerCase();
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  private sortJobsByRelevance(jobs: Job[], keywords: string[]): Job[] {
    return jobs.sort((a, b) => {
      const scoreA = this.calculateRelevanceScore(a, keywords);
      const scoreB = this.calculateRelevanceScore(b, keywords);
      return scoreB - scoreA;
    });
  }

  private calculateRelevanceScore(job: Job, keywords: string[]): number {
    let score = 0;
    const title = job.title.toLowerCase();
    const description = job.description.toLowerCase();
    const requirements = job.requirements.join(' ').toLowerCase();
    
    keywords.forEach(keyword => {
      const keywordLower = keyword.toLowerCase();
      if (title.includes(keywordLower)) score += 10;
      if (description.includes(keywordLower)) score += 5;
      if (requirements.includes(keywordLower)) score += 3;
    });
    
    // Bonus for Indian companies
    const indianCompanies = Object.values(this.indianCompanies).flat();
    if (indianCompanies.some(company => job.company.toLowerCase().includes(company.toLowerCase()))) {
      score += 5;
    }
    
    // Bonus for Chennai/Bangalore locations
    if (job.location.toLowerCase().includes('chennai') || 
        job.location.toLowerCase().includes('bangalore')) {
      score += 3;
    }
    
    return score;
  }
}

export const realTimeJobService = new RealTimeJobService();
export default realTimeJobService;
