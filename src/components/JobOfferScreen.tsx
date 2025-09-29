import React, { useState } from 'react';
import { Trophy, DollarSign, Calendar, MapPin, CheckCircle, Star, Mail } from 'lucide-react';
import emailService from '../services/emailService';

interface JobOfferScreenProps {
  jobTitle: string;
  companyName: string;
  salary: string;
  startDate: string;
  location: string;
  studentEmail: string;
  studentName: string;
  onAccept: () => void;
  onDecline: () => void;
  onBackToJobs: () => void;
}

const JobOfferScreen: React.FC<JobOfferScreenProps> = ({
  jobTitle,
  companyName,
  salary,
  startDate,
  location,
  studentEmail,
  studentName,
  onAccept,
  onDecline,
  onBackToJobs
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [showEmailPreview, setShowEmailPreview] = useState(false);
  const [emailContent, setEmailContent] = useState<string>('');

  const handleAcceptOffer = async () => {
    setIsProcessing(true);
    
    try {
      // Generate job offer data
      const offerData = emailService.generateJobOfferData(
        studentEmail,
        studentName,
        companyName,
        jobTitle,
        salary,
        location
      );
      
      // Generate acceptance email
      const acceptanceEmail = emailService.generateAcceptanceEmail(offerData);
      setEmailContent(acceptanceEmail);
      setShowEmailPreview(true);
      
      // Simulate sending acceptance email
      const result = await emailService.acceptJobOffer(offerData);
      
      if (result.success) {
        // Call the parent's onAccept after email is "sent"
        setTimeout(() => {
          onAccept();
        }, 2000);
      }
    } catch (error) {
      console.error('Failed to accept job offer:', error);
      alert('Failed to accept job offer');
    } finally {
      setIsProcessing(false);
    }
  };
  if (showEmailPreview) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-8">
        <div className="max-w-4xl w-full bg-white rounded-xl shadow-lg">
          <div className="p-8 text-center border-b">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-green-600" />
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
                  <span><strong>To:</strong> hr@{companyName.toLowerCase().replace(/\s+/g, '')}.com</span>
                  <span><strong>Subject:</strong> ACCEPTED: {jobTitle} at {companyName}</span>
                </div>
              </div>
              <div 
                className="p-4 bg-white max-h-96 overflow-y-auto"
                dangerouslySetInnerHTML={{ __html: emailContent }}
              />
            </div>
          </div>
          
          <div className="p-8 border-t">
            <button
              onClick={onBackToJobs}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Back to Job Listings
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-24 h-24 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Trophy className="w-12 h-12 text-white" />
          </div>
          <div className="flex items-center justify-center space-x-2 mb-2">
            <Star className="w-6 h-6 text-yellow-500 fill-current" />
            <span className="text-yellow-600 font-medium">Simulation Success!</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🎉 Congratulations! You Got The Job! 🎉
          </h1>
          <p className="text-xl text-gray-600">
            {companyName} is pleased to offer you the position of {jobTitle}
          </p>
        </div>

        {/* Job Offer Card */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
          <div className="bg-green-600 p-6 text-white">
            <h2 className="text-2xl font-bold mb-2">Official Job Offer</h2>
            <p className="text-green-100">Your exceptional performance has earned you this opportunity!</p>
          </div>

          <div className="p-8">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-6">Position Details</h3>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Job Title</p>
                      <p className="text-gray-600">{jobTitle}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <DollarSign className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Salary</p>
                      <p className="text-gray-600 text-lg font-semibold text-green-600">{salary}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <Calendar className="w-4 h-4 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Start Date</p>
                      <p className="text-gray-600">{startDate}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                      <MapPin className="w-4 h-4 text-orange-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Location</p>
                      <p className="text-gray-600">{location}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-6">Benefits Package</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-gray-600">Health, Dental & Vision Insurance</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-gray-600">401(k) with Company Match</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-gray-600">Flexible Working Hours</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-gray-600">Professional Development Budget</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-gray-600">Remote Work Options</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-gray-600">Unlimited PTO</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Summary */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Why You Were Selected</h3>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-800">
              "Based on your outstanding interview performance and strong technical background, 
              we believe you would be a valuable addition to our team. Your responses demonstrated 
              excellent problem-solving skills and cultural fit with our organization."
            </p>
            <p className="text-green-700 font-medium mt-2">- Hiring Manager, {companyName}</p>
          </div>
        </div>

        {/* Simulation Notice */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-8">
          <div className="flex items-start space-x-3">
            <Star className="w-6 h-6 text-yellow-500 fill-current flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-yellow-800 mb-2">Simulation Complete</h3>
              <p className="text-yellow-700 mb-4">
                This was a practice simulation to help you experience the full hiring process. 
                In real applications, use this experience to improve your interviewing skills and confidence!
              </p>
              <div className="space-y-2 text-sm text-yellow-600">
                <p>• Your performance shows you're ready for real job applications</p>
                <p>• Use the feedback to strengthen your resume and interview techniques</p>
                <p>• Consider applying to similar positions with confidence</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={onDecline}
            className="px-8 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
          >
            Decline Offer
          </button>
          <button
            onClick={handleAcceptOffer}
            disabled={isProcessing}
            className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors font-medium flex items-center justify-center space-x-2"
          >
            <Mail className="w-4 h-4" />
            <span>{isProcessing ? 'Sending Acceptance...' : 'Accept Offer via Email'}</span>
          </button>
          <button
            onClick={onBackToJobs}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Back to Job Search
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobOfferScreen;