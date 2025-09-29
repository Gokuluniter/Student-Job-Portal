import React from 'react';
import { Trophy, TrendingUp, CheckCircle, Download, Star, ArrowRight } from 'lucide-react';

interface ResultsScreenProps {
  jobTitle: string;
  companyName: string;
  resumeScore: number;
  interviewScore: number;
  overallScore: number;
  onContinue: () => void;
}

const ResultsScreen: React.FC<ResultsScreenProps> = ({
  jobTitle,
  companyName,
  resumeScore,
  interviewScore,
  overallScore,
  onContinue
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const getGrade = (score: number) => {
    if (score >= 90) return 'A+';
    if (score >= 80) return 'A';
    if (score >= 70) return 'B+';
    if (score >= 60) return 'B';
    if (score >= 50) return 'C';
    return 'D';
  };

  const feedback = {
    resume: resumeScore >= 80 
      ? "Excellent resume! Well-structured with relevant experience and skills."
      : resumeScore >= 60
      ? "Good resume with room for improvement. Consider adding more specific achievements."
      : "Resume needs significant improvement. Focus on quantifiable achievements and relevant skills.",
    interview: interviewScore >= 80
      ? "Outstanding interview performance! Clear communication and strong technical knowledge."
      : interviewScore >= 60
      ? "Solid interview performance. Work on providing more specific examples."
      : "Interview skills need improvement. Practice common questions and prepare better examples.",
    overall: overallScore >= 80
      ? "Congratulations! You're a strong candidate for this position."
      : overallScore >= 70
      ? "Good performance! You qualify for the job offer."
      : "Significant preparation needed before applying to similar positions."
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Star className="w-6 h-6 text-yellow-500 fill-current" />
            <span className="text-yellow-600 font-medium">Simulation Complete</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Assessment Results</h1>
          <p className="text-xl text-gray-600">
            {jobTitle} at {companyName}
          </p>
        </div>

        {/* Overall Score Card */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 text-center">
          <div className="w-32 h-32 mx-auto mb-6 relative">
            <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 36 36">
              <path
                d="M18 2.0845
                  a 15.9155 15.9155 0 0 1 0 31.831
                  a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="2"
              />
              <path
                d="M18 2.0845
                  a 15.9155 15.9155 0 0 1 0 31.831
                  a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke={overallScore >= 80 ? '#10b981' : overallScore >= 60 ? '#f59e0b' : '#ef4444'}
                strokeWidth="2"
                strokeDasharray={`${overallScore}, 100`}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div>
                <div className="text-3xl font-bold text-gray-900">{Math.round(overallScore)}%</div>
                <div className="text-lg font-semibold text-gray-600">{getGrade(overallScore)}</div>
              </div>
            </div>
          </div>
          <h2 className="text-2xl font-bold mb-2">Overall Performance</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">{feedback.overall}</p>
        </div>

        {/* Detailed Scores */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Resume Score */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getScoreBg(resumeScore)}`}>
                <CheckCircle className={`w-6 h-6 ${getScoreColor(resumeScore)}`} />
              </div>
              <div>
                <h3 className="text-xl font-semibold">Resume Analysis</h3>
                <p className="text-gray-500">Content & Formatting</p>
              </div>
            </div>
            <div className="flex items-end space-x-2 mb-3">
              <span className="text-3xl font-bold text-gray-900">{Math.round(resumeScore)}%</span>
              <span className={`text-lg font-semibold ${getScoreColor(resumeScore)}`}>
                {getGrade(resumeScore)}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
              <div 
                className={`h-2 rounded-full transition-all duration-1000 ${
                  resumeScore >= 80 ? 'bg-green-600' : resumeScore >= 60 ? 'bg-yellow-600' : 'bg-red-600'
                }`}
                style={{ width: `${resumeScore}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-600">{feedback.resume}</p>
          </div>

          {/* Interview Score */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getScoreBg(interviewScore)}`}>
                <TrendingUp className={`w-6 h-6 ${getScoreColor(interviewScore)}`} />
              </div>
              <div>
                <h3 className="text-xl font-semibold">Interview Performance</h3>
                <p className="text-gray-500">Communication & Knowledge</p>
              </div>
            </div>
            <div className="flex items-end space-x-2 mb-3">
              <span className="text-3xl font-bold text-gray-900">{Math.round(interviewScore)}%</span>
              <span className={`text-lg font-semibold ${getScoreColor(interviewScore)}`}>
                {getGrade(interviewScore)}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
              <div 
                className={`h-2 rounded-full transition-all duration-1000 ${
                  interviewScore >= 80 ? 'bg-green-600' : interviewScore >= 60 ? 'bg-yellow-600' : 'bg-red-600'
                }`}
                style={{ width: `${interviewScore}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-600">{feedback.interview}</p>
          </div>
        </div>

        {/* Improvement Suggestions */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h3 className="text-xl font-semibold mb-4">Areas for Improvement</h3>
          <div className="space-y-3">
            {resumeScore < 80 && (
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-blue-600">R</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Resume Enhancement</p>
                  <p className="text-gray-600 text-sm">Add more quantifiable achievements, improve formatting, and tailor content to the job description.</p>
                </div>
              </div>
            )}
            {interviewScore < 80 && (
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-green-600">I</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Interview Skills</p>
                  <p className="text-gray-600 text-sm">Practice the STAR method for behavioral questions and prepare more technical examples.</p>
                </div>
              </div>
            )}
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-purple-600">T</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">Technical Skills</p>
                <p className="text-gray-600 text-sm">Continue building your technical portfolio and stay updated with industry trends.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white rounded-xl shadow-lg p-6 text-center">
          <h3 className="text-xl font-semibold mb-4">Next Steps</h3>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="flex items-center justify-center space-x-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              <Download className="w-4 h-4" />
              <span>Download Report</span>
            </button>
            <button
              onClick={onContinue}
              className="flex items-center justify-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              {overallScore >= 70 ? (
                <>
                  <Trophy className="w-4 h-4" />
                  <span>View Job Offer</span>
                </>
              ) : (
                <>
                  <span>Try Again</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsScreen;