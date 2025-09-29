import React from 'react';
import { Star, Zap, Award } from 'lucide-react';

interface SimulationBadgeProps {
  className?: string;
}

const SimulationBadge: React.FC<SimulationBadgeProps> = ({ className = '' }) => {
  return (
    <div className={`inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold rounded-full shadow-lg ${className}`}>
      <Star className="w-3 h-3 fill-current" />
      <span>SIMULATION</span>
      <Zap className="w-3 h-3" />
    </div>
  );
};

export default SimulationBadge;
