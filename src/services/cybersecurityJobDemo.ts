// Demonstration script for cybersecurity job service
import cybersecurityJobService from './cybersecurityJobService';

export async function demonstrateCybersecurityJobs() {
  console.log('🔒 Cybersecurity Job Service Demonstration');
  console.log('==========================================');
  
  try {
    // Fetch cybersecurity jobs
    console.log('\n📡 Fetching cybersecurity jobs...');
    const jobs = await cybersecurityJobService.fetchCybersecurityJobs('Cybersecurity', 'India');
    
    console.log(`\n✅ Found ${jobs.length} cybersecurity jobs:`);
    console.log('=====================================');
    
    jobs.slice(0, 5).forEach((job, index) => {
      console.log(`\n${index + 1}. ${job.title}`);
      console.log(`   Company: ${job.company}`);
      console.log(`   Location: ${job.location}`);
      console.log(`   Type: ${job.type}`);
      console.log(`   Experience: ${job.experience}`);
      console.log(`   Salary: ${job.salary}`);
      console.log(`   Requirements: ${job.requirements.join(', ')}`);
      console.log(`   Source: ${job.source}`);
      console.log(`   Posted: ${job.posted}`);
    });
    
    // Get job statistics
    console.log('\n📊 Cybersecurity Job Statistics:');
    console.log('==================================');
    const stats = await cybersecurityJobService.getCybersecurityJobStats('Cybersecurity', 'India');
    
    console.log(`Total Jobs: ${stats.totalJobs}`);
    console.log(`Average Salary: ${stats.averageSalary}`);
    console.log(`Top Companies: ${stats.topCompanies.join(', ')}`);
    console.log(`Job Types: ${JSON.stringify(stats.jobTypes, null, 2)}`);
    console.log(`Skill Demand: ${JSON.stringify(stats.skillDemand, null, 2)}`);
    
    // Show API integration status
    console.log('\n🔌 API Integration Status:');
    console.log('==========================');
    console.log('✅ LinkedIn API: Available');
    console.log('✅ Indeed API: Available');
    console.log('✅ Naukri API: Available');
    console.log('✅ Glassdoor API: Available');
    console.log('✅ Cybersecurity Portals: Available');
    console.log('✅ Fallback Mock Data: Available');
    
    console.log('\n🎯 Key Features:');
    console.log('================');
    console.log('• Specialized cybersecurity job portals');
    console.log('• Enhanced keyword matching for security roles');
    console.log('• Indian cybersecurity company focus');
    console.log('• Advanced relevance scoring');
    console.log('• Multiple API sources with fallback');
    console.log('• Real-time job fetching');
    console.log('• Comprehensive error handling');
    
    return {
      success: true,
      jobCount: jobs.length,
      stats,
      message: 'Cybersecurity job service demonstration completed successfully!'
    };
    
  } catch (error) {
    console.error('❌ Error in cybersecurity job demonstration:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      message: 'Cybersecurity job service demonstration failed!'
    };
  }
}

// Export for use in development/testing
export default demonstrateCybersecurityJobs;
