interface ResumeScore {
  overall: number;
  breakdown: {
    technicalSkills: number;
    education: number;
    experience: number;
    projects: number;
    achievements: number;
    formatting: number;
  };
  feedback: string[];
  suggestions: string[];
}

class ResumeScoringService {
  private readonly TECHNICAL_KEYWORDS = [
    'javascript', 'python', 'java', 'react', 'node.js', 'html', 'css',
    'sql', 'mongodb', 'git', 'aws', 'docker', 'typescript', 'angular',
    'vue', 'express', 'django', 'flask', 'spring', 'mysql', 'postgresql'
  ];

  private readonly EDUCATION_KEYWORDS = [
    'bachelor', 'master', 'degree', 'engineering', 'computer science',
    'information technology', 'cgpa', 'gpa', 'university', 'college'
  ];

  private readonly EXPERIENCE_KEYWORDS = [
    'internship', 'experience', 'worked', 'developed', 'created',
    'implemented', 'collaborated', 'team', 'project', 'company'
  ];

  private readonly PROJECT_KEYWORDS = [
    'project', 'built', 'developed', 'created', 'implemented',
    'application', 'website', 'system', 'app', 'software'
  ];

  private readonly ACHIEVEMENT_KEYWORDS = [
    'achievement', 'award', 'certification', 'competition', 'winner',
    'first', 'second', 'third', 'position', 'rank', 'certified'
  ];

  scoreResume(resumeContent: string, jobRequirements: string[]): ResumeScore {
    const content = resumeContent.toLowerCase();
    
    // Calculate individual scores
    const technicalSkills = this.calculateTechnicalSkillsScore(content, jobRequirements);
    const education = this.calculateEducationScore(content);
    const experience = this.calculateExperienceScore(content);
    const projects = this.calculateProjectsScore(content);
    const achievements = this.calculateAchievementsScore(content);
    const formatting = this.calculateFormattingScore(resumeContent);

    // Calculate overall score with weights
    const overall = Math.round(
      (technicalSkills * 0.3) +
      (education * 0.2) +
      (experience * 0.2) +
      (projects * 0.15) +
      (achievements * 0.1) +
      (formatting * 0.05)
    );

    // Generate feedback and suggestions
    const feedback = this.generateFeedback({
      technicalSkills,
      education,
      experience,
      projects,
      achievements,
      formatting
    }, jobRequirements);

    const suggestions = this.generateSuggestions({
      technicalSkills,
      education,
      experience,
      projects,
      achievements,
      formatting
    }, jobRequirements);

    return {
      overall: Math.min(100, Math.max(0, overall)),
      breakdown: {
        technicalSkills,
        education,
        experience,
        projects,
        achievements,
        formatting
      },
      feedback,
      suggestions
    };
  }

  private calculateTechnicalSkillsScore(content: string, jobRequirements: string[]): number {
    let score = 0;
    const maxScore = 100;

    // Check for technical keywords
    const foundKeywords = this.TECHNICAL_KEYWORDS.filter(keyword => 
      content.includes(keyword)
    );
    score += (foundKeywords.length / this.TECHNICAL_KEYWORDS.length) * 40;

    // Check for job-specific requirements
    const jobKeywords = jobRequirements.map(req => req.toLowerCase());
    const matchedRequirements = jobKeywords.filter(req => 
      content.includes(req) || this.TECHNICAL_KEYWORDS.some(tech => 
        req.includes(tech) && content.includes(tech)
      )
    );
    score += (matchedRequirements.length / jobKeywords.length) * 60;

    return Math.min(maxScore, score);
  }

  private calculateEducationScore(content: string): number {
    let score = 0;
    const maxScore = 100;

    // Check for education keywords
    const foundKeywords = this.EDUCATION_KEYWORDS.filter(keyword => 
      content.includes(keyword)
    );
    score += (foundKeywords.length / this.EDUCATION_KEYWORDS.length) * 50;

    // Check for degree information
    if (content.includes('bachelor') || content.includes('master')) {
      score += 30;
    }

    // Check for CGPA/GPA
    if (content.includes('cgpa') || content.includes('gpa')) {
      score += 20;
    }

    return Math.min(maxScore, score);
  }

