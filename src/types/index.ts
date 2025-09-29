export interface Student {
  id: string;
  name: string;
  email: string;
  department: string;
  year: number;
  resume?: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  department: string;
  location: string;
  type: 'full-time' | 'part-time' | 'internship';
  experience: string;
  description: string;
  requirements: string[];
  salary?: string;
  posted: string;
  source: 'linkedin' | 'upwork' | 'indeed' | 'naukri' | 'glassdoor' | 'internal';
  isSimulation?: boolean;
}

export interface Application {
  id: string;
  jobId: string;
  studentId: string;
  status: 'pending' | 'reviewing' | 'interview' | 'accepted' | 'rejected';
  appliedAt: string;
  resumeScore?: number;
  interviewScore?: number;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  type: 'technical' | 'behavioral' | 'situational';
  expectedPoints: string[];
}