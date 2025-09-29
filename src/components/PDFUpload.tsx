import React, { useState, useRef } from 'react';
import { Upload, FileText, X, CheckCircle, AlertCircle } from 'lucide-react';

interface PDFUploadProps {
  onFileSelect: (file: File | null) => void;
  onTextContent: (content: string) => void;
  required?: boolean;
}

const PDFUpload: React.FC<PDFUploadProps> = ({ onFileSelect, onTextContent, required = false }) => {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (file: File) => {
    if (file.type !== 'application/pdf') {
      setError('Please select a PDF file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      setError('File size must be less than 5MB');
      return;
    }

    setError(null);
    setIsProcessing(true);
    setUploadedFile(file);
    onFileSelect(file);

    try {
      // Simulate PDF text extraction
      // In a real implementation, you would use a PDF parsing library
      const mockTextContent = await simulatePDFTextExtraction(file);
      onTextContent(mockTextContent);
    } catch (err) {
      setError('Failed to process PDF file');
      console.error('PDF processing error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const simulatePDFTextExtraction = async (file: File): Promise<string> => {
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Return mock resume content based on file name
    const fileName = file.name.toLowerCase();
    
    if (fileName.includes('john') || fileName.includes('student')) {
      return `JOHN DOE
Software Engineering Student
Email: john.doe@email.com
Phone: +91 98765 43210
Location: Chennai, Tamil Nadu

EDUCATION
Bachelor of Technology in Computer Science Engineering
Anna University, Chennai
CGPA: 8.5/10 (Expected Graduation: 2024)

TECHNICAL SKILLS
Programming Languages: JavaScript, Python, Java, C++
Web Technologies: React.js, Node.js, HTML5, CSS3, Bootstrap
Databases: MySQL, MongoDB, PostgreSQL
Tools & Technologies: Git, VS Code, Docker, AWS Basics
Operating Systems: Windows, Linux, macOS

PROJECTS
1. E-Commerce Web Application
   - Built a full-stack e-commerce platform using React.js and Node.js
   - Implemented user authentication, payment integration, and admin dashboard
   - Technologies: React.js, Node.js, MongoDB, Stripe API
   - Duration: 3 months

2. Student Management System
   - Developed a web-based system for managing student records
   - Features include student registration, grade management, and report generation
   - Technologies: HTML, CSS, JavaScript, PHP, MySQL
   - Duration: 2 months

3. Weather App
   - Created a responsive weather application with real-time data
   - Integrated with OpenWeather API for accurate weather information
   - Technologies: React.js, CSS3, REST APIs
   - Duration: 1 month

INTERNSHIPS
Software Development Intern
Tech Solutions Pvt Ltd, Chennai
Duration: 2 months (Summer 2023)
- Worked on frontend development using React.js
- Collaborated with senior developers on client projects
- Gained experience in agile development methodologies

ACHIEVEMENTS
- Secured 1st position in college coding competition
- Completed Google Cloud Platform Fundamentals course
- Active participant in hackathons and coding contests
- Member of Computer Science Student Association

CERTIFICATIONS
- AWS Cloud Practitioner (In Progress)
- Google Cloud Platform Fundamentals
- JavaScript Algorithms and Data Structures (FreeCodeCamp)

LANGUAGES
English: Fluent
Tamil: Native
Hindi: Conversational

INTERESTS
- Web Development
- Machine Learning
- Open Source Contributions
- Photography
- Reading Tech Blogs`;
    }
    
    return `RESUME CONTENT
This is a simulated resume content extracted from the uploaded PDF file.
The actual implementation would use a PDF parsing library to extract text content.

Name: [Extracted from PDF]
Email: [Extracted from PDF]
Phone: [Extracted from PDF]
Education: [Extracted from PDF]
Skills: [Extracted from PDF]
Experience: [Extracted from PDF]
Projects: [Extracted from PDF]

This content would be used for resume scoring and analysis.`;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
    setError(null);
    onFileSelect(null);
    onTextContent('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <FileText className="w-5 h-5 text-gray-600" />
        <label className="block text-sm font-medium text-gray-700">
          Resume/CV (PDF Format) {required && <span className="text-red-500">*</span>}
        </label>
      </div>

      {!uploadedFile ? (
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragOver
              ? 'border-blue-400 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-lg font-medium text-gray-700 mb-2">
            Upload your resume in PDF format
          </p>
          <p className="text-sm text-gray-500 mb-4">
            Drag and drop your PDF file here, or click to browse
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            disabled={isProcessing}
          >
            {isProcessing ? 'Processing...' : 'Choose File'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handleFileInputChange}
            className="hidden"
            disabled={isProcessing}
          />
          <p className="text-xs text-gray-400 mt-2">
            Maximum file size: 5MB
          </p>
        </div>
      ) : (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
              <div>
                <p className="font-medium text-green-800">{uploadedFile.name}</p>
                <p className="text-sm text-green-600">
                  {formatFileSize(uploadedFile.size)} • PDF Document
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={removeFile}
              className="p-1 text-green-600 hover:text-green-800 transition-colors"
              disabled={isProcessing}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          {isProcessing && (
            <div className="mt-3 flex items-center gap-2 text-sm text-green-700">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-green-600 border-t-transparent"></div>
              Processing PDF content...
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      <div className="text-xs text-gray-500">
        <p>• Supported format: PDF only</p>
        <p>• Maximum file size: 5MB</p>
        <p>• Your resume will be analyzed for scoring and matching</p>
      </div>
    </div>
  );
};

export default PDFUpload;
