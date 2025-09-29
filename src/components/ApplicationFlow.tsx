import React, { useState } from 'react';
import { CheckCircle, FileText, ArrowRight, Star, Mail } from 'lucide-react';
import { Job } from '../types';
import PDFUpload from './PDFUpload';
import resumeScoringService from '../services/resumeScoringService';
import emailService from '../services/emailService';

interface ApplicationFlowProps {
  job: Job;
  studentEmail: string;
  studentName: string;
  onSubmit: (applicationData: { 
    resume: string; 
    coverLetter: string; 
    resumeScore?: number;
    resumeFile?: File;
  }) => void;
  onBack: () => void;
  onProceedToInterview?: () => void;
}

const ApplicationFlow: React.FC<ApplicationFlowProps> = ({ job, studentEmail, studentName, onSubmit, onBack, onProceedToInterview }) => {
  const [formData, setFormData] = useState({
    resume: '',
    coverLetter: '',
    resumeFile: null as File | null,
    resumeScore: 0
  });
  const [step, setStep] = useState<'form' | 'scoring' | 'submitted' | 'email-sent' | 'offer-accepted'>('form');
  const [isProcessing, setIsProcessing] = useState(false);
  const [acceptanceEmailContent, setAcceptanceEmailContent] = useState<string>('');
  const [scoringResult, setScoringResult] = useState<{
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
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.resumeFile && !formData.resume) {
      alert('Please upload a resume or provide resume content');
      return;
    }

    if (job.isSimulation) {
      setIsProcessing(true);
      
      try {
        // Score the resume
        const score = resumeScoringService.scoreResume(formData.resume, job.requirements);
        setScoringResult(score);
        setFormData(prev => ({ ...prev, resumeScore: score.overall }));
        
        setStep('scoring');
      } catch (error) {
        console.error('Resume scoring failed:', error);
        alert('Failed to process resume. Please try again.');
      } finally {
        setIsProcessing(false);
      }
    } else {
      onSubmit({
        resume: formData.resume,
        coverLetter: formData.coverLetter,
        resumeFile: formData.resumeFile || undefined
      });
    setStep('submitted');
    }
  };

  const handleResumeFileSelect = (file: File | null) => {
    setFormData(prev => ({ ...prev, resumeFile: file }));
  };

  const handleResumeContent = (content: string) => {
    setFormData(prev => ({ ...prev, resume: content }));
  };

  const handleAcceptJobOffer = async () => {
    if (!job.isSimulation) return;
    
    setIsProcessing(true);
    
    try {
      // Use the actual student email and name from the form
      
      const offerData = emailService.generateJobOfferData(
        studentEmail,
        studentName,
        job.company,
        job.title,
        job.salary || '₹6-8 LPA',
        job.location
      );
      
      const result = await emailService.acceptJobOffer(offerData);
      
      if (result.success) {
        // Capture the acceptance email content for display
        const acceptancePreview = emailService.generateAcceptanceEmail(offerData);
        setAcceptanceEmailContent(acceptancePreview);
        setStep('offer-accepted');
      } else {
        alert('Failed to accept job offer');
      }
    } catch (error) {
      console.error('Failed to accept job offer:', error);
      alert('Failed to accept job offer');
    } finally {
      setIsProcessing(false);
    }
  };


  if (step === 'scoring') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-2xl w-full bg-white p-8 rounded-xl shadow-lg">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Resume Analysis Complete!</h2>
            <p className="text-gray-600">Your resume has been analyzed and scored</p>
          </div>

          {scoringResult && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-blue-50 to-green-50 p-6 rounded-lg border border-blue-200">
                <div className="text-center mb-4">
                  <div className="text-4xl font-bold text-blue-600 mb-2">
                    {scoringResult.overall}/100
                  </div>
                  <p className="text-lg font-medium text-gray-700">Overall Resume Score</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between">
                    <span>Technical Skills:</span>
                    <span className="font-medium">{scoringResult.breakdown.technicalSkills}/100</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Education:</span>
                    <span className="font-medium">{scoringResult.breakdown.education}/100</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Experience:</span>
                    <span className="font-medium">{scoringResult.breakdown.experience}/100</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Projects:</span>
                    <span className="font-medium">{scoringResult.breakdown.projects}/100</span>
                  </div>
                </div>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-medium text-green-800 mb-2">✅ Strengths</h3>
                <ul className="text-sm text-green-700 space-y-1">
                  {scoringResult.feedback.map((feedback: string, index: number) => (
                    <li key={index}>• {feedback}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="font-medium text-yellow-800 mb-2">💡 Suggestions for Improvement</h3>
                <ul className="text-sm text-yellow-700 space-y-1">
                  {scoringResult.suggestions.map((suggestion: string, index: number) => (
                    <li key={index}>• {suggestion}</li>
                  ))}
                </ul>
              </div>

              <div className="text-center space-x-4">
                <button
                  onClick={() => setStep('form')}
                  className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Back to Form
                </button>
                <button
                  onClick={() => {
                    // Submit the application with scoring results
                    onSubmit({
                      resume: formData.resume,
                      coverLetter: formData.coverLetter,
                      resumeScore: scoringResult.overall,
                      resumeFile: formData.resumeFile || undefined
                    });
                    setStep('submitted');
                  }}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Continue to Interview
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (step === 'email-sent') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-8">
        <div className="max-w-4xl w-full bg-white rounded-xl shadow-lg">
          <div className="p-8 text-center border-b">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Job Offer Sent!</h2>
            <p className="text-gray-600 mb-6">
              Congratulations! A job offer has been sent to your email address. Here's what the email looks like:
            </p>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-center space-x-2 text-blue-800 mb-2">
                <Star className="w-5 h-5 fill-current" />
                <span className="font-medium">Simulation Complete!</span>
              </div>
              <p className="text-sm text-blue-700">
                You've successfully completed the entire hiring process simulation - from application to job offer!
              </p>
            </div>
          </div>
          
          {/* Email Preview */}
          <div className="p-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">📧 Email Preview:</h3>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-gray-100 px-4 py-2 border-b">
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span><strong>To:</strong> {studentEmail}</span>
                  <span><strong>Subject:</strong> 🎉 Job Offer: {job.title} at {job.company}</span>
                </div>
              </div>
              <div 
                className="p-4 bg-white max-h-96 overflow-y-auto"
                dangerouslySetInnerHTML={{ __html: 'Job offer email content would be displayed here' }}
              />
              
              {/* Make Accept Offer button functional */}
              <div className="p-4 bg-gray-50 border-t">
                <button
                  onClick={handleAcceptJobOffer}
                  disabled={isProcessing}
                  className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center justify-center space-x-2"
                >
                  <Mail className="w-5 h-5" />
                  <span>{isProcessing ? 'Accepting Offer...' : 'Accept Offer via Email'}</span>
                </button>
              </div>
            </div>
          </div>
          
          <div className="p-8 border-t">
            <button
              onClick={onBack}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Back to Job Listings
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'offer-accepted') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-8">
        <div className="max-w-4xl w-full bg-white rounded-xl shadow-lg">
          <div className="p-8 text-center border-b">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Job Offer Accepted!</h2>
            <p className="text-gray-600 mb-6">
              Congratulations! You have successfully accepted the job offer. Here's your acceptance email:
            </p>
            
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <div className="flex items-center space-x-2 text-green-800 mb-2">
                <Star className="w-5 h-5 fill-current" />
                <span className="font-medium">Simulation Complete!</span>
              </div>
              <p className="text-sm text-green-700">
                You've successfully completed the entire hiring process - from application to job offer acceptance!
              </p>
            </div>
          </div>
          
          {/* Acceptance Email Preview */}
          <div className="p-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">📧 Acceptance Email Sent:</h3>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-gray-100 px-4 py-2 border-b">
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span><strong>From:</strong> {studentEmail}</span>
                  <span><strong>To:</strong> hr@{job.company.toLowerCase().replace(/\s+/g, '')}.com</span>
                  <span><strong>Subject:</strong> ACCEPTED: {job.title} at {job.company}</span>
                </div>
              </div>
              <div 
                className="p-4 bg-white max-h-96 overflow-y-auto"
                dangerouslySetInnerHTML={{ __html: acceptanceEmailContent }}
              />
            </div>
          </div>
          
          <div className="p-8 border-t">
            <button
              onClick={onBack}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Back to Job Listings
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'submitted') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Application Submitted!</h2>
          <p className="text-gray-600 mb-6">
            Your application for <strong>{job.title}</strong> at <strong>{job.company}</strong> has been submitted successfully.
          </p>
          
          {job.isSimulation && (
            <div className="space-y-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <div className="flex items-center space-x-2 text-yellow-800 mb-2">
                <Star className="w-5 h-5 fill-current" />
                <span className="font-medium">Simulation Mode Active</span>
              </div>
                <p className="text-sm text-yellow-700 mb-3">
                Since this is a simulation, you'll receive an instant response and proceed to the interview stage!
              </p>
                {formData.resumeScore > 0 && (
                  <div className="text-sm text-yellow-700">
                    <strong>Resume Score:</strong> {formData.resumeScore}/100
                  </div>
                )}
              </div>
              
              <div className="space-y-3">
                <button
                  onClick={() => {
                    // For simulation jobs, proceed to interview
                    if (job.isSimulation && onProceedToInterview) {
                      onProceedToInterview();
                    } else {
                      onBack();
                    }
                  }}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <ArrowRight className="w-5 h-5" />
                  <span>Continue to Interview</span>
                </button>
              </div>
            </div>
          )}
          
          {!job.isSimulation && (
          <button
            onClick={onBack}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Continue
          </button>
          )}
        </div>
      </div>
    );
  }

  // Main form component
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-blue-600 p-6 text-white">
            <button
              onClick={onBack}
              className="mb-4 text-blue-100 hover:text-white transition-colors"
            >
              ← Back to Jobs
            </button>
            <h1 className="text-2xl font-bold mb-2">Apply for {job.title}</h1>
            <p className="text-blue-100">{job.company} • {job.location}</p>
            {job.isSimulation && (
              <div className="mt-4 flex items-center space-x-2 bg-yellow-500 bg-opacity-20 rounded-lg p-3">
                <Star className="w-5 h-5 fill-current" />
                <span className="text-sm">Simulation Mode: Complete hiring experience</span>
              </div>
            )}
          </div>

          {/* Job Details */}
          <div className="p-6 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-2">Job Description</h3>
            <p className="text-gray-600 mb-4">{job.description}</p>
            
            <h3 className="font-semibold text-gray-900 mb-2">Requirements</h3>
            <ul className="text-gray-600 space-y-1">
              {job.requirements.map((req, index) => (
                <li key={index} className="flex items-center">
                  <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                  {req}
                </li>
              ))}
            </ul>
          </div>

          {/* Application Form */}
          <form onSubmit={handleSubmit} className="p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Submit Your Application</h3>
            
            <div className="space-y-6">
              {/* PDF Upload Component */}
              <PDFUpload
                onFileSelect={handleResumeFileSelect}
                onTextContent={handleResumeContent}
                required={true}
              />
              
              {/* Fallback text area for manual resume input */}
              {!formData.resumeFile && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Or paste your resume content manually
                </label>
                <textarea
                  value={formData.resume}
                  onChange={(e) => setFormData(prev => ({ ...prev, resume: e.target.value }))}
                  placeholder="Paste your resume content here..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={8}
                />
              </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cover Letter
                </label>
                <textarea
                  value={formData.coverLetter}
                  onChange={(e) => setFormData(prev => ({ ...prev, coverLetter: e.target.value }))}
                  placeholder="Write a brief cover letter explaining why you're interested in this position..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={6}
                  required
                />
              </div>

              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={onBack}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <span>Submit Application</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ApplicationFlow;