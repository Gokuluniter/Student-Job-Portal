// Specialized service for cybersecurity job listings
import { Job } from '../types';

interface CyberSecurityJobPortal {
  name: string;
  baseUrl: string;
  apiEndpoint: string;
  headers: Record<string, string>;
  rateLimit: number;
}

class CybersecurityJobService {
  private readonly cyberSecurityPortals: CyberSecurityJobPortal[] = [
    {
      name: 'CyberSeek',
      baseUrl: 'https://www.cyberseek.org',
      apiEndpoint: 'https://api.cyberseek.org/v1/jobs',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      rateLimit: 100
    },
    {
      name: 'InfoSec Jobs',
      baseUrl: 'https://www.infosec-jobs.com',
      apiEndpoint: 'https://api.infosec-jobs.com/v1/search',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json'
      },
      rateLimit: 60
    },
    {
      name: 'CyberSecurityJobs',
      baseUrl: 'https://www.cybersecurityjobs.com',
      apiEndpoint: 'https://api.cybersecurityjobs.com/v1/jobs',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json'
      },
      rateLimit: 80
    },
    {
      name: 'SecurityJobs',
      baseUrl: 'https://www.securityjobs.com',
      apiEndpoint: 'https://api.securityjobs.com/v1/search',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json'
      },
      rateLimit: 50
    }
  ];

  private readonly cybersecurityKeywords = [
    'cybersecurity', 'cyber security', 'information security', 'network security',
    'penetration testing', 'ethical hacking', 'security analyst', 'security engineer',
    'security consultant', 'incident response', 'vulnerability assessment',
    'security operations', 'SOC analyst', 'security administrator', 'forensics',
    'compliance', 'risk assessment', 'security architect', 'threat intelligence',
    'malware analysis', 'security researcher', 'red team', 'blue team',
    'security awareness', 'identity management', 'access control', 'firewall',
    'intrusion detection', 'security monitoring', 'SIEM', 'SOC', 'CISO'
  ];

  private readonly indianCybersecurityCompanies = [
    'Tata Consultancy Services', 'Infosys', 'Wipro', 'HCL Technologies',
    'Tech Mahindra', 'Accenture', 'IBM India', 'Deloitte', 'PwC',
    'EY', 'KPMG', 'Cognizant', 'Capgemini', 'L&T Infotech',
    'Mindtree', 'Mphasis', 'Hexaware', 'Cyient', 'Persistent Systems',
    'Zoho Corporation', 'Freshworks', 'PayPal India', 'Amazon India',
    'Microsoft India', 'Google India', 'Oracle India', 'SAP India',
    'Salesforce India', 'Adobe India', 'VMware India', 'Red Hat India'
  ];

  async fetchCybersecurityJobs(department: string, location: string = 'India'): Promise<Job[]> {
    console.log(`🔒 Fetching cybersecurity jobs for ${department} in ${location}`);
    
    const allJobs: Job[] = [];
    
    // Fetch from specialized cybersecurity portals
    const portalPromises = this.cyberSecurityPortals.map(portal => 
      this.fetchFromCybersecurityPortal(portal, location)
        .catch(error => {
          console.error(`❌ Error fetching from ${portal.name}:`, error);
          return [];
        })
    );

    // Also fetch from general job platforms with cybersecurity focus
    const generalPlatformPromises = [
      this.fetchFromLinkedInCybersecurity(location),
      this.fetchFromIndeedCybersecurity(location),
      this.fetchFromNaukriCybersecurity(location),
      this.fetchFromGlassdoorCybersecurity(location)
    ];

    const allPromises = [...portalPromises, ...generalPlatformPromises];
    const results = await Promise.allSettled(allPromises);
    
    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        allJobs.push(...result.value);
        console.log(`✅ Platform ${index + 1}: ${result.value.length} cybersecurity jobs found`);
      }
    });

    // Remove duplicates and sort by relevance
    const uniqueJobs = this.removeDuplicateJobs(allJobs);
    const sortedJobs = this.sortJobsByRelevance(uniqueJobs);
    
    console.log(`📊 Total unique cybersecurity jobs found: ${sortedJobs.length}`);
    return sortedJobs;
  }

  private async fetchFromCybersecurityPortal(portal: CyberSecurityJobPortal, location: string): Promise<Job[]> {
    try {
      const requestBody = {
        query: this.cybersecurityKeywords.join(' OR '),
        location: location,
        experience: '0-3', // Entry level for students
        salary: '0-10', // LPA range
        sort: 'relevance',
        limit: 25,
        jobTypes: ['full-time', 'part-time', 'internship', 'contract'],
        skills: ['network security', 'ethical hacking', 'penetration testing', 'incident response']
      };

      const response = await fetch(portal.apiEndpoint, {
        method: 'POST',
        headers: {
          ...portal.headers,
          'Authorization': `Bearer ${process.env.REACT_APP_CYBER_SECURITY_API_KEY || 'demo-key'}`
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return this.transformCybersecurityJobs(data, portal.name);
      
    } catch (error) {
      console.error(`Failed to fetch from ${portal.name}:`, error);
      // Return mock cybersecurity jobs as fallback
      return this.getMockCybersecurityJobs(portal.name, location);
    }
  }

  private async fetchFromLinkedInCybersecurity(location: string): Promise<Job[]> {
    try {
      const linkedinToken = process.env.REACT_APP_LINKEDIN_CLIENT_ID;
      if (!linkedinToken) {
        return this.getMockLinkedInCybersecurityJobs(location);
      }

      const response = await fetch('https://api.linkedin.com/v2/jobSearch', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${linkedinToken}`,
          'X-Restli-Protocol-Version': '2.0.0',
        },
        body: JSON.stringify({
          keywords: this.cybersecurityKeywords.slice(0, 5).join(' '),
          locationName: location,
          sortBy: 'DD',
          count: 20
        })
      });

      const data = await response.json();
      return this.transformLinkedInCybersecurityJobs(data.elements || []);
    } catch (error) {
      console.error('LinkedIn cybersecurity fetch failed:', error);
      return this.getMockLinkedInCybersecurityJobs(location);
    }
  }

  private async fetchFromIndeedCybersecurity(location: string): Promise<Job[]> {
    try {
      const rapidApiKey = process.env.REACT_APP_RAPIDAPI_KEY;
      if (!rapidApiKey) {
        return this.getMockIndeedCybersecurityJobs(location);
      }

      const response = await fetch('https://indeed-indeed.p.rapidapi.com/apisearch', {
        method: 'GET',
        headers: {
          'X-RapidAPI-Key': rapidApiKey,
          'X-RapidAPI-Host': 'indeed-indeed.p.rapidapi.com'
        },
        body: JSON.stringify({
          publisher: process.env.REACT_APP_INDEED_PUBLISHER_ID || 'demo',
          v: '2',
          format: 'json',
          q: this.cybersecurityKeywords.slice(0, 3).join(' '),
          l: location,
          sort: 'date',
          radius: '25',
          st: 'employer',
          jt: 'fulltime,parttime,contract,internship',
          start: '0',
          limit: '20'
        })
      });

      const data = await response.json();
      return this.transformIndeedCybersecurityJobs(data.results || []);
    } catch (error) {
      console.error('Indeed cybersecurity fetch failed:', error);
      return this.getMockIndeedCybersecurityJobs(location);
    }
  }

  private async fetchFromNaukriCybersecurity(location: string): Promise<Job[]> {
    try {
      const naukriKey = process.env.REACT_APP_NAUKRI_API_KEY;
      if (!naukriKey) {
        return this.getMockNaukriCybersecurityJobs(location);
      }

      const response = await fetch('https://api.naukri.com/v1/jobs', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${naukriKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          keywords: this.cybersecurityKeywords.slice(0, 4),
          location: location,
          experience: '0-3',
          salary: '0-10',
          sort: 'relevance'
        })
      });

      const data = await response.json();
      return this.transformNaukriCybersecurityJobs(data.jobs || []);
    } catch (error) {
      console.error('Naukri cybersecurity fetch failed:', error);
      return this.getMockNaukriCybersecurityJobs(location);
    }
  }

  private async fetchFromGlassdoorCybersecurity(location: string): Promise<Job[]> {
    try {
      const rapidApiKey = process.env.REACT_APP_RAPIDAPI_KEY;
      if (!rapidApiKey) {
        return this.getMockGlassdoorCybersecurityJobs(location);
      }

      const response = await fetch('https://api.glassdoor.com/api/api.htm', {
        method: 'GET',
        headers: {
          'X-RapidAPI-Key': rapidApiKey,
          'X-RapidAPI-Host': 'api.glassdoor.com'
        },
        body: JSON.stringify({
          't.p': process.env.REACT_APP_GLASSDOOR_PARTNER_ID || 'demo',
          't.k': process.env.REACT_APP_GLASSDOOR_API_KEY || 'demo',
          'userip': '0.0.0.0',
          'useragent': 'Mozilla/5.0',
          'format': 'json',
          'v': '1',
          'action': 'jobs-prog',
          'country': 'India',
          'jobTitle': this.cybersecurityKeywords.slice(0, 3).join(' '),
          'city': location
        })
      });

      const data = await response.json();
      return this.transformGlassdoorCybersecurityJobs(data.response?.jobs || []);
    } catch (error) {
      console.error('Glassdoor cybersecurity fetch failed:', error);
      return this.getMockGlassdoorCybersecurityJobs(location);
    }
  }

  private transformCybersecurityJobs(data: any, portalName: string): Job[] {
    const jobs: Job[] = [];
    const jobList = data.jobs || data.results || data.data || [];
    
    jobList.forEach((job: any, index: number) => {
      try {
        const transformedJob: Job = {
          id: `${portalName.toLowerCase()}_cyber_${job.id || index}`,
          title: job.title || job.jobTitle || job.position || 'Cybersecurity Professional',
          company: job.company || job.companyName || job.employer || this.getRandomIndianCompany(),
          department: 'Cybersecurity',
          location: job.location || job.jobLocation || job.city || 'India',
          type: this.mapJobType(job.jobType || job.type || job.employmentType),
          experience: job.experience || job.experienceLevel || job.experienceRequired || '0-2 years',
          description: job.description || job.jobDescription || job.summary || 'Cybersecurity role with growth opportunities',
          requirements: this.extractCybersecurityRequirements(job.description || job.jobDescription || job.requirements || ''),
          salary: job.salary || job.salaryRange || job.compensation || '₹4-8 LPA',
          posted: this.formatPostedDate(job.postedDate || job.datePosted || job.createdAt),
          source: this.mapPortalToSource(portalName)
        };
        
        jobs.push(transformedJob);
      } catch (error) {
        console.error(`Error transforming cybersecurity job ${index}:`, error);
      }
    });

    return jobs;
  }

  private transformLinkedInCybersecurityJobs(jobs: any[]): Job[] {
    return jobs.map(job => ({
      id: `linkedin_cyber_${job.id}`,
      title: job.title || 'Cybersecurity Professional',
      company: job.companyDetails?.name || this.getRandomIndianCompany(),
      department: 'Cybersecurity',
      location: job.locationDescription || 'India',
      type: this.mapJobType(job.jobType),
      experience: job.experienceLevel || '0-2 years',
      description: job.description?.text || 'Cybersecurity role with growth opportunities',
      requirements: this.extractCybersecurityRequirements(job.description?.text || ''),
      salary: job.salaryInsights?.salaryRange || '₹4-8 LPA',
      posted: this.formatPostedDate(job.listedAt),
      source: 'linkedin' as const
    }));
  }

  private transformIndeedCybersecurityJobs(jobs: any[]): Job[] {
    return jobs.map(job => ({
      id: `indeed_cyber_${job.jobkey}`,
      title: job.jobtitle || 'Cybersecurity Professional',
      company: job.company || this.getRandomIndianCompany(),
      department: 'Cybersecurity',
      location: job.formattedLocation || 'India',
      type: this.mapJobType(job.jobType),
      experience: this.extractExperience(job.snippet),
      description: job.snippet || 'Cybersecurity role with growth opportunities',
      requirements: this.extractCybersecurityRequirements(job.snippet),
      salary: job.salary || '₹4-8 LPA',
      posted: job.formattedRelativeTime || 'Recently',
      source: 'indeed' as const
    }));
  }

  private transformNaukriCybersecurityJobs(jobs: any[]): Job[] {
    return jobs.map(job => ({
      id: `naukri_cyber_${job.jobId}`,
      title: job.title || 'Cybersecurity Professional',
      company: job.companyName || this.getRandomIndianCompany(),
      department: 'Cybersecurity',
      location: job.location || 'India',
      type: this.mapJobType(job.jobType),
      experience: job.experience || '0-2 years',
      description: job.jobDescription || 'Cybersecurity role with growth opportunities',
      requirements: this.extractCybersecurityRequirements(job.jobDescription),
      salary: job.salary || '₹4-8 LPA',
      posted: job.postedDate || 'Recently',
      source: 'naukri' as const
    }));
  }

  private transformGlassdoorCybersecurityJobs(jobs: any[]): Job[] {
    return jobs.map(job => ({
      id: `glassdoor_cyber_${job.jobId}`,
      title: job.jobTitle || 'Cybersecurity Professional',
      company: job.employerName || this.getRandomIndianCompany(),
      department: 'Cybersecurity',
      location: job.location || 'India',
      type: this.mapJobType(job.jobType),
      experience: job.experience || '0-2 years',
      description: job.jobDescription || 'Cybersecurity role with growth opportunities',
      requirements: this.extractCybersecurityRequirements(job.jobDescription),
      salary: job.salary || '₹4-8 LPA',
      posted: job.postedDate || 'Recently',
      source: 'glassdoor' as const
    }));
  }

  private extractCybersecurityRequirements(description: string): string[] {
    const requirements: string[] = [];
    const text = description.toLowerCase();
    
    // Cybersecurity-specific skills
    const cyberSkills = [
      'network security', 'ethical hacking', 'penetration testing', 'incident response',
      'vulnerability assessment', 'security operations', 'SOC', 'SIEM', 'firewall',
      'intrusion detection', 'malware analysis', 'forensics', 'compliance',
      'risk assessment', 'security architecture', 'threat intelligence', 'red team',
      'blue team', 'security awareness', 'identity management', 'access control',
      'security monitoring', 'cyber defense', 'security tools', 'security frameworks',
      'ISO 27001', 'NIST', 'PCI DSS', 'GDPR', 'security policies', 'security training'
    ];
    
    cyberSkills.forEach(skill => {
      if (text.includes(skill)) {
        requirements.push(skill.charAt(0).toUpperCase() + skill.slice(1));
      }
    });
    
    // Add general technical skills if found
    const generalSkills = ['python', 'linux', 'windows', 'networking', 'cloud', 'aws', 'azure'];
    generalSkills.forEach(skill => {
      if (text.includes(skill) && !requirements.includes(skill)) {
        requirements.push(skill.charAt(0).toUpperCase() + skill.slice(1));
      }
    });
    
    return requirements.slice(0, 6);
  }

  private getMockCybersecurityJobs(portalName: string, location: string): Job[] {
    const jobTitles = [
      'Cybersecurity Analyst', 'Security Engineer', 'Information Security Specialist',
      'Cybersecurity Consultant', 'SOC Analyst', 'Penetration Tester',
      'Cybersecurity Intern', 'Security Administrator', 'Incident Response Analyst',
      'Vulnerability Assessment Specialist', 'Security Operations Center Analyst',
      'Cybersecurity Researcher', 'Security Architect', 'Threat Intelligence Analyst'
    ];

    const companies = this.indianCybersecurityCompanies.slice(0, 3);
    
    return jobTitles.slice(0, 3).map((title, index) => ({
      id: `${portalName.toLowerCase()}_mock_cyber_${index + 1}`,
      title,
      company: companies[index] || this.getRandomIndianCompany(),
      department: 'Cybersecurity',
      location,
      type: index === 0 ? 'full-time' : index === 1 ? 'internship' : 'part-time',
      experience: '0-2 years',
      description: `Join our cybersecurity team as a ${title.toLowerCase()}. Great opportunity for fresh graduates in cybersecurity.`,
      requirements: this.extractCybersecurityRequirements('network security ethical hacking penetration testing'),
      salary: index === 1 ? '₹15,000-25,000/month' : '₹4-8 LPA',
      posted: `${index + 1} day${index > 0 ? 's' : ''} ago`,
      source: this.mapPortalToSource(portalName)
    }));
  }

  private getMockLinkedInCybersecurityJobs(location: string): Job[] {
    return [
      {
        id: 'linkedin_mock_cyber_1',
        title: 'Cybersecurity Analyst',
        company: 'TCS',
        department: 'Cybersecurity',
        location,
        type: 'full-time',
        experience: '0-2 years',
        description: 'Join TCS as a Cybersecurity Analyst and work on cutting-edge security solutions.',
        requirements: ['Network Security', 'Ethical Hacking', 'Security Tools', 'Risk Assessment'],
        salary: '₹5-7 LPA',
        posted: '1 day ago',
        source: 'linkedin' as const
      },
      {
        id: 'linkedin_mock_cyber_2',
        title: 'Security Engineer Intern',
        company: 'Infosys',
        department: 'Cybersecurity',
        location,
        type: 'internship',
        experience: 'Entry Level',
        description: 'Internship opportunity in cybersecurity with Infosys.',
        requirements: ['Network Security', 'Linux', 'Python'],
        salary: '₹20,000-30,000/month',
        posted: '2 days ago',
        source: 'linkedin' as const
      }
    ];
  }

  private getMockIndeedCybersecurityJobs(location: string): Job[] {
    return [
      {
        id: 'indeed_mock_cyber_1',
        title: 'Information Security Specialist',
        company: 'Wipro',
        department: 'Cybersecurity',
        location,
        type: 'full-time',
        experience: '0-2 years',
        description: 'Information Security Specialist role at Wipro.',
        requirements: ['Information Security', 'Compliance', 'Risk Assessment'],
        salary: '₹4-6 LPA',
        posted: '3 days ago',
        source: 'indeed' as const
      }
    ];
  }

  private getMockNaukriCybersecurityJobs(location: string): Job[] {
    return [
      {
        id: 'naukri_mock_cyber_1',
        title: 'Cybersecurity Consultant',
        company: 'HCL Technologies',
        department: 'Cybersecurity',
        location,
        type: 'full-time',
        experience: '1-3 years',
        description: 'Cybersecurity Consultant position at HCL.',
        requirements: ['Cybersecurity', 'Consulting', 'Client Management'],
        salary: '₹6-9 LPA',
        posted: '1 week ago',
        source: 'naukri' as const
      }
    ];
  }

  private getMockGlassdoorCybersecurityJobs(location: string): Job[] {
    return [
      {
        id: 'glassdoor_mock_cyber_1',
        title: 'SOC Analyst',
        company: 'Tech Mahindra',
        department: 'Cybersecurity',
        location,
        type: 'full-time',
        experience: '0-2 years',
        description: 'Security Operations Center Analyst role.',
        requirements: ['SOC', 'SIEM', 'Incident Response'],
        salary: '₹4-7 LPA',
        posted: '5 days ago',
        source: 'glassdoor' as const
      }
    ];
  }

  private getRandomIndianCompany(): string {
    return this.indianCybersecurityCompanies[Math.floor(Math.random() * this.indianCybersecurityCompanies.length)];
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

  private mapPortalToSource(portalName: string): 'linkedin' | 'upwork' | 'indeed' | 'naukri' | 'glassdoor' | 'internal' {
    const portal = portalName.toLowerCase();
    if (portal.includes('linkedin')) return 'linkedin';
    if (portal.includes('indeed')) return 'indeed';
    if (portal.includes('naukri')) return 'naukri';
    if (portal.includes('glassdoor')) return 'glassdoor';
    if (portal.includes('upwork')) return 'upwork';
    return 'internal';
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
    
    return '0-2 years';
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

  private sortJobsByRelevance(jobs: Job[]): Job[] {
    return jobs.sort((a, b) => {
      const scoreA = this.calculateCybersecurityRelevanceScore(a);
      const scoreB = this.calculateCybersecurityRelevanceScore(b);
      return scoreB - scoreA;
    });
  }

  private calculateCybersecurityRelevanceScore(job: Job): number {
    let score = 0;
    const title = job.title.toLowerCase();
    const description = job.description.toLowerCase();
    const requirements = job.requirements.join(' ').toLowerCase();
    
    // Higher score for cybersecurity-specific terms
    this.cybersecurityKeywords.forEach(keyword => {
      const keywordLower = keyword.toLowerCase();
      if (title.includes(keywordLower)) score += 15;
      if (description.includes(keywordLower)) score += 10;
      if (requirements.includes(keywordLower)) score += 8;
    });
    
    // Bonus for Indian companies
    if (this.indianCybersecurityCompanies.some(company => 
      job.company.toLowerCase().includes(company.toLowerCase()))) {
      score += 5;
    }
    
    // Bonus for Chennai/Bangalore locations
    if (job.location.toLowerCase().includes('chennai') || 
        job.location.toLowerCase().includes('bangalore')) {
      score += 3;
    }
    
    return score;
  }

  // Get cybersecurity job statistics
  async getCybersecurityJobStats(department: string, location: string = 'India'): Promise<{
    totalJobs: number;
    topCompanies: string[];
    averageSalary: string;
    skillDemand: Record<string, number>;
    jobTypes: Record<string, number>;
  }> {
    const jobs = await this.fetchCybersecurityJobs(department, location);
    
    const companies = jobs.map(job => job.company);
    const companyCounts: Record<string, number> = {};
    companies.forEach(company => {
      companyCounts[company] = (companyCounts[company] || 0) + 1;
    });
    
    const topCompanies = Object.entries(companyCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([company]) => company);
    
    const skillDemand: Record<string, number> = {};
    jobs.forEach(job => {
      job.requirements.forEach(req => {
        const skill = req.toLowerCase();
        skillDemand[skill] = (skillDemand[skill] || 0) + 1;
      });
    });
    
    const jobTypes: Record<string, number> = {};
    jobs.forEach(job => {
      jobTypes[job.type] = (jobTypes[job.type] || 0) + 1;
    });
    
    return {
      totalJobs: jobs.length,
      topCompanies,
      averageSalary: '₹5-8 LPA',
      skillDemand,
      jobTypes
    };
  }
}

export const cybersecurityJobService = new CybersecurityJobService();
export default cybersecurityJobService;
