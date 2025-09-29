import React from 'react';
import { MapPin, Clock, DollarSign, Building, Star } from 'lucide-react';
import { Job } from '../types';
import SimulationBadge from './SimulationBadge';

interface JobCardProps {
  job: Job;
  onApply: (jobId: string) => void;
}

const JobCard: React.FC<JobCardProps> = ({ job, onApply }) => {
  const getSourceColor = (source: string) => {
    switch (source) {
      case 'linkedin': return 'bg-blue-100 text-blue-800';
      case 'upwork': return 'bg-green-100 text-green-800';
      case 'indeed': return 'bg-purple-100 text-purple-800';
      case 'naukri': return 'bg-orange-100 text-orange-800';
      case 'glassdoor': return 'bg-teal-100 text-teal-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'full-time': return 'bg-emerald-100 text-emerald-800';
      case 'part-time': return 'bg-amber-100 text-amber-800';
      case 'internship': return 'bg-sky-100 text-sky-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className={`bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border ${
      job.isSimulation ? 'border-yellow-300 bg-gradient-to-br from-yellow-50 to-orange-50' : 'border-gray-100'
    }`}>
      {/* Simulation Badge */}
      {job.isSimulation && (
        <div className="mb-4">
          <SimulationBadge />
        </div>
      )}
      
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="text-xl font-semibold text-gray-900">{job.title}</h3>
            {job.isSimulation && (
              <Star className="w-5 h-5 text-yellow-500 fill-current" />
            )}
          </div>
          <div className="flex items-center text-gray-600 mb-2">
            <Building className="w-4 h-4 mr-1" />
            <span className="font-medium">{job.company}</span>
          </div>
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center">
              <MapPin className="w-4 h-4 mr-1" />
              {job.location}
            </div>
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-1" />
              {job.posted}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end space-y-2">
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSourceColor(job.source)}`}>
            {job.source.toUpperCase()}
          </span>
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(job.type)}`}>
            {job.type.replace('-', ' ').toUpperCase()}
          </span>
        </div>
      </div>

      <p className="text-gray-600 mb-4 line-clamp-2">{job.description}</p>

      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Requirements:</h4>
        <div className="flex flex-wrap gap-2">
          {job.requirements.slice(0, 4).map((req, index) => (
            <span key={index} className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-full">
              {req}
            </span>
          ))}
          {job.requirements.length > 4 && (
            <span className="px-2 py-1 text-xs text-gray-500">
              +{job.requirements.length - 4} more
            </span>
          )}
        </div>
      </div>

      <div className="flex justify-between items-center">
        {job.salary && (
          <div className="flex items-center text-green-600 font-medium">
            <DollarSign className="w-4 h-4 mr-1" />
            {job.salary}
          </div>
        )}
        <div className="flex-1"></div>
        <button
          onClick={() => onApply(job.id)}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          Apply Now
        </button>
      </div>
      
      {job.isSimulation && (
        <div className="mt-3 p-3 bg-gradient-to-r from-yellow-100 to-orange-100 border border-yellow-300 rounded-lg">
          <div className="flex items-center space-x-2 mb-1">
            <Star className="w-4 h-4 text-yellow-600 fill-current" />
            <span className="text-sm font-bold text-yellow-800">Complete Hiring Simulation</span>
          </div>
          <p className="text-xs text-yellow-700">
            📄 PDF Resume Upload • 🧠 Resume Scoring • 🎤 Interview • 📧 Job Offer Email
          </p>
        </div>
      )}
    </div>
  );
};

export default JobCard;