import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import WelcomeScreen from './components/WelcomeScreen';
import JobList from './components/JobList';
import ApplicationFlow from './components/ApplicationFlow';
import InterviewSimulation from './components/InterviewSimulation';
import ResultsScreen from './components/ResultsScreen';
import JobOfferScreen from './components/JobOfferScreen';
import { Student, Application, Job } from './types';
import { JobProvider, useJobContext } from './contexts/JobContext';

type AppState = 'welcome' | 'jobs' | 'application' | 'interview' | 'results' | 'offer';

function AppContent() {
  const [currentState, setCurrentState] = useState<AppState>('welcome');
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);
  const [currentApplication, setCurrentApplication] = useState<Application | null>(null);
  const [resumeScore, setResumeScore] = useState<number>(0);
  const [interviewScore, setInterviewScore] = useState<number>(0);
  
  const { selectedJob, setSelectedJob, getJobById } = useJobContext();

  const handleGetStarted = (studentData: { name: string; email: string; department: string; year: number }) => {
    const student: Student = {
      id: Date.now().toString(),
      ...studentData
    };
    setCurrentStudent(student);
    setCurrentState('jobs');
  };

  const handleJobApplication = (jobId: string) => {
    const job = getJobById(jobId);
    if (job) {
      setSelectedJob(job);
      setCurrentState('application');
    }
  };

  const handleApplicationSubmit = (applicationData: { 
    resume: string; 
    coverLetter: string; 
    resumeScore?: number;
    resumeFile?: File;
  }) => {
    if (!selectedJob || !currentStudent) return;

    // Use provided resume score or calculate one
    const calculatedResumeScore = applicationData.resumeScore || Math.min(100, 
      (applicationData.resume.length > 200 ? 40 : applicationData.resume.length / 5) + 
      (applicationData.coverLetter.length > 100 ? 30 : applicationData.coverLetter.length / 3.33) +
      30 // Base score
    );
    
    setResumeScore(calculatedResumeScore);

    const application: Application = {
      id: Date.now().toString(),
      jobId: selectedJob.id,
      studentId: currentStudent.id,
      status: 'pending',
      appliedAt: new Date().toISOString(),
      resumeScore: calculatedResumeScore
    };
    setCurrentApplication(application);

    // For simulation jobs, stay on application submitted screen
    // User will manually proceed to interview via the "Continue to Interview" button
  };

  const handleInterviewComplete = (score: number) => {
    console.log('🎯 Interview completed with score:', score);
    setInterviewScore(score);
    // Always proceed to results immediately
    setCurrentState('results');
  };

  const handleResultsContinue = () => {
    const overallScore = (resumeScore + interviewScore) / 2;
    console.log('🎯 Overall score calculated:', overallScore);
    
    if (overallScore >= 70) {
      console.log('✅ Score above 70% - proceeding to job offer');
      setCurrentState('offer');
    } else {
      console.log('❌ Score below 70% - returning to job list');
      // Restart the application process
      setCurrentState('jobs');
      setSelectedJob(null);
      setCurrentApplication(null);
      setResumeScore(0);
      setInterviewScore(0);
    }
  };

  const handleBackToJobs = () => {
    setCurrentState('jobs');
    setSelectedJob(null);
    setCurrentApplication(null);
    setResumeScore(0);
    setInterviewScore(0);
  };

  const handleProceedToInterview = () => {
    // Always allow proceeding to interview for any job
    setCurrentState('interview');
  };

  if (currentState === 'welcome') {
    return <WelcomeScreen onGetStarted={handleGetStarted} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        currentStudent={currentStudent || undefined} 
        onProfileClick={() => {}} 
      />
      
      {currentState === 'jobs' && currentStudent && (
        <JobList
          studentDepartment={currentStudent.department}
          onApply={handleJobApplication}
        />
      )}

      {currentState === 'application' && selectedJob && currentStudent && (
        <ApplicationFlow
          job={selectedJob}
          studentEmail={currentStudent.email}
          studentName={currentStudent.name}
          onSubmit={handleApplicationSubmit}
          onBack={handleBackToJobs}
          onProceedToInterview={handleProceedToInterview}
        />
      )}

      {currentState === 'interview' && selectedJob && currentStudent && (
        <InterviewSimulation
          jobTitle={selectedJob.title}
          companyName={selectedJob.company}
          department={currentStudent.department}
          onComplete={handleInterviewComplete}
        />
      )}

      {currentState === 'results' && selectedJob && (
        <div>
          {console.log('🎯 Rendering ResultsScreen with:', {
            jobTitle: selectedJob.title,
            companyName: selectedJob.company,
            resumeScore,
            interviewScore,
            overallScore: (resumeScore + interviewScore) / 2
          })}
          <ResultsScreen
            jobTitle={selectedJob.title}
            companyName={selectedJob.company}
            resumeScore={resumeScore}
            interviewScore={interviewScore}
            overallScore={(resumeScore + interviewScore) / 2}
            onContinue={handleResultsContinue}
          />
        </div>
      )}

      {/* Fallback for any unhandled state */}
      {currentState === 'results' && !selectedJob && (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Loading Results...</h2>
            <p className="text-gray-600">Please wait while we process your interview results.</p>
            <button 
              onClick={() => setCurrentState('jobs')}
              className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Back to Jobs
            </button>
          </div>
        </div>
      )}

      {currentState === 'offer' && selectedJob && currentStudent && (
        <JobOfferScreen
          jobTitle={selectedJob.title}
          companyName={selectedJob.company}
          salary={selectedJob.salary || '₹6-8 LPA'}
          startDate="March 1, 2025"
          location={selectedJob.location}
          studentEmail={currentStudent.email}
          studentName={currentStudent.name}
          onAccept={() => {}}
          onDecline={handleBackToJobs}
          onBackToJobs={handleBackToJobs}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <JobProvider>
      <AppContent />
    </JobProvider>
  );
}

export default App;