  private calculateExperienceScore(content: string): number {
    let score = 0;
    const maxScore = 100;

    // Check for experience keywords
    const foundKeywords = this.EXPERIENCE_KEYWORDS.filter(keyword => 
      content.includes(keyword)
    );
    score += (foundKeywords.length / this.EXPERIENCE_KEYWORDS.length) * 60;

    // Check for internship experience
    if (content.includes('internship') || content.includes('intern')) {
      score += 40;
    }

    return Math.min(maxScore, score);
  }

  private calculateProjectsScore(content: string): number {
    let score = 0;
    const maxScore = 100;

    // Check for project keywords
    const foundKeywords = this.PROJECT_KEYWORDS.filter(keyword => 
      content.includes(keyword)
    );
    score += (foundKeywords.length / this.PROJECT_KEYWORDS.length) * 70;

    // Count number of projects mentioned
    const projectCount = (content.match(/project/gi) || []).length;
    score += Math.min(30, projectCount * 10);

    return Math.min(maxScore, score);
  }

  private calculateAchievementsScore(content: string): number {
    let score = 0;
    const maxScore = 100;

    // Check for achievement keywords
    const foundKeywords = this.ACHIEVEMENT_KEYWORDS.filter(keyword => 
      content.includes(keyword)
    );
    score += (foundKeywords.length / this.ACHIEVEMENT_KEYWORDS.length) * 80;

    // Check for certifications
    if (content.includes('certification') || content.includes('certified')) {
      score += 20;
    }

    return Math.min(maxScore, score);
  }

  private calculateFormattingScore(resumeContent: string): number {
    let score = 0;
    const maxScore = 100;

    // Check for proper structure
    const lines = resumeContent.split('\n').filter(line => line.trim().length > 0);
    score += Math.min(30, lines.length * 2);

    // Check for contact information
    if (resumeContent.includes('@') && resumeContent.includes('+')) {
      score += 20;
    }

    // Check for section headers
    const sections = ['education', 'experience', 'skills', 'projects', 'achievements'];
    const foundSections = sections.filter(section => 
      resumeContent.toLowerCase().includes(section)
    );
    score += (foundSections.length / sections.length) * 50;

    return Math.min(maxScore, score);
  }

  private generateFeedback(scores: any, jobRequirements: string[]): string[] {
    const feedback: string[] = [];

    if (scores.technicalSkills >= 80) {
      feedback.push('Excellent technical skills alignment with job requirements');
    } else if (scores.technicalSkills >= 60) {
      feedback.push('Good technical skills, but could be more specific');
    } else {
      feedback.push('Technical skills need improvement to match job requirements');
    }

    if (scores.education >= 70) {
      feedback.push('Strong educational background');
    } else {
      feedback.push('Consider highlighting your educational achievements more prominently');
    }

    if (scores.experience >= 60) {
      feedback.push('Good experience and internship background');
    } else {
      feedback.push('Try to include more relevant experience or internships');
    }

    if (scores.projects >= 70) {
      feedback.push('Impressive project portfolio');
    } else {
      feedback.push('Add more detailed project descriptions');
    }

    if (scores.achievements >= 50) {
      feedback.push('Good achievements and certifications');
    } else {
      feedback.push('Consider adding more achievements and certifications');
    }

    return feedback;
  }

  private generateSuggestions(scores: any, jobRequirements: string[]): string[] {
    const suggestions: string[] = [];

    if (scores.technicalSkills < 70) {
      suggestions.push('Highlight more technical skills relevant to the job');
      suggestions.push('Include specific technologies mentioned in the job description');
    }

    if (scores.projects < 60) {
      suggestions.push('Add more detailed project descriptions with technologies used');
      suggestions.push('Include links to GitHub repositories or live demos');
    }

    if (scores.experience < 50) {
      suggestions.push('Include any freelance work or personal projects as experience');
      suggestions.push('Highlight relevant coursework and academic projects');
    }

    if (scores.formatting < 60) {
      suggestions.push('Improve resume formatting and structure');
      suggestions.push('Use consistent formatting and clear section headers');
    }

    suggestions.push('Quantify your achievements with specific numbers and metrics');
    suggestions.push('Tailor your resume to match the specific job requirements');

    return suggestions;
  }
}

export const resumeScoringService = new ResumeScoringService();
export default resumeScoringService;
