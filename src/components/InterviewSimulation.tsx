import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Mic, Video, VideoOff, MessageCircle, ChevronRight, Star, Clock, Mail } from 'lucide-react';
import { getDepartmentQuestions } from '../data/departmentQuestions';

interface InterviewSimulationProps {
  jobTitle: string;
  companyName: string;
  department: string;
  onComplete: (score: number) => void;
}

const InterviewSimulation: React.FC<InterviewSimulationProps> = ({ 
  jobTitle, 
  companyName, 
  department,
  onComplete 
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [videoEnabled, setVideoEnabled] = useState(false);
  const [cameraPermission, setCameraPermission] = useState<'granted' | 'denied' | 'pending'>('pending');
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes per question
  const [stage, setStage] = useState<'intro' | 'interview' | 'complete'>('intro');
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const interviewQuestions = getDepartmentQuestions(department);
  const currentQuestion = interviewQuestions[currentQuestionIndex];

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleNextQuestion = useCallback(() => {
    const newAnswers = [...answers, currentAnswer];
    setAnswers(newAnswers);
    setCurrentAnswer('');
    setTimeLeft(120);

    if (currentQuestionIndex < interviewQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // Calculate score based on answer length and completeness
      const avgScore = newAnswers.reduce((total, answer, index) => {
        const question = interviewQuestions[index];
        let score = 0;
        
        // Basic scoring logic
        if (answer.length > 50) score += 25;
        if (answer.length > 150) score += 25;
        
        // Check for expected points
        const matchedPoints = question.expectedPoints.filter(point =>
          answer.toLowerCase().includes(point.toLowerCase().split(' ')[0])
        ).length;
        score += (matchedPoints / question.expectedPoints.length) * 50;
        
        return total + Math.min(100, score);
      }, 0) / newAnswers.length;
      
      setStage('complete');
      // Call onComplete immediately to ensure proper flow
      onComplete(Math.round(avgScore));
    }
  }, [answers, currentAnswer, currentQuestionIndex, interviewQuestions, onComplete]);

  useEffect(() => {
    if (stage === 'interview' && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && stage === 'interview') {
      handleNextQuestion();
    }
  }, [timeLeft, stage, handleNextQuestion]);

  // Handle video stream setup
  useEffect(() => {
    if (cameraStream && videoRef.current) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream]);

  // Cleanup camera stream on component unmount
  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraStream]);

  const requestCameraAccess = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 }
        }, 
        audio: true 
      });
      setCameraPermission('granted');
      setVideoEnabled(true);
      setCameraStream(stream);
      
      // Set the video source when the video element is available
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Camera access denied:', error);
      setCameraPermission('denied');
      setVideoEnabled(false);
      setCameraStream(null);
      
      // Show user-friendly error message
      if (error instanceof Error) {
        if (error.name === 'NotAllowedError') {
          alert('Camera access was denied. Please allow camera access in your browser settings to use this feature.');
        } else if (error.name === 'NotFoundError') {
          alert('No camera found. Please connect a camera to use this feature.');
        } else if (error.name === 'NotReadableError') {
          alert('Camera is already in use by another application. Please close other applications using the camera.');
        } else {
          alert('Failed to access camera. Please check your camera settings and try again.');
        }
      }
    }
  };

  const handleStartInterview = () => {
    if (cameraPermission === 'pending') {
      requestCameraAccess();
    } else {
      setStage('interview');
    }
  };

  const toggleCamera = async () => {
    if (videoEnabled && cameraStream) {
      // Stop the camera
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
      setVideoEnabled(false);
    } else {
      // Start the camera
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: { ideal: 640 },
            height: { ideal: 480 }
          }, 
          audio: true 
        });
        setCameraStream(stream);
        setVideoEnabled(true);
        setCameraPermission('granted');
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Failed to start camera:', error);
        setVideoEnabled(false);
        setCameraStream(null);
        
        // Show user-friendly error message
        if (error instanceof Error) {
          if (error.name === 'NotAllowedError') {
            alert('Camera access was denied. Please allow camera access in your browser settings.');
          } else if (error.name === 'NotFoundError') {
            alert('No camera found. Please connect a camera to use this feature.');
          } else if (error.name === 'NotReadableError') {
            alert('Camera is already in use by another application. Please close other applications using the camera.');
          } else {
            alert('Failed to start camera. Please check your camera settings and try again.');
          }
        }
      }
    }
  };

  if (stage === 'intro') {
    return (
      <div className="min-h-screen bg-gray-900 text-white">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Video className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Interview Simulation</h1>
            <p className="text-gray-300 text-lg">
              {jobTitle} at {companyName}
            </p>
            <div className="flex items-center justify-center space-x-2 mt-4">
              <Star className="w-5 h-5 text-yellow-500 fill-current" />
              <span className="text-yellow-500 font-medium">Simulation Mode</span>
            </div>
          </div>

          <div className="bg-gray-800 rounded-xl p-8 mb-8">
            <h2 className="text-xl font-semibold mb-4">Interview Instructions</h2>
            <ul className="space-y-2 text-gray-300">
              <li>• You'll be asked {interviewQuestions.length} questions covering technical and behavioral topics</li>
              <li>• Each question has a 2-minute time limit</li>
              <li>• Speak clearly and provide specific examples when possible</li>
              <li>• Your responses will be evaluated for completeness and relevance</li>
              <li>• You'll receive instant feedback and scoring at the end</li>
            </ul>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 mb-8">
            <h3 className="text-lg font-semibold mb-4">Camera & Microphone Access</h3>
            {cameraPermission === 'pending' && (
              <div className="text-center">
                <p className="text-gray-300 mb-4">
                  For the best interview experience, we need access to your camera and microphone.
                </p>
                <button
                  onClick={requestCameraAccess}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors flex items-center space-x-2 mx-auto"
                >
                  <Video className="w-5 h-5" />
                  <span>Allow Camera & Microphone Access</span>
                </button>
              </div>
            )}
            {cameraPermission === 'granted' && (
              <div className="text-center">
                <div className="flex items-center justify-center space-x-4 mb-4">
                  <div className="flex items-center space-x-2 text-green-400">
                    <Video className="w-5 h-5" />
                    <span>Camera Ready</span>
                  </div>
                  <div className="flex items-center space-x-2 text-green-400">
                    <Mic className="w-5 h-5" />
                    <span>Microphone Ready</span>
                  </div>
                </div>
                <p className="text-gray-300">Great! Your camera and microphone are ready for the interview.</p>
              </div>
            )}
            {cameraPermission === 'denied' && (
              <div className="text-center">
                <p className="text-yellow-400 mb-4">
                  Camera access was denied. You can still proceed with audio-only interview.
                </p>
                <button
                  onClick={() => setStage('interview')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors"
                >
                  Continue with Audio Only
                </button>
              </div>
            )}
          </div>

          <div className="text-center">
            {cameraPermission === 'granted' && (
              <button
                onClick={handleStartInterview}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors text-lg font-medium flex items-center space-x-2 mx-auto"
              >
                <span>Start Interview</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
            {cameraPermission === 'denied' && (
              <button
                onClick={() => setStage('interview')}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors text-lg font-medium flex items-center space-x-2 mx-auto"
              >
                <span>Start Interview (Audio Only)</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'complete') {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="max-w-lg w-full bg-gray-800 p-8 rounded-xl text-center">
          <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold mb-4">Interview Complete!</h2>
          <p className="text-gray-300 mb-6">
            Great job! Your interview has been completed successfully.
          </p>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-2 text-blue-800 mb-2">
              <Star className="w-5 h-5 fill-current" />
              <span className="font-medium">Next Steps</span>
            </div>
            <p className="text-sm text-blue-700">
              Based on your performance, you may receive a job offer. Check your email for updates!
            </p>
          </div>
          
          <div className="space-y-3">
            <button
              onClick={() => onComplete(90)} // Excellent performance - guaranteed offer
              className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
            >
              <Mail className="w-5 h-5" />
              <span>Excellent Performance - Get Job Offer</span>
            </button>
            
            <button
              onClick={() => onComplete(80)} // Very good performance - qualifies for offer
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Very Good Performance - View Results
            </button>
            
            <button
              onClick={() => onComplete(75)} // Good performance - qualifies for offer
              className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Good Performance - View Results
            </button>
            
            <button
              onClick={() => onComplete(60)} // Below threshold - no offer
              className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors"
            >
              Below Threshold - View Results
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-gray-800 rounded-xl p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-xl font-bold">Interview in Progress</h1>
              <p className="text-gray-300">Question {currentQuestionIndex + 1} of {interviewQuestions.length}</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-red-400" />
                <span className={`font-mono ${timeLeft < 30 ? 'text-red-400' : 'text-white'}`}>
                  {formatTime(timeLeft)}
                </span>
              </div>
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentQuestionIndex) / interviewQuestions.length) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Video Area */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-gray-800 rounded-xl p-6">
            <div className="aspect-video bg-gray-700 rounded-lg flex items-center justify-center mb-4">
              <div className="text-center">
                <Video className="w-12 h-12 mx-auto mb-2 text-gray-500" />
                <p className="text-gray-500">Interviewer Camera</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-xl p-6">
            <div className="aspect-video bg-gray-700 rounded-lg overflow-hidden mb-4 relative">
              {videoEnabled && cameraStream ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center">
                    {videoEnabled ? (
                      <>
                        <Video className="w-12 h-12 mx-auto mb-2 text-green-500" />
                        <p className="text-green-500">Your Camera</p>
                      </>
                    ) : (
                      <>
                        <VideoOff className="w-12 h-12 mx-auto mb-2 text-red-500" />
                        <p className="text-red-500">Camera Off</p>
                      </>
                    )}
                  </div>
                </div>
              )}
              {/* Camera status indicator */}
              <div className="absolute top-2 right-2">
                <div className={`w-3 h-3 rounded-full ${
                  videoEnabled ? 'bg-green-500' : 'bg-red-500'
                }`}></div>
              </div>
            </div>
            <div className="flex items-center justify-center space-x-4">
              <span className="text-sm text-gray-400">Your Camera Feed</span>
              <button
                onClick={toggleCamera}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  videoEnabled 
                    ? 'bg-red-600 hover:bg-red-700 text-white' 
                    : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                {videoEnabled ? (
                  <>
                    <VideoOff className="w-4 h-4 inline mr-1" />
                    Turn Off
                  </>
                ) : (
                  <>
                    <Video className="w-4 h-4 inline mr-1" />
                    Turn On
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Question */}
        <div className="bg-gray-800 rounded-xl p-6 mb-6">
          <div className="flex items-center space-x-2 mb-3">
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
              currentQuestion.type === 'technical' ? 'bg-blue-100 text-blue-800' :
              currentQuestion.type === 'behavioral' ? 'bg-green-100 text-green-800' :
              'bg-purple-100 text-purple-800'
            }`}>
              {currentQuestion.type.toUpperCase()}
            </span>
          </div>
          <h2 className="text-xl font-semibold mb-4">{currentQuestion.question}</h2>
          <p className="text-gray-300 text-sm">
            Take your time to think through your answer. You can provide examples from your experience or coursework.
          </p>
        </div>

        {/* Answer Input */}
        <div className="bg-gray-800 rounded-xl p-6 mb-6">
          <label className="block text-sm font-medium text-gray-300 mb-2">Your Answer</label>
          <textarea
            value={currentAnswer}
            onChange={(e) => setCurrentAnswer(e.target.value)}
            placeholder="Type your answer here... (You can also speak aloud for a more realistic experience)"
            className="w-full h-32 bg-gray-700 text-white rounded-lg px-4 py-3 resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-gray-400">
              {currentAnswer.length} characters
            </p>
            <button
              onClick={handleNextQuestion}
              disabled={!currentAnswer.trim()}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              <span>{currentQuestionIndex < interviewQuestions.length - 1 ? 'Next Question' : 'Finish Interview'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewSimulation;
