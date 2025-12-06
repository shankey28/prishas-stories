import React from 'react';
import { LucideIcon, Rocket, Trophy, Palette, Crown, Sparkles, Star } from 'lucide-react';
import { StorySuggestion, StoryCategory } from '../types';

interface Props {
  suggestion: StorySuggestion;
  onClick: () => void;
  disabled: boolean;
  color: string;
}

const getIcon = (category: string): LucideIcon => {
  switch (category) {
    case StoryCategory.SCIENCE: return Rocket;
    case StoryCategory.SPORTS: return Trophy;
    case StoryCategory.ARTS: return Palette;
    case StoryCategory.LEADERSHIP: return Crown;
    default: return Star;
  }
};

const StorySuggestionCard: React.FC<Props> = ({ suggestion, onClick, disabled, color }) => {
  const Icon = getIcon(suggestion.category);

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative w-full overflow-hidden text-left p-6 rounded-3xl transition-all duration-300 transform 
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02] hover:shadow-xl cursor-pointer'}
        shadow-md border border-white/50
      `}
      style={{ backgroundColor: color }}
    >
      {/* Header */}
      <div className="relative z-10 flex items-start justify-between mb-4">
        <div className="bg-white/40 p-2 rounded-xl backdrop-blur-sm">
           <Icon size={24} className="text-gray-800" />
        </div>
        <span className="text-xs font-bold uppercase tracking-wider text-gray-700 bg-white/30 px-3 py-1 rounded-full">
          {suggestion.category.split(' ')[0]}
        </span>
      </div>

      {/* Content */}
      <div className="relative z-10 space-y-2">
        <h3 className="font-display font-bold text-xl md:text-2xl text-brand-dark leading-tight">
          {suggestion.title}
        </h3>
        <p className="font-bold text-brand-purple text-sm uppercase">
          {suggestion.roleModel}
        </p>
        <p className="text-gray-700 text-sm leading-relaxed mt-2 line-clamp-2">
          {suggestion.description}
        </p>
      </div>

      {/* Play Button Visual Hint */}
      <div className="mt-4 relative z-10 flex items-center text-sm font-bold text-gray-800 opacity-60 group-hover:opacity-100">
         <span className="mr-2">Tap to listen</span> 
         <Sparkles size={14} />
      </div>
      
      {/* Decorative Circles */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/20 rounded-full blur-2xl"></div>
      <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-white/20 rounded-full blur-xl"></div>
    </button>
  );
};

export default StorySuggestionCard;